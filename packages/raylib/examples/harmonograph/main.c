// Harmonograph: four damped pendulums draw a curve progressively, colour sliding along the path
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_POINTS 7000
#define CHUNK 56
#define STEP 0.011f

typedef struct Pendulum { float amp, freq, phase, damping; } Pendulum;

static Pendulum pend[4];            // 0,1 swing the pen in x; 2,3 in y
static Vector2 points[MAX_POINTS];
static int count = 0;
static int pointsPerFrame = 110;
static float hueStart = 180, holdTimer = 0, fade = 1;
static int palette = 0;
static bool preview = false;
static const char *paletteNames[3] = { "Rainbow arc", "Ember", "Ocean" };

static const float ratios[] = { 1.5f, 2, 2.5f, 3, 4.0f/3, 5.0f/3, 5.0f/4, 7.0f/4 };

static Vector2 Pen(float t)
{
    float x = 0, y = 0;
    for (int i = 0; i < 2; i++) x += pend[i].amp*sinf(pend[i].freq*t + pend[i].phase)*expf(-pend[i].damping*t);
    for (int i = 2; i < 4; i++) y += pend[i].amp*sinf(pend[i].freq*t + pend[i].phase)*expf(-pend[i].damping*t);
    return (Vector2){ 400 + x*1.3f, 225 + y*1.05f };
}

static void Randomise(void)
{
    float base = 1.6f + GetRandomValue(0, 200)/100.0f;
    int pick[4] = { 0, GetRandomValue(0, 7), GetRandomValue(0, 7), GetRandomValue(0, 7) };
    for (int i = 0; i < 4; i++)
    {
        float detune = GetRandomValue(-50, 50)/10000.0f*base;       // A slight mismatch makes the pattern precess
        float amp = (i%2 == 0)? 130.0f : 70.0f;
        pend[i] = (Pendulum){ amp, (i == 0)? base + detune : base*ratios[pick[i]] + detune, GetRandomValue(0, 628)/100.0f, 0.004f + GetRandomValue(0, 20)/2000.0f };
    }
    hueStart = (float)GetRandomValue(0, 359);
    palette = GetRandomValue(0, 2);
    count = 0; fade = 1; holdTimer = 0;
}

static Color PathColor(float f, float hueBase)
{
    // f runs 0 at the oldest end to 1 at the pen, and the line brightens towards the pen
    float a = preview? 0.3f + 0.7f*f : 0.12f + 0.88f*f*f;
    switch (palette)
    {
        case 1: return Fade(ColorFromHSV(fmodf(hueBase*0.15f, 360) + f*55.0f, 0.85f, 1.0f), a*fade);
        case 2: return Fade(ColorFromHSV(170 + f*90.0f + hueBase*0.1f, 0.65f, 1.0f), a*fade);
        default: return Fade(ColorFromHSV(fmodf(hueBase + f*240.0f, 360), 0.7f, 1.0f), a*fade);
    }
}

static void UpdateDrawFrame(void)
{
    if (preview) pointsPerFrame = 150;
    else
    {
        if (IsKeyPressed(KEY_SPACE) || IsKeyPressed(KEY_R) || IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) Randomise();
        if (IsKeyPressed(KEY_C)) palette = (palette + 1)%3;
        if (IsKeyDown(KEY_UP)) pointsPerFrame = (int)fminf(pointsPerFrame + 3, 600);
        if (IsKeyDown(KEY_DOWN)) pointsPerFrame = (int)fmaxf(pointsPerFrame - 3, 10);
    }
    for (int k = 0; k < pointsPerFrame && count < MAX_POINTS; k++) { points[count] = Pen(count*STEP); count++; }
    if (count >= MAX_POINTS)
    {
        holdTimer += GetFrameTime();
        if (preview && holdTimer > 2.0f) fade = fmaxf(fade - GetFrameTime(), 0);
        if (preview && fade <= 0) Randomise();
    }

    BeginDrawing();
        ClearBackground((Color){ 10, 10, 16, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 14, 14, 24, 255 }, (Color){ 8, 8, 12, 255 });
        BeginBlendMode(BLEND_ADDITIVE);
            // The oldest, faintest part with DrawLineStrip, the lively head as thicker splines
            int split = (count > 1800)? count - 1800 : 0;
            for (int s = 0; s < count - 1; s += CHUNK)
            {
                int len = (s + CHUNK + 1 <= count)? CHUNK + 1 : count - s;
                if (len < 2) break;
                Color c = PathColor((float)s/MAX_POINTS, hueStart);
                if (!preview && s + len < split) DrawLineStrip(&points[s], len, c);
                else DrawSplineLinear(&points[s], len, preview? 5.0f : 1.8f, c);
            }
        EndBlendMode();
        if (count > 0) DrawCircleV(points[count - 1], preview? 10 : 5, Fade(WHITE, 0.9f*fade));

        if (preview) DrawText(paletteNames[palette], 14, 10, 24, Fade(WHITE, 0.4f));
        else
        {
            DrawText("Space or click: new pendulums  |  C: palette  |  Up/Down: drawing speed", 12, 10, 18, LIGHTGRAY);
            DrawText(TextFormat("x: %.2f, %.2f   y: %.2f, %.2f rad/s   %d points", pend[0].freq, pend[1].freq, pend[2].freq, pend[3].freq, count), 12, SCREEN_HEIGHT - 26, 16, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: harmonograph");
    SetRandomSeed(preview? 7 : 42);
    Randomise();
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
