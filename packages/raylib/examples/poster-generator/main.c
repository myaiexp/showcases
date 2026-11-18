// Poster generator: random film posters composed in one Image with the Image* drawing calls
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <stddef.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define PW 300                  // Poster size in pixels
#define PH 400
#define HISTORY 5               // The newest poster plus four older ones
#define PALETTES 6

typedef struct Poster { Texture2D texture; int seed; bool used; } Poster;

static Poster posters[HISTORY];     // posters[0] is the one shown large
static float popIn = 1.0f;
static float autoTimer = 0.0f;
static bool preview = false;

static const unsigned int palettes[PALETTES][5] = {
    { 0x1b1b3aff, 0x693668ff, 0xa74482ff, 0xf84aa7ff, 0xffdd4aff },
    { 0x0b2545ff, 0x13315cff, 0x8da9c4ff, 0xeef4edff, 0xf25c54ff },
    { 0x2d1e2fff, 0xf2542dff, 0xf5b700ff, 0x7ddfc3ff, 0xfff1d0ff },
    { 0x10002bff, 0x3c096cff, 0x7b2cbfff, 0xc77dffff, 0xe0aaffff },
    { 0x1a3d2eff, 0x2f6f4fff, 0xe9c46aff, 0xf4a261ff, 0xe76f51ff },
    { 0x222831ff, 0x393e46ff, 0x00adb5ff, 0xeeeeeeff, 0xff5722ff },
};
static const char *firstWord[] = { "NEON", "LAST", "PAPER", "SILENT", "GOLDEN", "BLUE", "WILD", "HOLLOW" };
static const char *secondWord[] = { "TIDE", "ORBIT", "GARDEN", "SIGNAL", "HARBOR", "FESTIVAL", "ENGINE", "SUMMER" };

static int Rand(int lo, int hi) { return GetRandomValue(lo, hi); }

static void Centered(Image *img, const char *text, int y, int size, Color color)
{
    while (MeasureText(text, size) > PW - 36) size -= 2;
    int x = (PW - MeasureText(text, size))/2;
    ImageDrawText(img, text, x + 3, y + 3, size, Fade(BLACK, 0.45f));      // Drop shadow, then the lettering
    ImageDrawText(img, text, x, y, size, color);
}

// Three layouts share a palette and finish: the sun, blocks, and orbits
static void Compose(Image *img, int seed)
{
    SetRandomSeed((unsigned int)seed);
    Color c[5];
    int pal = Rand(0, PALETTES - 1);
    for (int i = 0; i < 5; i++) c[i] = GetColor(palettes[pal][i]);
    int layout = Rand(0, 2);

    ImageDrawRectangleGradientEx(img, (Rectangle){ 0, 0, PW, PH }, c[0], c[1], c[0], c[1]);
    if (layout == 0)            // Setting sun behind mountains
    {
        int sunY = Rand(130, 190), r = Rand(70, 100);
        ImageDrawCircleGradient(img, (Vector2){ PW/2.0f, (float)sunY }, (float)r*1.8f, Fade(c[3], 0.5f), Fade(c[3], 0.0f));
        ImageDrawCircle(img, PW/2, sunY, r, c[4]);
        for (int i = 0; i < 6; i++) ImageDrawRectangle(img, 0, sunY + 8 + i*(8 + i*2), PW, 2 + i*2, i%2? c[1] : c[0]);
        for (int m = 0; m < 4; m++)
        {
            int cx = Rand(20, PW - 20), h = Rand(60, 140), w = Rand(70, 130);
            ImageDrawTriangle(img, (Vector2){ (float)cx - w, 285 }, (Vector2){ (float)cx, (float)285 - h }, (Vector2){ (float)cx + w, 285 }, ColorLerp(c[2], c[0], 0.2f + 0.2f*m));
        }
        ImageDrawRectangle(img, 0, 283, PW, 117, ColorBrightness(c[0], -0.3f));
    }
    else if (layout == 1)       // Grid of blocks
    {
        Image check = GenImageChecked(8, 10, 1, 1, Fade(WHITE, 0.0f), Fade(WHITE, 0.14f));
        ImageResizeNN(&check, PW, PH);              // Hard-edged enlargement keeps the squares crisp
        for (int gy = 0; gy < 3; gy++) for (int gx = 0; gx < 3; gx++)
        {
            Rectangle cell = { 24.0f + gx*88, 26.0f + gy*88, 80, 80 };
            Color col = c[Rand(1, 4)];
            switch (Rand(0, 3))
            {
                case 0: ImageDrawRectangleRec(img, cell, col); break;
                case 1: ImageDrawCircle(img, (int)(cell.x + 40), (int)(cell.y + 40), 38, col); break;
                case 2: ImageDrawTriangle(img, (Vector2){ cell.x, cell.y + 80 }, (Vector2){ cell.x + 40, cell.y }, (Vector2){ cell.x + 80, cell.y + 80 }, col); break;
                default: ImageDrawRectangleLinesEx(img, cell, 6, col); break;
            }
        }
        ImageDrawImage(img, check, 0, 0, WHITE);
        UnloadImage(check);
    }
    else                        // Orbits around a planet
    {
        Vector2 mid = { (float)Rand(110, 190), (float)Rand(120, 190) };
        ImageDrawCircleGradient(img, mid, 150, Fade(c[3], 0.45f), Fade(c[3], 0.0f));
        for (int i = 0; i < 5; i++)
        {
            ImageDrawCircleLines(img, (int)mid.x, (int)mid.y, 40 + i*26, Fade(c[4], 0.7f));
            float a = (float)Rand(0, 628)/100.0f;
            ImageDrawCircle(img, (int)(mid.x + cosf(a)*(40 + i*26)), (int)(mid.y + sinf(a)*(40 + i*26)), Rand(4, 9), c[2 + i%3]);
        }
        ImageDrawCircle(img, (int)mid.x, (int)mid.y, 30, c[4]);
        ImageDrawCircle(img, (int)mid.x - 8, (int)mid.y - 8, 12, c[3]);
        for (int i = 0; i < 30; i++) ImageDrawPixel(img, Rand(0, PW - 1), Rand(0, 290), Fade(WHITE, 0.8f));
    }

    // Paper grain: a small Perlin image enlarged with bicubic ImageResize, then laid over everything
    Image grain = GenImagePerlinNoise(30, 40, Rand(0, 999), Rand(0, 999), 4.0f);
    ImageFormat(&grain, PIXELFORMAT_UNCOMPRESSED_R8G8B8A8);
    ImageResize(&grain, PW, PH);
    ImageColorTint(&grain, (Color){ 255, 255, 255, 50 });
    ImageDrawImage(img, grain, 0, 0, WHITE);
    UnloadImage(grain);

    ImageDrawRectangleLinesEx(img, (Rectangle){ 10, 10, PW - 20, PH - 20 }, 3, Fade(c[4], 0.9f));
    ImageDrawRectangle(img, 0, 300, PW, 100, Fade(BLACK, 0.35f));
    Centered(img, firstWord[Rand(0, 7)], 306, 46, c[4]);
    Centered(img, secondWord[Rand(0, 7)], 346, 34, RAYWHITE);
    Centered(img, TextFormat("A FILM  -  SEED %d", seed), 382, 10, Fade(RAYWHITE, 0.8f));
}

static void NewPoster(int seed)
{
    if (posters[HISTORY - 1].used) UnloadTexture(posters[HISTORY - 1].texture);
    for (int i = HISTORY - 1; i > 0; i--) posters[i] = posters[i - 1];
    Image img = GenImageColor(PW, PH, BLACK);
    Compose(&img, seed);
    posters[0] = (Poster){ LoadTextureFromImage(img), seed, true };
    SetTextureFilter(posters[0].texture, TEXTURE_FILTER_BILINEAR);
    UnloadImage(img);
    popIn = 0.0f;
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    popIn = fminf(popIn + dt*3.0f, 1.0f);
    if (preview) { autoTimer += dt; if (autoTimer > 2.6f) { autoTimer = 0.0f; NewPoster(GetRandomValue(1000, 9999)); } }
    else
    {
        if (IsKeyPressed(KEY_SPACE) || IsKeyPressed(KEY_ENTER) || IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) NewPoster(GetRandomValue(1000, 9999));
        if (IsKeyPressed(KEY_RIGHT)) NewPoster(posters[0].seed + 1);
        if (IsKeyPressed(KEY_LEFT)) NewPoster(posters[0].seed - 1);
    }

    float ease = 1.0f - powf(1.0f - popIn, 3.0f);
    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 30, 30, 38, 255 }, (Color){ 18, 18, 24, 255 });
        float w = PW*(0.7f + 0.3f*ease), h = PH*(0.7f + 0.3f*ease);
        Rectangle big = { 40.0f + (PW - w)/2, 25.0f + (PH - h)/2, w, h };
        DrawRectangleRec((Rectangle){ big.x + 8, big.y + 8, big.width, big.height }, Fade(BLACK, 0.5f));
        DrawTexturePro(posters[0].texture, (Rectangle){ 0, 0, PW, PH }, big, (Vector2){ 0, 0 }, 0, Fade(WHITE, 0.3f + 0.7f*ease));

        for (int i = 1; i < HISTORY; i++)
        {
            if (!posters[i].used) continue;
            Rectangle r = { 410.0f + ((i - 1)%2)*180, 25.0f + ((i - 1)/2)*210, 150, 200 };
            DrawRectangleRec((Rectangle){ r.x + 4, r.y + 4, r.width, r.height }, Fade(BLACK, 0.4f));
            DrawTexturePro(posters[i].texture, (Rectangle){ 0, 0, PW, PH }, r, (Vector2){ 0, 0 }, 0, (Color){ 220, 220, 220, 255 });
        }
        if (!preview)
        {
            DrawText("Space / click: new poster    Left/Right: previous or next seed", 410, 410, 16, LIGHTGRAY);
            DrawText(TextFormat("seed %d", posters[0].seed), 410, 430, 16, GRAY);
        }
        else DrawText("Made with Image*", 410, 410, 28, LIGHTGRAY);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: poster generator");
    NewPoster(2024);
    NewPoster(1717);
    NewPoster(preview? 4242 : GetRandomValue(1000, 9999));

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < HISTORY; i++) if (posters[i].used) UnloadTexture(posters[i].texture);
    CloseWindow();
    return 0;
}
