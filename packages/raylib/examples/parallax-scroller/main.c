// Parallax scroller: seamless layer textures scrolled through DrawTextureRec under a day and night cycle
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define LAYER_W 512             // Every layer repeats every 512 pixels
#define LAYERS 6
#define STARS 90

typedef struct Layer { Texture2D texture; float y, height, speed, offset; float shade; } Layer;

static Layer layers[LAYERS];
static Vector2 stars[STARS];
static float timeOfDay = 0.18f;         // 0..1, 0.25 is noon
static float speed = 1.0f;
static bool paused = false;
static bool preview = false;

static Image Blank(int h) { return GenImageColor(LAYER_W, h, BLANK); }

// A silhouette made from whole-number sine waves, so the left and right edges meet
static Texture2D Skyline(int h, int base, float amp, int k1, int k2, float seed, Color top, Color bottom)
{
    Image img = Blank(h);
    for (int x = 0; x < LAYER_W; x++)
    {
        float a = (float)x/LAYER_W*2.0f*PI;
        float e = 0.55f*sinf(a*k1 + seed) + 0.3f*sinf(a*k2 + seed*2.3f) + 0.15f*sinf(a*(k2*2 + 1) + seed*5.0f);
        int topY = Clamp(base - (int)(amp*(0.5f + 0.5f*e)), 0, h - 1);
        ImageDrawRectangleGradientEx(&img, (Rectangle){ (float)x, (float)topY, 1, (float)(h - topY) }, top, bottom, bottom, top);
    }
    Texture2D tex = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureWrap(tex, TEXTURE_WRAP_REPEAT);
    return tex;
}

static Texture2D Clouds(void)
{
    Image img = Blank(120);
    for (int i = 0; i < 9; i++)
    {
        int cx = i*57 + GetRandomValue(0, 20), cy = 30 + GetRandomValue(0, 60);
        for (int puff = 0; puff < 6; puff++)
            for (int wrap = -1; wrap <= 1; wrap++)         // Draw wrapped copies so clouds cross the seam
                ImageDrawCircle(&img, cx + puff*14 + wrap*LAYER_W, cy + (puff%2)*-6, 10 + (puff%3)*4, (Color){ 255, 255, 255, 170 });
    }
    Texture2D tex = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureWrap(tex, TEXTURE_WRAP_REPEAT);
    return tex;
}

static Texture2D Pines(void)
{
    Image img = Blank(110);
    for (int i = 0; i < 22; i++)
    {
        int x = i*24 + GetRandomValue(0, 14), h = 40 + GetRandomValue(0, 50);
        for (int wrap = -1; wrap <= 1; wrap++)
        {
            int ox = x + wrap*LAYER_W;
            ImageDrawRectangle(&img, ox - 2, 100 - 10, 4, 10, (Color){ 40, 30, 25, 255 });
            for (int tier = 0; tier < 3; tier++)
            {
                float ty = 100.0f - 8 - tier*h/3.2f, tw = (h/3.0f)*(1.2f - tier*0.28f);
                ImageDrawTriangle(&img, (Vector2){ ox - tw, ty }, (Vector2){ (float)ox, ty - h/2.6f }, (Vector2){ ox + tw, ty }, (Color){ (unsigned char)(30 + tier*8), (unsigned char)(80 + tier*14), (unsigned char)(55 + tier*6), 255 });
            }
        }
    }
    Texture2D tex = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureWrap(tex, TEXTURE_WRAP_REPEAT);
    return tex;
}

static Texture2D Ground(void)
{
    Image img = GenImageGradientLinear(LAYER_W, 70, 0, (Color){ 80, 150, 70, 255 }, (Color){ 60, 70, 40, 255 });
    ImageFormat(&img, PIXELFORMAT_UNCOMPRESSED_R8G8B8A8);
    for (int i = 0; i < 700; i++)
        ImageDrawPixel(&img, GetRandomValue(0, LAYER_W - 1), GetRandomValue(2, 69), (Color){ (unsigned char)GetRandomValue(40, 130), (unsigned char)GetRandomValue(80, 170), 50, 255 });
    for (int x = 0; x < LAYER_W; x += 6)
        ImageDrawLine(&img, x, 5, x + GetRandomValue(-2, 2), 1, (Color){ 130, 200, 90, 255 });
    ImageDrawRectangle(&img, 0, 0, LAYER_W, 5, (Color){ 120, 190, 80, 255 });
    Texture2D tex = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureWrap(tex, TEXTURE_WRAP_REPEAT);
    return tex;
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), t = (float)GetTime();
    if (preview) speed = 1.0f + 0.3f*sinf(t*0.5f);
    else
    {
        if (IsKeyDown(KEY_RIGHT)) speed += dt*1.5f;
        if (IsKeyDown(KEY_LEFT)) speed -= dt*1.5f;
        speed = Clamp(speed + GetMouseWheelMove()*0.2f, -3.0f, 4.0f);
        if (IsKeyPressed(KEY_SPACE)) paused = !paused;
        if (IsKeyDown(KEY_UP)) timeOfDay += dt*0.1f;
        if (IsKeyDown(KEY_DOWN)) timeOfDay -= dt*0.1f;
    }
    if (!paused) timeOfDay += dt/(preview? 18.0f : 45.0f);
    timeOfDay = fmodf(timeOfDay + 1.0f, 1.0f);

    float s = sinf(timeOfDay*2.0f*PI);                                   // +1 at noon, -1 at midnight
    float day = Clamp((s + 0.1f)/0.45f, 0.0f, 1.0f);
    float dusk = 1.0f - fminf(fabsf(s)/0.3f, 1.0f);
    Color top = ColorLerp(ColorLerp((Color){ 8, 10, 36, 255 }, (Color){ 60, 130, 225, 255 }, day), (Color){ 110, 60, 130, 255 }, dusk*0.8f);
    Color bottom = ColorLerp(ColorLerp((Color){ 22, 26, 64, 255 }, (Color){ 175, 220, 250, 255 }, day), (Color){ 255, 140, 80, 255 }, dusk*0.9f);
    Color light = ColorLerp(ColorLerp((Color){ 70, 80, 150, 255 }, WHITE, day), (Color){ 255, 180, 140, 255 }, dusk*0.6f);

    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, top, bottom);
        for (int i = 0; i < STARS; i++)
            DrawCircleV(stars[i], 1.0f + (i%3)*0.6f, Fade(WHITE, (1.0f - day)*(1.0f - day)*(0.6f + 0.4f*sinf(t*2.0f + i))));
        float angle = timeOfDay*2.0f*PI;
        Vector2 sun = { 400.0f - cosf(angle)*340.0f, 340.0f - sinf(angle)*290.0f };
        Vector2 moon = { 400.0f + cosf(angle)*340.0f, 340.0f + sinf(angle)*290.0f };
        DrawCircleGradient(sun, 90, Fade((Color){ 255, 220, 140, 255 }, 0.6f), Fade((Color){ 255, 200, 120, 255 }, 0.0f));
        DrawCircleV(sun, 26, (Color){ 255, 245, 200, 255 });
        DrawCircleV(moon, 20, (Color){ 225, 228, 240, 255 });
        DrawCircleV((Vector2){ moon.x - 6, moon.y - 4 }, 4, (Color){ 195, 200, 215, 255 });
        DrawCircleV((Vector2){ moon.x + 6, moon.y + 6 }, 3, (Color){ 195, 200, 215, 255 });

        for (int i = 0; i < LAYERS; i++)
        {
            Layer *l = &layers[i];
            if (!paused || preview) l->offset = fmodf(l->offset + speed*l->speed*dt, (float)LAYER_W);
            Color tint = ColorBrightness(light, l->shade);
            // The source rectangle is 800 wide on a 512 wide texture: TEXTURE_WRAP_REPEAT tiles it
            DrawTextureRec(l->texture, (Rectangle){ l->offset, 0, SCREEN_WIDTH, l->height }, (Vector2){ 0, l->y }, tint);
        }

        if (preview) DrawText(TextFormat("%02d:%02d", (int)(timeOfDay*24 + 6)%24, (int)(timeOfDay*24*60)%60), 14, 12, 28, WHITE);
        else
        {
            DrawText("Left/Right or wheel: travel speed    Up/Down: change the hour    Space: freeze the clock", 12, 12, 18, WHITE);
            DrawText(TextFormat("%02d:%02d    speed %.1f", (int)(timeOfDay*24 + 6)%24, (int)(timeOfDay*24*60)%60, speed), 12, 38, 20, WHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: parallax scroller");
    for (int i = 0; i < STARS; i++) stars[i] = (Vector2){ (float)GetRandomValue(0, SCREEN_WIDTH), (float)GetRandomValue(0, 280) };

    layers[0] = (Layer){ Clouds(), 40, 120, 9, 0, 0.0f };
    layers[1] = (Layer){ Skyline(190, 170, 130, 2, 5, 1.0f, (Color){ 100, 110, 160, 255 }, (Color){ 130, 130, 180, 255 }), 190, 190, 18, 100, -0.1f };
    layers[2] = (Layer){ Skyline(140, 120, 90, 3, 7, 2.0f, (Color){ 60, 120, 110, 255 }, (Color){ 40, 90, 80, 255 }), 255, 140, 45, 40, -0.15f };
    layers[3] = (Layer){ Pines(), 295, 110, 110, 0, -0.3f };
    layers[4] = (Layer){ Ground(), 385, 70, 200, 0, -0.1f };
    layers[5] = (Layer){ Skyline(60, 50, 35, 17, 41, 3.0f, (Color){ 30, 80, 40, 255 }, (Color){ 20, 50, 30, 255 }), 405, 60, 360, 0, -0.35f };

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < LAYERS; i++) UnloadTexture(layers[i].texture);
    CloseWindow();
    return 0;
}
