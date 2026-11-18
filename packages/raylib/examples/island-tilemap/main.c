// Island tilemap: Perlin noise turned into terrain, drawn from a code-made tile atlas with a minimap
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAP 128                 // Map size in tiles
#define TILE 16                 // Tile size in the atlas
#define ZOOM 2.0f
#define VARIANTS 4

enum { WATER, SAND, GRASS, FOREST, ROCK, KINDS };

static unsigned char kind[MAP*MAP], variant[MAP*MAP];
static Texture2D atlas, minimap;
static Camera2D camera = { 0 };
static bool preview = false;

static Color Jitter(Color c, int amount)
{
    int j = GetRandomValue(-amount, amount);
    return (Color){ (unsigned char)Clamp(c.r + j, 0, 255), (unsigned char)Clamp(c.g + j, 0, 255), (unsigned char)Clamp(c.b + j, 0, 255), 255 };
}

// Paint one 16x16 tile of a kind; variant 3 of water is shore foam, 2 is deep water
static void PaintTile(Image *img, int k, int v)
{
    int ox = k*TILE, oy = v*TILE;
    Color base[KINDS] = { { 60, 130, 200, 255 }, { 226, 207, 150, 255 }, { 96, 170, 72, 255 }, { 54, 120, 56, 255 }, { 128, 126, 132, 255 } };
    Color c = base[k];
    if (k == WATER && v == 2) c = (Color){ 30, 80, 160, 255 };
    for (int y = 0; y < TILE; y++) for (int x = 0; x < TILE; x++) ImageDrawPixel(img, ox + x, oy + y, Jitter(c, (k == ROCK)? 14 : 8));
    switch (k)
    {
        case WATER:
            for (int i = 0; i < 2 + v%2; i++)       // Little wave strokes
            {
                int x = GetRandomValue(1, 9), y = GetRandomValue(2, 13);
                ImageDrawLine(img, ox + x, oy + y, ox + x + 4, oy + y, (Color){ 150, 200, 240, 255 });
            }
            if (v == 3) { ImageDrawRectangleLines(img, ox, oy, TILE, TILE, (Color){ 220, 240, 255, 255 }); ImageDrawRectangleLines(img, ox + 1, oy + 1, TILE - 2, TILE - 2, (Color){ 120, 180, 230, 255 }); }
            break;
        case SAND:
            for (int i = 0; i < 6; i++) ImageDrawPixel(img, ox + GetRandomValue(0, 15), oy + GetRandomValue(0, 15), (Color){ 190, 165, 110, 255 });
            break;
        case GRASS:
            for (int i = 0; i < 5; i++)             // Tufts
            {
                int x = GetRandomValue(1, 14), y = GetRandomValue(3, 14);
                ImageDrawLine(img, ox + x, oy + y, ox + x, oy + y - 2, (Color){ 60, 135, 50, 255 });
            }
            if (v == 3) { ImageDrawPixel(img, ox + 8, oy + 8, WHITE); ImageDrawPixel(img, ox + 4, oy + 11, (Color){ 250, 220, 90, 255 }); }
            break;
        case FOREST:
            ImageDrawCircle(img, ox + 5 + v%2*5, oy + 6 + v/2*3, 5, (Color){ 30, 90, 45, 255 });
            ImageDrawCircle(img, ox + 11 - v%2*3, oy + 10, 4, (Color){ 40, 105, 55, 255 });
            ImageDrawCircle(img, ox + 4 + v%2*5, oy + 5 + v/2*3, 2, (Color){ 80, 160, 80, 255 });
            break;
        case ROCK:
            ImageDrawTriangle(img, (Vector2){ (float)ox + 2, (float)oy + 14 }, (Vector2){ (float)ox + 8 - v, (float)oy + 3 }, (Vector2){ (float)ox + 14, (float)oy + 14 }, (Color){ 100, 98, 106, 255 });
            ImageDrawTriangle(img, (Vector2){ (float)ox + 8 - v, (float)oy + 3 }, (Vector2){ (float)ox + 14, (float)oy + 14 }, (Vector2){ (float)ox + 9, (float)oy + 14 }, (Color){ 170, 168, 176, 255 });
            break;
    }
}

static void Generate(int seed)
{
    Image height = GenImagePerlinNoise(MAP, MAP, seed, seed/2, 5.0f);
    Image wet = GenImagePerlinNoise(MAP, MAP, seed + 400, seed + 150, 7.0f);
    Color *h = LoadImageColors(height), *m = LoadImageColors(wet);
    Image mini = GenImageColor(MAP, MAP, BLACK);

    for (int y = 0; y < MAP; y++) for (int x = 0; x < MAP; x++)
    {
        float d = Vector2Distance((Vector2){ (float)x, (float)y }, (Vector2){ MAP/2.0f, MAP/2.0f })/(MAP/2.0f);
        float e = h[y*MAP + x].r/255.0f*1.15f + 0.30f - d*d*1.05f, moist = m[y*MAP + x].r/255.0f;
        int k = (e < 0.46f)? WATER : (e < 0.52f)? SAND : (e > 0.88f)? ROCK : (moist > 0.52f)? FOREST : GRASS;
        kind[y*MAP + x] = (unsigned char)k;
        variant[y*MAP + x] = (unsigned char)(((x*73856093) ^ (y*19349663))%3);
        if (k == WATER && e < 0.34f) variant[y*MAP + x] = 2;
    }
    for (int y = 0; y < MAP; y++) for (int x = 0; x < MAP; x++)       // Foam where water touches land
    {
        if (kind[y*MAP + x] != WATER) continue;
        bool shore = (x > 0 && kind[y*MAP + x - 1] != WATER) || (x < MAP - 1 && kind[y*MAP + x + 1] != WATER) ||
                     (y > 0 && kind[(y - 1)*MAP + x] != WATER) || (y < MAP - 1 && kind[(y + 1)*MAP + x] != WATER);
        if (shore) variant[y*MAP + x] = 3;
    }
    const Color pal[KINDS] = { { 50, 110, 190, 255 }, { 226, 207, 150, 255 }, { 96, 170, 72, 255 }, { 40, 100, 50, 255 }, { 140, 138, 146, 255 } };
    for (int i = 0; i < MAP*MAP; i++) ImageDrawPixel(&mini, i%MAP, i/MAP, (kind[i] == WATER && variant[i] == 2)? (Color){ 30, 80, 160, 255 } : pal[kind[i]]);
    if (minimap.id != 0) UnloadTexture(minimap);
    minimap = LoadTextureFromImage(mini);
    UnloadImageColors(h); UnloadImageColors(m);
    UnloadImage(height); UnloadImage(wet); UnloadImage(mini);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), t = (float)GetTime();
    float world = MAP*TILE;
    Vector2 move = { 0, 0 };
    Rectangle mapBox = { SCREEN_WIDTH - 144, 8, 136, 136 };

    if (preview)
    {
        camera.target = (Vector2){ world/2 + cosf(t*0.35f)*world*0.22f, world/2 + sinf(t*0.5f)*world*0.18f };
    }
    else
    {
        move.x = (float)(IsKeyDown(KEY_RIGHT) || IsKeyDown(KEY_D)) - (float)(IsKeyDown(KEY_LEFT) || IsKeyDown(KEY_A));
        move.y = (float)(IsKeyDown(KEY_DOWN) || IsKeyDown(KEY_S)) - (float)(IsKeyDown(KEY_UP) || IsKeyDown(KEY_W));
        camera.target = Vector2Add(camera.target, Vector2Scale(Vector2Normalize(move), 360.0f*dt/ZOOM));
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT))
        {
            Vector2 mouse = GetMousePosition();
            if (CheckCollisionPointRec(mouse, mapBox))
                camera.target = (Vector2){ (mouse.x - mapBox.x - 4)/128.0f*world, (mouse.y - mapBox.y - 4)/128.0f*world };
            else camera.target = Vector2Subtract(camera.target, Vector2Scale(GetMouseDelta(), 1.0f/ZOOM));
        }
        if (IsKeyPressed(KEY_R)) Generate(GetRandomValue(0, 4000));
    }
    float hw = SCREEN_WIDTH/2.0f/ZOOM, hh = SCREEN_HEIGHT/2.0f/ZOOM;
    camera.target = Vector2Clamp(camera.target, (Vector2){ hw, hh }, (Vector2){ world - hw, world - hh });

    int x0 = (int)((camera.target.x - hw)/TILE), y0 = (int)((camera.target.y - hh)/TILE);
    BeginDrawing();
        ClearBackground(BLACK);
        BeginMode2D(camera);
            for (int y = Clamp(y0, 0, MAP - 1); y <= y0 + (int)(SCREEN_HEIGHT/ZOOM/TILE) + 1 && y < MAP; y++)
                for (int x = Clamp(x0, 0, MAP - 1); x <= x0 + (int)(SCREEN_WIDTH/ZOOM/TILE) + 1 && x < MAP; x++)
                {
                    int i = y*MAP + x;
                    DrawTextureRec(atlas, (Rectangle){ (float)kind[i]*TILE, (float)variant[i]*TILE, TILE, TILE }, (Vector2){ (float)x*TILE, (float)y*TILE }, WHITE);
                }
        EndMode2D();

        DrawRectangle((int)mapBox.x - 2, (int)mapBox.y - 2, 140, 140, Fade(BLACK, 0.7f));
        DrawTexturePro(minimap, (Rectangle){ 0, 0, MAP, MAP }, (Rectangle){ mapBox.x + 4, mapBox.y + 4, 128, 128 }, (Vector2){ 0, 0 }, 0, WHITE);
        DrawRectangleLinesEx((Rectangle){ mapBox.x + 4 + (camera.target.x - hw)/world*128, mapBox.y + 4 + (camera.target.y - hh)/world*128, hw*2/world*128, hh*2/world*128 }, 2, WHITE);
        if (!preview)
        {
            DrawText("WASD / arrows or drag: scroll    Click the minimap: jump    R: new island", 12, SCREEN_HEIGHT - 28, 18, WHITE);
            DrawText(TextFormat("tile %d, %d", (int)(camera.target.x/TILE), (int)(camera.target.y/TILE)), 12, 12, 20, WHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: island tilemap");

    Image img = GenImageColor(KINDS*TILE, VARIANTS*TILE, BLACK);
    for (int k = 0; k < KINDS; k++) for (int v = 0; v < VARIANTS; v++) PaintTile(&img, k, v);
    atlas = LoadTextureFromImage(img);
    SetTextureFilter(atlas, TEXTURE_FILTER_POINT);
    UnloadImage(img);
    Generate(preview? 120 : GetRandomValue(0, 4000));
    camera.zoom = ZOOM;
    camera.offset = (Vector2){ SCREEN_WIDTH/2.0f, SCREEN_HEIGHT/2.0f };
    camera.target = (Vector2){ MAP*TILE/2.0f, MAP*TILE/2.0f };

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadTexture(atlas);
    UnloadTexture(minimap);
    CloseWindow();
    return 0;
}
