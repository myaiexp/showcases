// Quad batch: thousands of textured quads submitted by hand with rlSetTexture and RL_QUADS, forming an animated glyph mosaic
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"
#include "atlas.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define PATTERNS 4

static const char *patternNames[PATTERNS] = { "Ripples", "Plasma", "Vortex", "Cursor wave" };
static Texture2D atlas;
static bool preview = false, paused = false;
static int cell = 12, pattern = 0, quads = 0;
static float elapsed = 0;
static Vector2 pointer = { 400, 225 };

// The animated field the mosaic reads: 0..1 per cell, depending on pattern
static float Field(int pattern, float x, float y, float t)
{
    switch (pattern)
    {
        case 0:
        {
            float v = 0;
            for (int i = 0; i < 3; i++)
            {
                Vector2 c = { 400 + 260*sinf(t*0.5f + i*2.1f), 225 + 140*cosf(t*0.7f + i*1.7f) };
                v += sinf(Vector2Distance((Vector2){ x, y }, c)*0.045f - t*3.0f);
            }
            return 0.5f + v/6.0f;
        }
        case 1: return 0.5f + 0.25f*(sinf(x*0.02f + t) + sinf(y*0.03f - t*1.3f) + sinf((x + y)*0.015f + t*0.7f) + sinf(hypotf(x - 400, y - 225)*0.03f - t));
        case 2:
        {
            float a = atan2f(y - 225, x - 400), d = hypotf(x - 400, y - 225);
            return 0.5f + 0.5f*sinf(a*3 + d*0.02f - t*2.0f);
        }
        default: return 0.5f + 0.5f*sinf(Vector2Distance((Vector2){ x, y }, pointer)*0.05f - t*4.0f);
    }
}

static void DrawMosaic(void)
{
    int cols = SCREEN_WIDTH/cell + 1, rows = SCREEN_HEIGHT/cell + 1;
    const float texel = 0.5f/256.0f, tile = 0.25f;
    quads = 0;

    rlSetTexture(atlas.id);
    rlBegin(RL_QUADS);
    for (int j = 0; j < rows; j++)
        for (int i = 0; i < cols; i++)
        {
            float x = (i + 0.5f)*cell, y = (j + 0.5f)*cell;
            float f = Field(pattern, x, y, elapsed);
            static const int shapes[8] = { 8, 0, 1, 7, 2, 3, 9, 4 };    // One glyph per band of the field
            int index = shapes[(int)Clamp(f*8.0f, 0, 7)];
            float half = cell*(0.22f + 0.38f*f), spin = f*PI*0.5f + elapsed*0.2f + elapsed*(pattern == 2? 1.0f : 0.0f);
            Color c = ColorFromHSV(fmodf(190 + f*150 + elapsed*6, 360), 0.55f + 0.3f*f, 0.6f + 0.4f*f);

            float u0 = (index%4)*tile + texel, v0 = (index/4)*tile + texel, u1 = u0 + tile - 2*texel, v1 = v0 + tile - 2*texel;
            float cs = cosf(spin)*half, sn = sinf(spin)*half;
            rlCheckRenderBatchLimit(4);         // Past 8192 quads the batch flushes itself; this keeps the mode and texture
            rlColor4ub(c.r, c.g, c.b, 255);
            rlTexCoord2f(u0, v0); rlVertex2f(x - cs + sn, y - sn - cs);
            rlTexCoord2f(u0, v1); rlVertex2f(x - cs - sn, y - sn + cs);
            rlTexCoord2f(u1, v1); rlVertex2f(x + cs - sn, y + sn + cs);
            rlTexCoord2f(u1, v0); rlVertex2f(x + cs + sn, y + sn - cs);
            quads++;
        }
    rlEnd();
    rlSetTexture(0);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (preview)
    {
        pattern = ((int)(elapsed/6.0f))%PATTERNS;
        pointer = (Vector2){ 400 + 280*sinf(elapsed*0.8f), 225 + 140*sinf(elapsed*1.3f) };
    }
    else
    {
        pointer = GetMousePosition();
        for (int k = 0; k < PATTERNS; k++) if (IsKeyPressed(KEY_ONE + k)) pattern = k;
        if (IsKeyPressed(KEY_SPACE)) paused = !paused;
        if (IsKeyPressed(KEY_UP)) cell = (cell > 5)? cell - 1 : cell;
        if (IsKeyPressed(KEY_DOWN)) cell = (cell < 40)? cell + 1 : cell;
        if (GetMouseWheelMove() != 0) cell = (int)Clamp(cell - GetMouseWheelMove(), 5, 40);
    }
    if (!paused) elapsed += dt;

    BeginDrawing();
        ClearBackground((Color){ 8, 8, 14, 255 });
        DrawMosaic();
        if (preview) DrawText(patternNames[pattern], 18, 12, 40, Fade(WHITE, 0.85f));
        else
        {
            DrawRectangle(0, 0, SCREEN_WIDTH, 34, Fade(BLACK, 0.7f));
            DrawText("1-4: pattern  |  Up/Down or wheel: cell size  |  Space: pause", 12, 8, 18, LIGHTGRAY);
            DrawRectangle(0, SCREEN_HEIGHT - 30, SCREEN_WIDTH, 30, Fade(BLACK, 0.7f));
            DrawText(TextFormat("%s: %d quads (%d vertices) in %d batch%s of up to 8192", patternNames[pattern], quads, quads*4, (quads + 8191)/8192, (quads > 8192)? "es" : ""), 12, SCREEN_HEIGHT - 24, 18, (Color){ 150, 220, 255, 255 });
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: quad batch");
    atlas = MakeAtlas();
    if (preview) cell = 30;
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    UnloadTexture(atlas);
    CloseWindow();
    return 0;
}
