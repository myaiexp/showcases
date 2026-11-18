// Mandelbrot explorer: computed on the CPU into pixels, uploaded to a texture one band per frame
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define W 400                   // The set is computed at 400x225 and drawn at twice the size
#define H 225
#define PALETTES 4

static Color pixels[W*H];
static Texture2D texture;
static double centerX = -0.6, centerY = 0.0, zoom = 1.0;
static int nextRow = H;         // Next row to compute; H means the image is complete
static int palette = 0;
static int maxIter = 120;
static float restTimer = 0.0f;
static bool preview = false;

static Color Palette(float v, int which)
{
    float a = v*0.07f;
    switch (which)
    {
        case 0: return (Color){ (unsigned char)(127 + 127*sinf(a)), (unsigned char)(127 + 127*sinf(a + 2.1f)), (unsigned char)(127 + 127*sinf(a + 4.2f)), 255 };
        case 1: return ColorFromHSV(fmodf(v*4.0f, 360.0f), 0.8f, 1.0f);
        case 2: { float g = 0.5f + 0.5f*sinf(a*1.5f); return (Color){ (unsigned char)(255*g), (unsigned char)(255*g*g), (unsigned char)(80*g), 255 }; }
        default: { float g = 0.5f + 0.5f*sinf(a*1.2f); return (Color){ (unsigned char)(40 + 60*g), (unsigned char)(120 + 135*g), (unsigned char)(255*g), 255 }; }
    }
}

static Color Pixel(int px, int py)
{
    double scale = 3.2/zoom;
    double cr = centerX + (px - W/2.0)/W*scale, ci = centerY + (py - H/2.0)/W*scale;
    double zr = 0, zi = 0;
    int i = 0;
    while (i < maxIter && zr*zr + zi*zi < 256.0) { double t = zr*zr - zi*zi + cr; zi = 2*zr*zi + ci; zr = t; i++; }
    if (i >= maxIter) return BLACK;
    float smooth = (float)i + 1.0f - log2f(logf((float)(zr*zr + zi*zi))*0.5f);   // Fractional escape count removes banding
    return Palette(smooth*4.0f, palette);
}

static void Restart(void)
{
    maxIter = (int)Clamp(100.0f + 45.0f*log2f((float)zoom), 100.0f, 1200.0f);
    nextRow = 0;
}

static void ZoomAt(Vector2 mouse, double factor)
{
    double scale = 3.2/zoom;
    centerX += (mouse.x/2.0 - W/2.0)/W*scale;
    centerY += (mouse.y/2.0 - H/2.0)/W*scale;
    zoom *= factor;
    Restart();
}

static void UpdateDrawFrame(void)
{
    Vector2 mouse = GetMousePosition();
    if (preview)
    {
        // Autopilot: dive toward a spiral near the seahorse valley, then start over
        if (nextRow >= H) restTimer += GetFrameTime();
        if (restTimer > 0.5f)
        {
            restTimer = 0.0f;
            if (zoom > 3e4) { zoom = 1.0; centerX = -0.6; centerY = 0.0; palette = (palette + 1)%PALETTES; Restart(); }
            else
            {
                double scale = 3.2/zoom;
                double tx = (-0.743643887037151 - centerX)/scale*W, ty = (0.131825904205330 - centerY)/scale*W;
                ZoomAt((Vector2){ (float)(tx + W/2.0)*2.0f, (float)(ty + H/2.0)*2.0f }, 2.6);
            }
        }
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) ZoomAt(mouse, 2.5);
        if (IsMouseButtonPressed(MOUSE_BUTTON_RIGHT) && zoom > 1.0) ZoomAt(mouse, 0.4);
        if (IsKeyPressed(KEY_C)) { palette = (palette + 1)%PALETTES; Restart(); }
        if (IsKeyPressed(KEY_R)) { centerX = -0.6; centerY = 0.0; zoom = 1.0; Restart(); }
    }

    // Compute rows until the frame budget is spent, then upload exactly those rows
    if (nextRow < H)
    {
        double start = GetTime();
        int first = nextRow;
        while (nextRow < H && (nextRow == first || GetTime() - start < 0.012))
        {
            for (int x = 0; x < W; x++) pixels[nextRow*W + x] = Pixel(x, nextRow);
            nextRow++;
        }
        UpdateTextureRec(texture, (Rectangle){ 0, (float)first, W, (float)(nextRow - first) }, &pixels[first*W]);
    }

    BeginDrawing();
        ClearBackground(BLACK);
        DrawTexturePro(texture, (Rectangle){ 0, 0, W, H }, (Rectangle){ 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT }, (Vector2){ 0, 0 }, 0, WHITE);
        if (nextRow < H) DrawRectangle(0, nextRow*2, SCREEN_WIDTH, 2, Fade(WHITE, 0.8f));
        if (preview) DrawText(TextFormat("zoom x%.0f", zoom), 14, 12, 28, WHITE);
        else
        {
            if (CheckCollisionPointRec(mouse, (Rectangle){ 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT }))
                DrawRectangleLinesEx((Rectangle){ mouse.x - 160, mouse.y - 90, 320, 180 }, 2, Fade(WHITE, 0.6f));   // What a click will show
            DrawRectangle(0, 0, 800, 58, Fade(BLACK, 0.55f));
            DrawText("Click: zoom in    Right click: zoom out    C: palette    R: reset", 12, 8, 18, LIGHTGRAY);
            DrawText(TextFormat("zoom x%.4g   centre %.9f %+.9fi   %d iterations   %d%%", zoom, centerX, centerY, maxIter, nextRow*100/H), 12, 32, 16, RAYWHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: mandelbrot explorer");
    for (int i = 0; i < W*H; i++) pixels[i] = BLACK;
    Image img = GenImageColor(W, H, BLACK);
    texture = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureFilter(texture, TEXTURE_FILTER_BILINEAR);
    UpdateTexture(texture, pixels);
    Restart();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadTexture(texture);
    CloseWindow();
    return 0;
}
