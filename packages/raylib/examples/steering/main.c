// Steering behaviours: seek, flee, arrive, wander and path following, with each force drawn as an arrow
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define AGENTS 5
#define TRAIL 28
#define PATH_POINTS 7
#define MAX_FORCE 420.0f
#define PATH_RADIUS 26.0f

typedef enum { SEEK, FLEE, ARRIVE, WANDER, FOLLOW, MODES } Mode;

typedef struct Agent {
    Vector2 position;
    Vector2 velocity;
    Vector2 desired;        // What the behaviour wants the velocity to be
    Vector2 steering;       // desired - velocity, limited: the force actually applied
    Vector2 probe;          // Wander circle point or path look-ahead, drawn as a dot
    Vector2 trail[TRAIL];
    float wanderAngle;
    float maxSpeed;
    float hue;
} Agent;

static const char *modeNames[MODES] = { "Seek", "Flee", "Arrive", "Wander", "Path following" };
static const char *shortNames[MODES] = { "Seek", "Flee", "Arrive", "Wander", "Path" };
static const char *modeRules[MODES] = {
    "desired = normalize(target - position) * maxSpeed",
    "desired = normalize(position - threat) * maxSpeed, inside the red ring",
    "desired = normalize(target - position) * maxSpeed * min(distance / slowRadius, 1)",
    "seek a point on a small circle ahead; nudge its angle a little each frame",
    "look ahead, find the nearest point on the path, seek a point further along it",
};

static Agent agents[AGENTS];
static Vector2 path[PATH_POINTS];
static Mode mode = SEEK;
static bool preview = false;
static Vector2 cursor = { 400, 225 };
static bool moved = false;
static int dragPoint = -1;
static float modeClock = 0, trailClock = 0;

static Vector2 SeekForce(Agent *a, Vector2 target, float slowRadius)
{
    Vector2 offset = Vector2Subtract(target, a->position);
    float speed = a->maxSpeed;
    if (slowRadius > 0) speed *= Clamp(Vector2Length(offset)/slowRadius, 0, 1);       // Arrive: slow near the target
    a->desired = Vector2Scale(Vector2Normalize(offset), speed);
    return Vector2ClampValue(Vector2Subtract(a->desired, a->velocity), 0, MAX_FORCE);
}

static Vector2 Wander(Agent *a)
{
    Vector2 heading = Vector2Normalize(a->velocity);
    a->wanderAngle += (float)GetRandomValue(-100, 100)/100.0f*0.35f;
    Vector2 centre = Vector2Add(a->position, Vector2Scale(heading, 70));
    a->probe = Vector2Add(centre, Vector2Rotate(Vector2Scale(heading, 32), a->wanderAngle));
    return SeekForce(a, a->probe, 0);
}

// The nearest spot on the closed path to a point, and the direction the path runs there
static Vector2 NearestOnPath(Vector2 point, Vector2 *direction)
{
    float best = 1.0e9f;
    Vector2 found = path[0];
    for (int i = 0; i < PATH_POINTS; i++)
    {
        Vector2 a = path[i], b = path[(i + 1)%PATH_POINTS];
        Vector2 ab = Vector2Subtract(b, a);
        float t = Clamp(Vector2DotProduct(Vector2Subtract(point, a), ab)/Vector2LengthSqr(ab), 0, 1);
        Vector2 spot = Vector2Add(a, Vector2Scale(ab, t));
        if (Vector2Distance(point, spot) < best) { best = Vector2Distance(point, spot); found = spot; *direction = Vector2Normalize(ab); }
    }
    return found;
}

static Vector2 FollowPath(Agent *a)
{
    Vector2 future = Vector2Add(a->position, Vector2Scale(a->velocity, 0.45f)), direction = { 1, 0 };
    Vector2 spot = NearestOnPath(future, &direction);
    a->probe = future;
    if (Vector2Distance(future, spot) < PATH_RADIUS) { a->desired = a->velocity; return Vector2Zero(); }   // On the road: keep going
    return SeekForce(a, Vector2Add(spot, Vector2Scale(direction, 30)), 0);
}

static void DrawArrow(Vector2 from, Vector2 to, float thick, Color color)
{
    if (Vector2Distance(from, to) < 3) return;
    Vector2 back = Vector2Scale(Vector2Normalize(Vector2Subtract(from, to)), 9 + thick*2);
    DrawLineEx(from, to, thick, color);
    DrawTriangle(to, Vector2Add(to, Vector2Rotate(back, 0.45f)), Vector2Add(to, Vector2Rotate(back, -0.45f)), color);
    DrawTriangle(to, Vector2Add(to, Vector2Rotate(back, -0.45f)), Vector2Add(to, Vector2Rotate(back, 0.45f)), color);
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    float time = (float)GetTime();
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        cursor = (Vector2){ 400.0f + 290.0f*sinf(time*0.7f), 225.0f + 130.0f*sinf(time*1.1f) };
        modeClock += dt;
        if (modeClock > 4.5f) { modeClock = 0; mode = (Mode)((mode + 1)%MODES); }
    }
    else
    {
        if (!moved && (mouse.x != 0 || mouse.y != 0)) moved = true;
        if (moved) cursor = mouse;
        else cursor = (Vector2){ 400.0f + 260.0f*sinf(time*0.8f), 250.0f + 110.0f*sinf(time*1.3f) };
        for (int i = 0; i < MODES; i++)
        {
            Rectangle chip = { 12.0f + i*100, 40, 94, 26 };
            if (IsKeyPressed(KEY_ONE + i) || (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(mouse, chip))) mode = (Mode)i;
        }
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && (mode == FOLLOW))
            for (int i = 0; i < PATH_POINTS; i++) if (Vector2Distance(mouse, path[i]) < 18) dragPoint = i;
        if (dragPoint >= 0) path[dragPoint] = Vector2Clamp(mouse, (Vector2){ 20, 90 }, (Vector2){ 780, 430 });
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) dragPoint = -1;
    }

    trailClock += dt;
    bool sample = trailClock > 0.04f;
    if (sample) trailClock = 0;
    for (int i = 0; i < AGENTS; i++)
    {
        Agent *a = &agents[i];
        Vector2 force = Vector2Zero();
        a->probe = a->position;
        if (mode == SEEK) force = SeekForce(a, cursor, 0);
        else if (mode == ARRIVE) force = SeekForce(a, Vector2Add(cursor, Vector2Rotate((Vector2){ 36, 0 }, i*(2.0f*PI/AGENTS))), 150);
        else if (mode == WANDER) force = Wander(a);
        else if (mode == FOLLOW) force = FollowPath(a);
        else
        {
            if (Vector2Distance(a->position, cursor) < 230)
            {
                Vector2 flee = Vector2Scale(Vector2Normalize(Vector2Subtract(a->position, cursor)), a->maxSpeed);
                a->desired = flee;
                force = Vector2ClampValue(Vector2Subtract(flee, a->velocity), 0, MAX_FORCE*1.5f);
            }
            else force = Wander(a);
        }
        // Keep everyone on screen: a gentle push inward near the edges
        if ((a->position.x < 40) || (a->position.x > SCREEN_WIDTH - 40) || (a->position.y < 80) || (a->position.y > SCREEN_HEIGHT - 40))
            force = Vector2Add(force, Vector2Scale(Vector2Normalize(Vector2Subtract((Vector2){ 400, 250 }, a->position)), MAX_FORCE));
        a->steering = force;
        a->velocity = Vector2ClampValue(Vector2Add(a->velocity, Vector2Scale(force, dt)), 20, a->maxSpeed);
        if ((mode == ARRIVE) && (Vector2Distance(a->position, cursor) < 60)) a->velocity = Vector2Scale(a->velocity, 1.0f - 0.6f*dt);
        a->position = Vector2Add(a->position, Vector2Scale(a->velocity, dt));
        if (sample)
        {
            for (int t = TRAIL - 1; t > 0; t--) a->trail[t] = a->trail[t - 1];
            a->trail[0] = a->position;
        }
    }

    BeginDrawing();
        ClearBackground((Color){ 18, 22, 32, 255 });
        for (int x = 0; x < SCREEN_WIDTH; x += 50) DrawLine(x, 0, x, SCREEN_HEIGHT, (Color){ 24, 30, 44, 255 });
        for (int y = 0; y < SCREEN_HEIGHT; y += 50) DrawLine(0, y, SCREEN_WIDTH, y, (Color){ 24, 30, 44, 255 });

        if (mode == FOLLOW)
        {
            for (int i = 0; i < PATH_POINTS; i++)
            {
                Vector2 a = path[i], b = path[(i + 1)%PATH_POINTS];
                DrawLineEx(a, b, PATH_RADIUS*2, Fade(SKYBLUE, 0.16f));
                DrawCircleV(a, PATH_RADIUS, Fade(SKYBLUE, 0.16f));
                DrawLineEx(a, b, 2, Fade(SKYBLUE, 0.7f));
            }
            if (!preview) for (int i = 0; i < PATH_POINTS; i++) DrawCircleV(path[i], 6, SKYBLUE);
        }
        else
        {
            DrawCircleV(cursor, 9, GOLD);
            if (mode == ARRIVE) DrawCircleLinesV(cursor, 150, Fade(GOLD, 0.6f));
            if (mode == FLEE) DrawCircleLinesV(cursor, 230, Fade(RED, 0.6f));
        }

        float scale = preview? 1.6f : 1.0f;
        for (int i = 0; i < AGENTS; i++)
        {
            Agent *a = &agents[i];
            Color color = ColorFromHSV(a->hue, 0.6f, 1.0f);
            for (int t = 0; t < TRAIL - 1; t++) DrawLineEx(a->trail[t], a->trail[t + 1], 2, Fade(color, 0.4f*(1.0f - (float)t/TRAIL)));
            if (mode == WANDER)
            {
                Vector2 centre = Vector2Add(a->position, Vector2Scale(Vector2Normalize(a->velocity), 70));
                DrawCircleLinesV(centre, 32, Fade(WHITE, 0.4f));
                DrawLineEx(centre, a->probe, 1.5f, Fade(WHITE, 0.4f));
                DrawCircleV(a->probe, 4*scale, WHITE);
            }
            if (mode == FOLLOW) DrawCircleV(a->probe, 4*scale, WHITE);
            float angle = Vector2Angle((Vector2){ 1, 0 }, a->velocity);
            Vector2 tip = Vector2Add(a->position, Vector2Rotate((Vector2){ 14*scale, 0 }, angle));
            Vector2 left = Vector2Add(a->position, Vector2Rotate((Vector2){ -9*scale, -8*scale }, angle));
            Vector2 right = Vector2Add(a->position, Vector2Rotate((Vector2){ -9*scale, 8*scale }, angle));
            DrawTriangle(tip, left, right, color);  DrawTriangle(tip, right, left, color);
            // Blue: what it wants.  Green: what it is doing.  Red: the push that turns one into the other.
            float thick = preview? 3.0f : 2.0f;
            DrawArrow(a->position, Vector2Add(a->position, Vector2Scale(a->desired, 0.5f)), thick, (Color){ 90, 150, 255, 255 });
            DrawArrow(a->position, Vector2Add(a->position, Vector2Scale(a->velocity, 0.5f)), thick, LIME);
            DrawArrow(Vector2Add(a->position, Vector2Scale(a->velocity, 0.5f)), Vector2Add(Vector2Add(a->position, Vector2Scale(a->velocity, 0.5f)), Vector2Scale(a->steering, 0.3f)), thick, RED);
        }

        DrawText(modeNames[mode], 12, 10, preview? 44 : 24, RAYWHITE);
        if (!preview)
        {
            for (int i = 0; i < MODES; i++)
            {
                Rectangle chip = { 12.0f + i*100, 40, 94, 26 };
                DrawRectangleRounded(chip, 0.3f, 6, (i == mode)? DARKBLUE : Fade(GRAY, 0.35f));
                DrawText(TextFormat("%d %s", i + 1, shortNames[i]), (int)chip.x + 8, (int)chip.y + 5, 16, (i == mode)? YELLOW : LIGHTGRAY);
            }
            DrawText(modeRules[mode], 12, 74, 16, LIGHTGRAY);
            DrawText("blue: desired velocity   green: velocity   red: steering force    move the mouse; drag path points in mode 5", 12, 428, 14, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: steering behaviours");

    for (int i = 0; i < AGENTS; i++)
    {
        agents[i].position = (Vector2){ 150.0f + i*120.0f, 330.0f + (float)GetRandomValue(-30, 30) };
        agents[i].velocity = Vector2Rotate((Vector2){ 100, 0 }, (float)GetRandomValue(0, 628)/100.0f);
        agents[i].maxSpeed = 150.0f + i*14.0f;
        agents[i].hue = i*70.0f + 20.0f;
        for (int t = 0; t < TRAIL; t++) agents[i].trail[t] = agents[i].position;
    }
    Vector2 loop[PATH_POINTS] = { { 120, 330 }, { 220, 150 }, { 400, 120 }, { 560, 190 }, { 690, 140 }, { 700, 340 }, { 400, 400 } };
    for (int i = 0; i < PATH_POINTS; i++) path[i] = loop[i];

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
