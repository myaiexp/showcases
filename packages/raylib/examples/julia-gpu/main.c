// Julia set: a fragment-shader fractal; the mouse picks the constant, the wheel zooms
#include "raylib.h"
#include <stddef.h>
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define SPAN_X 3.4f                 // Width of the complex plane in view at zoom 1 (matches the shader)
#define PICKER_W 224
#define PICKER_H 126
#define PICKER_X (SCREEN_WIDTH - PICKER_W - 12)
#define PICKER_Y 12

static bool preview = false;
static Shader shader = { 0 };
static int locRect, locC, locCenter, locZoom, locPhase, locMode, locPalette;
static Vector2 c = { -0.8f, 0.156f };
static Vector2 center = { 0.0f, 0.0f };
static float zoom = 1.0f;
static int palette = 0;
static bool locked = false;
static const char *paletteNames[5] = { "Rainbow", "Ember", "Lagoon", "Orchid", "Ice" };

// Mouse position to a point of the Mandelbrot picker, which the whole screen stands for
static Vector2 PickC(Vector2 m)
{
    float spanY = SPAN_X*SCREEN_HEIGHT/SCREEN_WIDTH;
    return (Vector2){ -0.6f + (m.x/SCREEN_WIDTH - 0.5f)*SPAN_X, (m.y/SCREEN_HEIGHT - 0.5f)*spanY };
}

// Complex-plane position under a screen position, in the Julia view
static Vector2 ToPlane(Vector2 m)
{
    float spanY = SPAN_X*SCREEN_HEIGHT/SCREEN_WIDTH;
    return (Vector2){ center.x + (m.x/SCREEN_WIDTH - 0.5f)*SPAN_X/zoom, center.y + (m.y/SCREEN_HEIGHT - 0.5f)*spanY/zoom };
}

// One full-rect pass of the shader: the Julia view or the Mandelbrot picker
static void Pass(int mode, Rectangle r)
{
    float rect[4] = { r.x, r.y, r.width, r.height };
    SetShaderValue(shader, locRect, rect, SHADER_UNIFORM_VEC4);
    SetShaderValue(shader, locMode, &mode, SHADER_UNIFORM_INT);
    BeginShaderMode(shader);
        DrawRectangleRec(r, WHITE);
    EndShaderMode();
}

static void UpdateDrawFrame(void)
{
    float t = (float)GetTime();
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        // Autopilot: the constant walks round the edge of the Mandelbrot set, the palette drifts
        c = (Vector2){ 0.7885f*cosf(t*0.3f), 0.7885f*sinf(t*0.3f) };
        zoom = 1.0f + 0.25f*sinf(t*0.2f);
        palette = ((int)(t/6.0f))%5;
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) locked = !locked;
        if (!locked && IsCursorOnScreen()) c = PickC(mouse);

        float wheel = GetMouseWheelMove();
        if (wheel != 0.0f)
        {
            Vector2 before = ToPlane(mouse);
            zoom = Clamp(zoom*powf(1.25f, wheel), 0.6f, 20000.0f);
            Vector2 after = ToPlane(mouse);
            center = Vector2Add(center, Vector2Subtract(before, after));
        }
        if (IsMouseButtonDown(MOUSE_BUTTON_RIGHT))
        {
            Vector2 d = GetMouseDelta();
            center.x -= d.x/SCREEN_WIDTH*SPAN_X/zoom;
            center.y -= d.y/SCREEN_WIDTH*SPAN_X/zoom;
        }
        for (int i = 0; i < 5; i++) if (IsKeyPressed(KEY_ONE + i)) palette = i;
        if (IsKeyPressed(KEY_R)) { center = (Vector2){ 0, 0 }; zoom = 1.0f; }
    }

    float phase = t*0.04f;
    SetShaderValue(shader, locC, &c, SHADER_UNIFORM_VEC2);
    SetShaderValue(shader, locCenter, &center, SHADER_UNIFORM_VEC2);
    SetShaderValue(shader, locZoom, &zoom, SHADER_UNIFORM_FLOAT);
    SetShaderValue(shader, locPhase, &phase, SHADER_UNIFORM_FLOAT);
    SetShaderValue(shader, locPalette, &palette, SHADER_UNIFORM_INT);

    BeginDrawing();
        ClearBackground(BLACK);
        Pass(0, (Rectangle){ 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT });

        // The picker: the Mandelbrot set, with a cross where c is
        Rectangle picker = { PICKER_X, PICKER_Y, PICKER_W, PICKER_H };
        Pass(1, picker);
        Vector2 mark = { PICKER_X + ((c.x + 0.6f)/SPAN_X + 0.5f)*PICKER_W, PICKER_Y + (c.y/(SPAN_X*PICKER_H/PICKER_W) + 0.5f)*PICKER_H };
        DrawRectangleLinesEx(picker, 2.0f, (Color){ 255, 255, 255, 170 });
        DrawCircleV(mark, 6.0f, (Color){ 0, 0, 0, 200 });
        DrawCircleLines((int)mark.x, (int)mark.y, 6.0f, WHITE);
        DrawCircleV(mark, 2.0f, locked? ORANGE : WHITE);

        if (!preview)
        {
            DrawRectangle(0, 0, 440, 104, (Color){ 0, 0, 0, 120 });
            DrawText("Move: pick c   Click: lock / unlock", 12, 10, 20, LIGHTGRAY);
            DrawText("Wheel: zoom   Right-drag: pan   R: reset", 12, 34, 20, LIGHTGRAY);
            DrawText(TextFormat("1-5: palette (%s)   Zoom x%.0f", paletteNames[palette], zoom), 12, 58, 20, LIGHTGRAY);
            DrawText(TextFormat("c = %.4f %+.4fi%s", c.x, c.y, locked? "  [locked]" : ""), 12, 82, 20, WHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: julia set");

    shader = LoadShader(NULL, "julia.fs.glsl");     // The default vertex shader is enough: the picture is made from gl_FragCoord
    locRect = GetShaderLocation(shader, "rect");
    locC = GetShaderLocation(shader, "c");
    locCenter = GetShaderLocation(shader, "center");
    locZoom = GetShaderLocation(shader, "zoom");
    locPhase = GetShaderLocation(shader, "phase");
    locMode = GetShaderLocation(shader, "mode");
    locPalette = GetShaderLocation(shader, "palette");
    float resolution[2] = { SCREEN_WIDTH, SCREEN_HEIGHT };
    SetShaderValue(shader, GetShaderLocation(shader, "resolution"), resolution, SHADER_UNIFORM_VEC2);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadShader(shader);
    CloseWindow();
    return 0;
}
