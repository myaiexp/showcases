// Fixed timestep: the same bouncing balls stepped at a fixed rate with an accumulator, and by raw frame time
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <string.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define PANE_WIDTH 400
#define BALLS 6
#define FLOOR_Y 290.0f
#define GRAVITY 900.0f
#define RESTITUTION 0.94f
#define PEAKS 40
#define STAMPS 160
#define WINDOW_SECONDS 1.5f
#define ROUND_SECONDS 10.0f

typedef struct { float x, y, vx, vy; } Ball;
typedef struct { Ball b[BALLS]; Vector2 peaks[PEAKS]; int peakCount; } World;

static bool preview = false;            // Gallery card: stutter is on, no text but the titles
static World fixedWorld, prevWorld, naiveWorld;
static float hz = 30.0f, accumulator = 0.0f, simTime = 0.0f, roundTime = 0.0f;
static int stutter = 2;                 // 0 none, 1 mild, 2 heavy, 3 awful
static bool interpolate = true;
static float frameStamps[STAMPS], stepStamps[STAMPS];
static int frameCount = 0, stepCount = 0, lastStepsInFrame = 0;
static float lastDt = 0.0f;

static void ResetWorld(World *w)
{
    memset(w, 0, sizeof(World));
    for (int i = 0; i < BALLS; i++)
        w->b[i] = (Ball){ 40.0f + 64.0f*i, 30.0f + 22.0f*(i%3), 18.0f + 9.0f*(i%3), 0.0f };
}

static void ResetAll(void)
{
    ResetWorld(&fixedWorld); ResetWorld(&naiveWorld); prevWorld = fixedWorld;
    accumulator = 0.0f; roundTime = 0.0f; frameCount = stepCount = 0;
}

// One physics step of dt seconds (semi-implicit Euler with a bouncy floor and soft walls)
static void StepWorld(World *w, float dt)
{
    for (int i = 0; i < BALLS; i++)
    {
        Ball *b = &w->b[i];
        float before = b->vy;
        b->vy += GRAVITY*dt;
        b->y += b->vy*dt;
        b->x += b->vx*dt;
        if (b->y > FLOOR_Y) { b->y = FLOOR_Y; b->vy = -b->vy*RESTITUTION; }
        if (b->x < 14.0f || b->x > PANE_WIDTH - 14.0f) b->vx = -b->vx;
        if (before < 0.0f && b->vy >= 0.0f && w->peakCount < PEAKS) w->peaks[w->peakCount++] = (Vector2){ b->x, b->y };   // Apex
    }
}

static void Stamp(float *ring, int *count, float t)
{
    ring[*count%STAMPS] = t; (*count)++;
}

static void DrawTicks(float *ring, int count, float y, float h, Color c, float x0)
{
    for (int i = 0; i < STAMPS && i < count; i++)
    {
        float age = simTime - ring[i];
        if (age < 0.0f || age > WINDOW_SECONDS) continue;
        DrawRectangle((int)(x0 + (PANE_WIDTH - 40)*(1.0f - age/WINDOW_SECONDS)), (int)y, 2, (int)h, c);
    }
}

static void DrawPane(const World *w, const World *from, float alpha, int x0, const char *title, Color accent)
{
    DrawRectangle(x0, 0, PANE_WIDTH, (int)FLOOR_Y + 14, (Color){ 20, 22, 36, 255 });
    DrawRectangle(x0, (int)FLOOR_Y + 14, PANE_WIDTH, 4, accent);
    for (int i = 0; i < w->peakCount; i++) DrawCircleV(Vector2Add(w->peaks[i], (Vector2){ (float)x0, 0 }), 3.0f, Fade(accent, 0.6f));
    for (int i = 0; i < BALLS; i++)
    {
        Vector2 p = { w->b[i].x, w->b[i].y };
        if (from) p = Vector2Lerp((Vector2){ from->b[i].x, from->b[i].y }, p, alpha);
        DrawCircleV((Vector2){ x0 + p.x, p.y }, 13.0f, ColorFromHSV(30.0f + 55.0f*i, 0.7f, 1.0f));
        DrawCircleV((Vector2){ x0 + p.x - 4, p.y - 4 }, 4.0f, Fade(WHITE, 0.6f));
    }
    DrawText(title, x0 + 12, 10, preview? 26 : 20, accent);
}

static void UpdateDrawFrame(void)
{
    float real = fminf(GetFrameTime(), 0.1f);
    if (!preview)
    {
        if (IsKeyPressed(KEY_UP) || IsKeyPressed(KEY_RIGHT)) hz = fminf(hz + 5.0f, 120.0f);
        if (IsKeyPressed(KEY_DOWN) || IsKeyPressed(KEY_LEFT)) hz = fmaxf(hz - 5.0f, 5.0f);
        if (IsKeyPressed(KEY_S)) stutter = (stutter + 1)%4;
        if (IsKeyPressed(KEY_I)) interpolate = !interpolate;
        if (IsKeyPressed(KEY_R)) ResetAll();
        Rectangle slider = { 130, 400, 200, 14 };
        Vector2 m = GetMousePosition();
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT) && m.y > 385 && m.y < 425 && m.x > 110 && m.x < 350) hz = Clamp(5.0f + 115.0f*(m.x - slider.x)/slider.width, 5.0f, 120.0f);
    }

    // A frame's time, made lumpy on purpose: some frames take several times longer
    float dt = real;
    if (stutter > 0 && GetRandomValue(0, 99) < 14) dt *= 1.0f + 1.6f*stutter;
    lastDt = dt;
    simTime += dt; roundTime += dt;
    if (roundTime > ROUND_SECONDS) ResetAll();
    Stamp(frameStamps, &frameCount, simTime);

    // Fixed: bank the frame's time, spend it in equal steps (capped so a long stall cannot snowball)
    float step = 1.0f/hz;
    accumulator += dt;
    lastStepsInFrame = 0;
    while (accumulator >= step && lastStepsInFrame < 12)
    {
        prevWorld = fixedWorld;
        StepWorld(&fixedWorld, step);
        accumulator -= step; lastStepsInFrame++;
        Stamp(stepStamps, &stepCount, simTime);
    }
    if (accumulator > step) accumulator = 0.0f;
    float alpha = accumulator/step;

    // Naive: one step as long as the frame
    StepWorld(&naiveWorld, dt);

    BeginDrawing();
        ClearBackground((Color){ 10, 10, 18, 255 });
        DrawPane(&fixedWorld, interpolate? &prevWorld : NULL, alpha, 0, preview? "Fixed step" : TextFormat("Fixed %.0f Hz", hz), SKYBLUE);
        DrawPane(&naiveWorld, NULL, 0.0f, PANE_WIDTH, preview? "dt = frame" : "Variable step (dt = frame time)", ORANGE);
        DrawLine(PANE_WIDTH, 0, PANE_WIDTH, SCREEN_HEIGHT, DARKGRAY);

        // Timelines: frames above, simulation steps below
        for (int p = 0; p < 2; p++)
        {
            float x0 = p*PANE_WIDTH + 20.0f;
            DrawRectangle(p*PANE_WIDTH + 10, 330, PANE_WIDTH - 20, 56, Fade(WHITE, 0.05f));
            DrawTicks(frameStamps, frameCount, 336.0f, 20.0f, RAYWHITE, x0);
            DrawTicks(p == 0? stepStamps : frameStamps, p == 0? stepCount : frameCount, 362.0f, 18.0f, p == 0? SKYBLUE : ORANGE, x0);
        }
        if (!preview)
        {
            DrawText("frames", 18, 332, 10, GRAY); DrawText("steps", 18, 368, 10, GRAY);
            DrawText("frames", PANE_WIDTH + 18, 332, 10, GRAY); DrawText("steps", PANE_WIDTH + 18, 368, 10, GRAY);
            DrawText(TextFormat("%d steps this frame", lastStepsInFrame), 20, 34, 20, LIGHTGRAY);
            DrawText(TextFormat("one %.0f ms step", lastDt*1000.0f), PANE_WIDTH + 20, 34, 20, LIGHTGRAY);
            DrawText("Rate", 20, 394, 20, RAYWHITE);
            DrawRectangle(130, 400, 200, 14, Fade(WHITE, 0.2f));
            DrawCircle((int)(130 + 200*(hz - 5.0f)/115.0f), 407, 10, SKYBLUE);
            DrawText(TextFormat("%.0f Hz", hz), 345, 394, 20, SKYBLUE);
            DrawText(TextFormat("Up/Down: rate   S: stutter %d   I: interpolation %s   R: restart", stutter, interpolate? "on" : "off"), 20, 424, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: fixed timestep");
    SetRandomSeed(3);
    ResetAll();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
