// Gravity sandbox: n-body gravity in Vector2 maths; drag to launch bodies, collisions merge them
#include "raylib.h"
#include "raymath.h"
#include <stddef.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_BODIES 140
#define TRAIL 90
#define G_CONST 9000.0f
#define SOFTENING 14.0f
#define SUBSTEPS 4

typedef struct Body {
    Vector2 position;
    Vector2 velocity;
    float mass;
    Vector2 trail[TRAIL];
    int trailCount;
    float hue;
    bool alive;
} Body;

static Body bodies[MAX_BODIES];
static bool preview = false;
static float launchMass = 12.0f;
static bool aiming = false;
static Vector2 aimStart;
static int scenario = 0;
static float trailClock = 0;
static float autoClock = 0;

static float Radius(float mass) { return (2.5f + powf(mass, 0.45f)*1.25f)*(preview? 1.6f : 1.0f); }

static Body *AddBody(Vector2 position, Vector2 velocity, float mass)
{
    for (int i = 0; i < MAX_BODIES; i++)
        if (!bodies[i].alive)
        {
            Body *b = &bodies[i];
            *b = (Body){ 0 };
            b->position = position;
            b->velocity = velocity;
            b->mass = mass;
            b->hue = (float)GetRandomValue(0, 359);
            b->alive = true;
            return b;
        }
    return NULL;
}

// A planet on a circular orbit around a heavy centre: speed from v = sqrt(G*M/r)
static void AddOrbiter(Vector2 centre, float centreMass, Vector2 centreVelocity, float radius, float angle, float mass, bool clockwise)
{
    Vector2 offset = Vector2Rotate((Vector2){ radius, 0 }, angle);
    Vector2 tangent = Vector2Normalize(Vector2Rotate(offset, clockwise? PI/2 : -PI/2));
    float speed = sqrtf(G_CONST*centreMass/radius);
    AddBody(Vector2Add(centre, offset), Vector2Add(centreVelocity, Vector2Scale(tangent, speed)), mass);
}

static void LoadScenario(int which)
{
    for (int i = 0; i < MAX_BODIES; i++) bodies[i].alive = false;
    Vector2 mid = { SCREEN_WIDTH/2.0f, SCREEN_HEIGHT/2.0f };
    if (which == 0)         // A star with a family of planets
    {
        AddBody(mid, Vector2Zero(), 400.0f)->hue = 45;
        for (int i = 0; i < 9; i++) AddOrbiter(mid, 400.0f, Vector2Zero(), 55.0f + i*20.0f, i*2.4f, 1.0f + (float)GetRandomValue(0, 25)/10.0f, false);
    }
    else if (which == 1)    // Two suns circling each other, with dust around them
    {
        float v = sqrtf(G_CONST*160.0f/(2.0f*140.0f));      // Equal masses, 140 apart
        AddBody(Vector2Add(mid, (Vector2){ -70, 0 }), (Vector2){ 0, v }, 160.0f)->hue = 20;
        AddBody(Vector2Add(mid, (Vector2){ 70, 0 }), (Vector2){ 0, -v }, 160.0f)->hue = 210;
        for (int i = 0; i < 22; i++) AddOrbiter(mid, 320.0f, Vector2Zero(), 150.0f + (float)GetRandomValue(0, 60), (float)GetRandomValue(0, 628)/100.0f, 1.0f, i%2 == 0);
    }
    else                    // A cold cloud that falls together
        for (int i = 0; i < 60; i++)
        {
            Vector2 p = Vector2Add(mid, Vector2Rotate((Vector2){ (float)GetRandomValue(20, 190), 0 }, (float)GetRandomValue(0, 628)/100.0f));
            Vector2 swirl = Vector2Scale(Vector2Normalize(Vector2Rotate(Vector2Subtract(p, mid), -PI/2)), 28.0f);
            AddBody(p, swirl, 3.0f + (float)GetRandomValue(0, 40)/10.0f);
        }
}

static void Simulate(float dt)
{
    for (int i = 0; i < MAX_BODIES; i++)
    {
        if (!bodies[i].alive) continue;
        Vector2 pull = Vector2Zero();
        for (int j = 0; j < MAX_BODIES; j++)
        {
            if ((i == j) || !bodies[j].alive) continue;
            Vector2 d = Vector2Subtract(bodies[j].position, bodies[i].position);
            float r2 = Vector2LengthSqr(d) + SOFTENING*SOFTENING;
            pull = Vector2Add(pull, Vector2Scale(Vector2Normalize(d), G_CONST*bodies[j].mass/r2));
        }
        bodies[i].velocity = Vector2Add(bodies[i].velocity, Vector2Scale(pull, dt));
    }
    for (int i = 0; i < MAX_BODIES; i++)
        if (bodies[i].alive) bodies[i].position = Vector2Add(bodies[i].position, Vector2Scale(bodies[i].velocity, dt));

    // Merge bodies that touch: mass adds, momentum is kept
    for (int i = 0; i < MAX_BODIES; i++)
        for (int j = i + 1; j < MAX_BODIES; j++)
        {
            Body *a = &bodies[i], *b = &bodies[j];
            if (!a->alive || !b->alive) continue;
            if (Vector2Distance(a->position, b->position) > (Radius(a->mass) + Radius(b->mass))*0.7f) continue;
            float total = a->mass + b->mass;
            a->position = Vector2Lerp(a->position, b->position, b->mass/total);
            a->velocity = Vector2Add(Vector2Scale(a->velocity, a->mass/total), Vector2Scale(b->velocity, b->mass/total));
            if (b->mass > a->mass) a->hue = b->hue;
            a->mass = total;
            b->alive = false;
        }
}

// The path a new body would take through the bodies as they are now
static void DrawPrediction(Vector2 from, Vector2 velocity)
{
    Vector2 p = from, v = velocity, last = from;
    for (int s = 0; s < 120; s++)
    {
        Vector2 pull = Vector2Zero();
        for (int j = 0; j < MAX_BODIES; j++)
        {
            if (!bodies[j].alive) continue;
            Vector2 d = Vector2Subtract(bodies[j].position, p);
            pull = Vector2Add(pull, Vector2Scale(Vector2Normalize(d), G_CONST*bodies[j].mass/(Vector2LengthSqr(d) + SOFTENING*SOFTENING)));
        }
        v = Vector2Add(v, Vector2Scale(pull, 1.0f/30.0f));
        p = Vector2Add(p, Vector2Scale(v, 1.0f/30.0f));
        if (s%2 == 0) DrawLineEx(last, p, 2, Fade(WHITE, 0.6f*(1.0f - s/120.0f)));
        last = p;
    }
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        // Every few seconds a visitor flings a body across the sky
        autoClock += dt;
        if (autoClock > 2.2f)
        {
            autoClock = 0;
            Vector2 start = { (float)GetRandomValue(60, 740), (GetRandomValue(0, 1) == 0)? 40.0f : 410.0f };
            Vector2 aim = Vector2Subtract((Vector2){ 400.0f + GetRandomValue(-120, 120), 225.0f + GetRandomValue(-60, 60) }, start);
            AddBody(start, Vector2Scale(Vector2Normalize(aim), 60.0f + GetRandomValue(0, 50)), 10.0f + GetRandomValue(0, 20));
        }
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) { aiming = true; aimStart = mouse; }
        if (aiming && IsMouseButtonReleased(MOUSE_BUTTON_LEFT))
        {
            aiming = false;
            AddBody(aimStart, Vector2Scale(Vector2Subtract(aimStart, mouse), 1.4f), launchMass);
        }
        launchMass = Clamp(launchMass + GetMouseWheelMove()*3.0f, 2.0f, 120.0f);
        if (IsKeyPressed(KEY_ONE)) { scenario = 0; LoadScenario(0); }
        if (IsKeyPressed(KEY_TWO)) { scenario = 1; LoadScenario(1); }
        if (IsKeyPressed(KEY_THREE)) { scenario = 2; LoadScenario(2); }
        if (IsKeyPressed(KEY_R)) LoadScenario(scenario);
    }

    for (int s = 0; s < SUBSTEPS; s++) Simulate(dt/SUBSTEPS);

    trailClock += dt;
    bool sample = trailClock > 0.03f;
    if (sample) trailClock = 0;
    int count = 0;
    for (int i = 0; i < MAX_BODIES; i++)
    {
        Body *b = &bodies[i];
        if (!b->alive) continue;
        count++;
        if (Vector2Length(Vector2Subtract(b->position, (Vector2){ 400, 225 })) > 1400) { b->alive = false; continue; }
        if (sample)
        {
            for (int t = TRAIL - 1; t > 0; t--) b->trail[t] = b->trail[t - 1];
            b->trail[0] = b->position;
            if (b->trailCount < TRAIL) b->trailCount++;
        }
    }
    if (preview && count < 6) LoadScenario((scenario = (scenario + 1)%3));

    BeginDrawing();
        ClearBackground((Color){ 6, 8, 16, 255 });
        for (int i = 0; i < 60; i++)        // A fixed field of faint stars
            DrawPixel((i*367)%SCREEN_WIDTH, (i*149)%SCREEN_HEIGHT, Fade(WHITE, 0.25f + 0.1f*(i%4)));

        for (int i = 0; i < MAX_BODIES; i++)
        {
            Body *b = &bodies[i];
            if (!b->alive) continue;
            Color color = ColorFromHSV(b->hue, 0.55f, 1.0f);
            for (int t = 0; t < b->trailCount - 1; t++)
                DrawLineEx(b->trail[t], b->trail[t + 1], preview? 3.0f : 2.0f, Fade(color, 0.7f*(1.0f - (float)t/TRAIL)));
            float r = Radius(b->mass);
            DrawCircleGradient(b->position, r*3.2f, Fade(color, 0.35f), Fade(color, 0.0f));
            DrawCircleV(b->position, r, color);
        }

        if (aiming)
        {
            Vector2 launch = Vector2Scale(Vector2Subtract(aimStart, mouse), 1.4f);
            DrawLineEx(aimStart, mouse, 2, Fade(GOLD, 0.7f));
            DrawCircleV(aimStart, Radius(launchMass), GOLD);
            DrawPrediction(aimStart, launch);
        }
        if (!preview)
        {
            DrawText("Drag and release to launch   wheel: mass   1 2 3: scenes   R: restart", 12, 12, 20, LIGHTGRAY);
            DrawText(TextFormat("launch mass %.0f   bodies %d", launchMass, count), 12, 426, 16, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: gravity sandbox");
    LoadScenario(0);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
