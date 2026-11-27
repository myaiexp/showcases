// Boids: a flock steered by separation, alignment and cohesion in Vector2 maths, scattered by a predator
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_BOIDS 260
#define TRAIL 9
#define VIEW_RADIUS 58.0f
#define CROWD_RADIUS 22.0f
#define FEAR_RADIUS 120.0f
#define MAX_SPEED 170.0f
#define MIN_SPEED 80.0f
#define PANEL_Y 392

typedef struct Boid {
    Vector2 position;
    Vector2 velocity;
    Vector2 trail[TRAIL];
    float trailTimer;
} Boid;

static Boid boids[MAX_BOIDS];
static int boidCount = 0;
static bool preview = false;
static float separation = 1.7f, alignment = 1.0f, cohesion = 0.9f, fear = 4.0f;
static int activeSlider = -1;
static Vector2 predator = { 400, 200 };
static bool predatorOut = false;

static void AddBoid(Vector2 position)
{
    if (boidCount >= MAX_BOIDS) return;
    Boid *b = &boids[boidCount++];
    b->position = position;
    b->velocity = Vector2Rotate((Vector2){ MIN_SPEED + 40, 0 }, (float)GetRandomValue(0, 628)/100.0f);
    for (int i = 0; i < TRAIL; i++) b->trail[i] = position;
    b->trailTimer = 0;
}

static float FloorY(void) { return preview? SCREEN_HEIGHT : PANEL_Y; }     // The slider panel is out of bounds

// The three flocking rules plus fear and a soft wall, each a steering vector
static Vector2 Steer(int self)
{
    Boid *me = &boids[self];
    Vector2 push = Vector2Zero(), heading = Vector2Zero(), centre = Vector2Zero();
    int near = 0;

    for (int i = 0; i < boidCount; i++)
    {
        if (i == self) continue;
        float d2 = Vector2DistanceSqr(me->position, boids[i].position);
        if (d2 > VIEW_RADIUS*VIEW_RADIUS) continue;
        near++;
        heading = Vector2Add(heading, boids[i].velocity);
        centre = Vector2Add(centre, boids[i].position);
        if (d2 < CROWD_RADIUS*CROWD_RADIUS)
        {
            Vector2 away = Vector2Subtract(me->position, boids[i].position);
            push = Vector2Add(push, Vector2Scale(Vector2Normalize(away), 1.0f - sqrtf(d2)/CROWD_RADIUS));
        }
    }

    Vector2 force = Vector2Scale(push, separation*260.0f);
    if (near > 0)
    {
        Vector2 wantHeading = Vector2Normalize(Vector2Scale(heading, 1.0f/near));
        Vector2 wantCentre = Vector2Subtract(Vector2Scale(centre, 1.0f/near), me->position);
        force = Vector2Add(force, Vector2Scale(Vector2Subtract(Vector2Scale(wantHeading, MAX_SPEED), me->velocity), alignment*1.6f));
        force = Vector2Add(force, Vector2Scale(Vector2Normalize(wantCentre), cohesion*90.0f));
    }

    if (predatorOut)
    {
        Vector2 fromPredator = Vector2Subtract(me->position, predator);
        float d = Vector2Length(fromPredator);
        if (d < FEAR_RADIUS) force = Vector2Add(force, Vector2Scale(Vector2Normalize(fromPredator), fear*500.0f*(1.0f - d/FEAR_RADIUS)));
    }

    // Turn back from the edges
    Vector2 wall = Vector2Zero();
    if (me->position.x < 60) wall.x = 1; else if (me->position.x > SCREEN_WIDTH - 60) wall.x = -1;
    if (me->position.y < 60) wall.y = 1; else if (me->position.y > FloorY() - 55) wall.y = -1;
    return Vector2Add(force, Vector2Scale(wall, 650.0f));
}

static void Slider(int id, const char *label, float x, float *value, float max)
{
    Rectangle track = { x, PANEL_Y + 40, 150, 10 };
    Vector2 mouse = GetMousePosition();
    Rectangle hit = { track.x - 8, track.y - 12, track.width + 16, 34 };
    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(mouse, hit)) activeSlider = id;
    if (activeSlider == id) *value = Clamp((mouse.x - track.x)/track.width, 0, 1)*max;
    DrawText(TextFormat("%s %.1f", label, *value), (int)x, PANEL_Y + 14, 20, LIGHTGRAY);
    DrawRectangleRec(track, Fade(GRAY, 0.5f));
    DrawRectangle((int)track.x, (int)track.y, (int)(track.width**value/max), 10, SKYBLUE);
    DrawCircleV((Vector2){ track.x + track.width**value/max, track.y + 5 }, 9, RAYWHITE);
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    float time = (float)GetTime();
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        predator = (Vector2){ 400.0f + 280.0f*sinf(time*0.55f), 190.0f + 110.0f*sinf(time*0.9f + 1.0f) };
        predatorOut = true;
    }
    else
    {
        predatorOut = (mouse.y < PANEL_Y) && !IsMouseButtonDown(MOUSE_BUTTON_RIGHT) && !Vector2Equals(mouse, Vector2Zero());
        if (predatorOut) predator = mouse;
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) activeSlider = -1;
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && (mouse.y < PANEL_Y)) for (int i = 0; i < 10; i++) AddBoid(Vector2Add(mouse, (Vector2){ (float)GetRandomValue(-20, 20), (float)GetRandomValue(-20, 20) }));
        if (IsKeyPressed(KEY_R)) boidCount = 0;
        if (boidCount == 0) for (int i = 0; i < 160; i++) AddBoid((Vector2){ (float)GetRandomValue(60, 740), (float)GetRandomValue(60, 330) });
    }

    static Vector2 steer[MAX_BOIDS];
    for (int i = 0; i < boidCount; i++) steer[i] = Steer(i);
    for (int i = 0; i < boidCount; i++)
    {
        Boid *b = &boids[i];
        b->velocity = Vector2Add(b->velocity, Vector2Scale(steer[i], dt));
        b->velocity = Vector2ClampValue(b->velocity, MIN_SPEED, MAX_SPEED);
        b->position = Vector2Add(b->position, Vector2Scale(b->velocity, dt));
        b->position = Vector2Clamp(b->position, (Vector2){ 0, 0 }, (Vector2){ SCREEN_WIDTH, FloorY() });
        b->trailTimer += dt;
        if (b->trailTimer > 0.05f)
        {
            b->trailTimer = 0;
            for (int t = TRAIL - 1; t > 0; t--) b->trail[t] = b->trail[t - 1];
            b->trail[0] = b->position;
        }
    }

    BeginDrawing();
        ClearBackground((Color){ 12, 18, 30, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 12, 18, 30, 255 }, (Color){ 30, 40, 70, 255 });

        for (int i = 0; i < boidCount; i++)
        {
            Boid *b = &boids[i];
            float angle = Vector2Angle((Vector2){ 1, 0 }, b->velocity);        // Heading in radians
            Color color = ColorFromHSV(fmodf(angle*RAD2DEG + 360.0f, 360.0f), 0.55f, 1.0f);
            for (int t = 0; t < TRAIL - 1; t++)
                DrawLineEx(b->trail[t], b->trail[t + 1], preview? 3.0f : 2.0f, Fade(color, 0.35f*(1.0f - (float)t/TRAIL)));
            float s = preview? 1.6f : 1.0f;
            Vector2 tip = Vector2Add(b->position, Vector2Rotate((Vector2){ 10*s, 0 }, angle));
            Vector2 left = Vector2Add(b->position, Vector2Rotate((Vector2){ -6*s, -5*s }, angle));
            Vector2 right = Vector2Add(b->position, Vector2Rotate((Vector2){ -6*s, 5*s }, angle));
            DrawTriangle(tip, left, right, color);
            DrawTriangle(tip, right, left, color);
        }

        if (predatorOut)
        {
            DrawCircleGradient(predator, FEAR_RADIUS, Fade(RED, 0.25f), Fade(RED, 0.0f));
            DrawCircleV(predator, preview? 14 : 9, RED);
            DrawCircleLinesV(predator, FEAR_RADIUS, Fade(RED, 0.5f));
        }

        if (!preview)
        {
            DrawText(TextFormat("%d boids   click: add ten   R: reset   the red hawk follows the mouse", boidCount), 12, 12, 20, LIGHTGRAY);
            DrawRectangle(0, PANEL_Y, SCREEN_WIDTH, SCREEN_HEIGHT - PANEL_Y, Fade(BLACK, 0.55f));
            Slider(0, "Separation", 24, &separation, 4);
            Slider(1, "Alignment", 220, &alignment, 4);
            Slider(2, "Cohesion", 416, &cohesion, 4);
            Slider(3, "Fear", 612, &fear, 8);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: boids");

    for (int i = 0; i < (preview? 110 : 160); i++) AddBoid((Vector2){ (float)GetRandomValue(60, 740), (float)GetRandomValue(60, 330) });

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
