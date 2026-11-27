// Paint: a RenderTexture canvas with a brush, spray can and eraser, and a ghost hand for the card
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define CANVAS_W 704
#define CANVAS_H 434
#define PALETTE_SIZE 12

enum { TOOL_BRUSH, TOOL_SPRAY, TOOL_ERASER, TOOL_COUNT };

static const Rectangle canvasRect = { 88, 8, CANVAS_W, CANVAS_H };
static const Color paper = { 250, 246, 235, 255 };
static const char *toolNames[TOOL_COUNT] = { "Brush", "Spray", "Eraser" };
static Color palette[PALETTE_SIZE];
static RenderTexture2D canvas;
static int tool = TOOL_BRUSH, colorIndex = 0;
static float size = 8.0f;
static Vector2 lastPos;
static bool wasDown = false;
static bool preview = false;

static Rectangle Swatch(int i) { return (Rectangle){ 8.0f + (i%3)*24, 40.0f + (i/3)*24, 22, 22 }; }
static Rectangle ToolButton(int i) { return (Rectangle){ 8, 160.0f + i*30, 72, 26 }; }

// Stamp the current tool at one canvas point (or along the segment from the last one)
static void Stroke(Vector2 from, Vector2 to, bool fresh)
{
    Color color = (tool == TOOL_ERASER)? paper : palette[colorIndex];
    if (tool == TOOL_SPRAY)
    {
        for (int i = 0; i < 22; i++)
        {
            float a = (float)GetRandomValue(0, 6283)/1000.0f, r = size*1.6f*sqrtf((float)GetRandomValue(0, 1000)/1000.0f);
            DrawCircleV((Vector2){ to.x + cosf(a)*r, to.y + sinf(a)*r }, 1.5f, color);
        }
        return;
    }
    float radius = (tool == TOOL_ERASER)? size*1.5f : size/2.0f;
    if (!fresh) DrawLineEx(from, to, radius*2.0f, color);
    DrawCircleV(to, radius, color);
}

static void UpdateDrawFrame(void)
{
    float t = (float)GetTime();
    Vector2 mouse = GetMousePosition();
    bool down = IsMouseButtonDown(MOUSE_BUTTON_LEFT);

    if (preview)
    {
        // Ghost hand: a looping scribble that switches tool and colour as it goes
        int phase = (int)(t/1.5f);
        tool = (phase/3)%TOOL_COUNT;
        if (tool == TOOL_ERASER) tool = TOOL_BRUSH;
        colorIndex = (phase*5)%PALETTE_SIZE;
        size = 14.0f + 6.0f*sinf(t);
        float u = t*1.1f;
        mouse = (Vector2){ canvasRect.x + CANVAS_W*(0.5f + 0.38f*sinf(u*1.3f + sinf(u*0.4f)*2.0f)), canvasRect.y + CANVAS_H*(0.5f + 0.36f*cosf(u*0.9f)) };
        down = true;
        if (fmodf(t, 30.0f) < 0.1f) { BeginTextureMode(canvas); ClearBackground(paper); EndTextureMode(); }
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        {
            for (int i = 0; i < PALETTE_SIZE; i++)
                if (CheckCollisionPointRec(mouse, Swatch(i))) { colorIndex = i; if (tool == TOOL_ERASER) tool = TOOL_BRUSH; }
            for (int i = 0; i < TOOL_COUNT; i++) if (CheckCollisionPointRec(mouse, ToolButton(i))) tool = i;
            if (CheckCollisionPointRec(mouse, (Rectangle){ 8, 252, 72, 26 })) { BeginTextureMode(canvas); ClearBackground(paper); EndTextureMode(); }
        }
        if (IsKeyPressed(KEY_ONE)) tool = TOOL_BRUSH;
        if (IsKeyPressed(KEY_TWO)) tool = TOOL_SPRAY;
        if (IsKeyPressed(KEY_THREE)) tool = TOOL_ERASER;
        if (IsKeyPressed(KEY_C)) { BeginTextureMode(canvas); ClearBackground(paper); EndTextureMode(); }
        size = Clamp(size + GetMouseWheelMove()*2.0f + (IsKeyPressed(KEY_RIGHT_BRACKET) - IsKeyPressed(KEY_LEFT_BRACKET))*2.0f, 2.0f, 60.0f);
    }

    Vector2 pos = Vector2Subtract(mouse, (Vector2){ canvasRect.x, canvasRect.y });
    bool onCanvas = CheckCollisionPointRec(mouse, canvasRect);
    if (down && (onCanvas || (wasDown && preview)))
    {
        BeginTextureMode(canvas);
            Stroke(lastPos, pos, !wasDown);
        EndTextureMode();
    }
    lastPos = pos;
    wasDown = down && (onCanvas || preview);

    BeginDrawing();
        ClearBackground((Color){ 38, 40, 50, 255 });
        // A render texture is stored upside down: a negative source height flips it back
        DrawTextureRec(canvas.texture, (Rectangle){ 0, 0, CANVAS_W, -CANVAS_H }, (Vector2){ canvasRect.x, canvasRect.y }, WHITE);
        DrawRectangleLinesEx(canvasRect, 2, (Color){ 90, 94, 110, 255 });

        DrawText("Colour", 8, 14, 18, LIGHTGRAY);
        for (int i = 0; i < PALETTE_SIZE; i++)
        {
            DrawRectangleRec(Swatch(i), palette[i]);
            if (i == colorIndex) DrawRectangleLinesEx(Swatch(i), 3, WHITE);
        }
        for (int i = 0; i < TOOL_COUNT; i++)
        {
            Rectangle b = ToolButton(i);
            DrawRectangleRec(b, (i == tool)? (Color){ 70, 100, 190, 255 } : (Color){ 60, 64, 80, 255 });
            DrawText(toolNames[i], (int)b.x + 8, (int)b.y + 4, 18, RAYWHITE);
        }
        DrawRectangle(8, 252, 72, 26, (Color){ 110, 50, 50, 255 });
        DrawText("Clear", 16, 256, 18, RAYWHITE);
        DrawCircleV((Vector2){ 44, 322 }, size/2 + 1, (tool == TOOL_ERASER)? paper : palette[colorIndex]);
        DrawText(TextFormat("%d px", (int)size), 22, 360, 18, LIGHTGRAY);
        if (!preview) DrawText("1 2 3: tool\n[ ]: size\nC: clear", 8, 392, 16, GRAY);

        if (onCanvas || preview)
        {
            float ring = (tool == TOOL_SPRAY)? size*1.6f : (tool == TOOL_ERASER)? size*1.5f : size/2.0f;
            DrawCircleLinesV(mouse, ring + 1, (Color){ 20, 20, 20, 200 });
            DrawCircleLinesV(mouse, ring + 2, Fade(WHITE, 0.8f));
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: paint");

    const unsigned int hex[PALETTE_SIZE] = { 0x1d1d28ff, 0xe03c3cff, 0xf28c28ff, 0xf5d33bff, 0x7ac74fff, 0x1f9d55ff,
                                             0x2ec4b6ff, 0x3b82f6ff, 0x5b45c8ff, 0xc44ed0ff, 0x9b6a45ff, 0xf4f1ecff };
    for (int i = 0; i < PALETTE_SIZE; i++) palette[i] = GetColor(hex[i]);
    palette[0] = GetColor(0x20202cff);
    canvas = LoadRenderTexture(CANVAS_W, CANVAS_H);
    BeginTextureMode(canvas);
        ClearBackground(paper);
    EndTextureMode();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadRenderTexture(canvas);
    CloseWindow();
    return 0;
}
