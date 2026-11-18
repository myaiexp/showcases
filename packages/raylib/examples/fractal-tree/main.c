// Fractal tree: recursive branches swaying in the wind, shaped by the mouse
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define PETALS 70

typedef struct Season { const char *name; Color sky1, sky2, leaf1, leaf2; } Season;

static const Season seasons[4] = {
    { "Spring", { 255, 214, 226, 255 }, { 250, 242, 235, 255 }, { 255, 150, 190, 255 }, { 255, 210, 225, 255 } },
    { "Summer", { 90, 170, 235, 255 },  { 220, 240, 250, 255 }, { 40, 150, 70, 255 },   { 130, 210, 90, 255 } },
    { "Autumn", { 245, 170, 100, 255 }, { 255, 230, 190, 255 }, { 210, 80, 30, 255 },   { 250, 190, 50, 255 } },
    { "Winter", { 120, 140, 180, 255 }, { 225, 232, 245, 255 }, { 235, 240, 250, 255 }, { 190, 205, 230, 255 } },
};

static int season = 0;
static float spread = 25, asym = 0.0f, wind = 1.0f, sway = 0;
static int maxDepth = 10;
static unsigned leafCount = 0;
static bool preview = false;

static void Branch(Vector2 start, float angle, float length, int depth)
{
    // Thin twigs bend more than the trunk, and the phase shifts with depth so waves run up the tree
    float bend = sinf(sway + depth*0.5f)*wind*(1.0f + (maxDepth - depth)*0.12f)*0.025f*RAD2DEG*0.35f;
    angle += bend;
    Vector2 end = { start.x + sinf(angle*DEG2RAD)*length, start.y - cosf(angle*DEG2RAD)*length };
    float t = (float)depth/maxDepth;     // 1 at the trunk, ~0 at the tips
    Color bark = ColorLerp((Color){ 150, 220, 120, 255 }, (Color){ 90, 62, 44, 255 }, Clamp(t*1.6f, 0, 1));
    if (depth > maxDepth - 2) bark = (Color){ 100, 80, 56, 255 };
    DrawLineEx(start, end, 1.0f + t*t*11.0f, bark);
    DrawCircleV(end, (1.0f + t*t*11.0f)*0.5f, bark);          // Round joints hide the seams

    if (depth == 0)
    {
        Color leaf = ColorLerp(seasons[season].leaf1, seasons[season].leaf2, (float)(leafCount++%7)/6.0f);
        if (season != 3 || (leafCount%3 == 0)) DrawCircleV(end, 4.5f, leaf);
        return;
    }
    float left = spread*(1.0f - asym), right = spread*(1.0f + asym);
    Branch(end, angle - left, length*0.76f, depth - 1);
    Branch(end, angle + right, length*0.72f, depth - 1);
}

static void UpdateDrawFrame(void)
{
    float now = (float)GetTime();
    Vector2 mouse = GetMousePosition();
    static bool touched = false;
    if (GetMouseDelta().x != 0 || GetMouseDelta().y != 0) touched = true;
    if (preview || !touched)        // Until the mouse moves, the tree shows off on its own
    {
        spread = 24 + 12*sinf(now*0.45f);
        maxDepth = 10;
        asym = 0.1f*sinf(now*0.2f);
        if (preview) season = ((int)(now/6))%4;
    }
    else
    {
        spread = 5 + Clamp(mouse.x/SCREEN_WIDTH, 0, 1)*50;
        maxDepth = 3 + (int)(Clamp(1.0f - mouse.y/SCREEN_HEIGHT, 0, 1)*8.99f);
        if (IsKeyPressed(KEY_S) || IsKeyPressed(KEY_SPACE)) season = (season + 1)%4;
        if (IsKeyDown(KEY_RIGHT)) wind = fminf(wind + GetFrameTime()*2, 6);
        if (IsKeyDown(KEY_LEFT)) wind = fmaxf(wind - GetFrameTime()*2, 0);
        if (IsKeyDown(KEY_UP)) asym = fminf(asym + GetFrameTime(), 0.5f);
        if (IsKeyDown(KEY_DOWN)) asym = fmaxf(asym - GetFrameTime(), -0.5f);
    }
    sway = now*(1.6f + wind*0.3f);
    leafCount = 0;

    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, seasons[season].sky1, seasons[season].sky2);
        DrawCircleGradient((Vector2){ 640, 110 }, 70, Fade(WHITE, 0.8f), Fade(WHITE, 0));
        // Hills and ground
        DrawEllipseV((Vector2){ 180, 470 }, 360, 110, Fade((Color){ 70, 90, 80, 255 }, 0.5f));
        DrawEllipseV((Vector2){ 640, 480 }, 400, 120, Fade((Color){ 60, 80, 70, 255 }, 0.55f));
        DrawRectangleGradientV(0, 410, SCREEN_WIDTH, 40, (Color){ 52, 68, 56, 255 }, (Color){ 30, 42, 36, 255 });

        Branch((Vector2){ 400, 420 }, 0 + sinf(sway)*wind*0.6f, 78, maxDepth);

        // Drifting petals or leaves, positions computed from time
        for (int i = 0; i < PETALS; i++)
        {
            float life = fmodf(now*(0.05f + (i%5)*0.012f) + i*0.137f, 1.0f);
            Vector2 p = { fmodf(i*97.0f + life*200*(0.5f + wind*0.4f), 840) - 20, -10 + life*440 };
            p.x += sinf(now*1.5f + i)*14;
            DrawCircleV(p, 2.5f, Fade(seasons[season].leaf1, 0.8f));
        }

        if (!preview)
        {
            DrawText(TextFormat("%s   angle %.0f   depth %d   wind %.1f", seasons[season].name, spread, maxDepth, wind), 12, 36, 20, (Color){ 40, 40, 50, 255 });
            DrawText("Mouse: x = branch angle, y = depth  |  S: season  |  Left/Right: wind  |  Up/Down: lean", 12, 10, 18, (Color){ 40, 40, 50, 255 });
        }
        else DrawText(seasons[season].name, 14, 10, 28, (Color){ 40, 40, 50, 255 });
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: fractal tree");
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
