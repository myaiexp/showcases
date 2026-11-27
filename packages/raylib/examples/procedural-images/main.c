// Procedural images: eight GenImage* generators as textures, two of them animated
#include "raylib.h"
#include <stdio.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define TILE 150
#define TILES 8

typedef struct Tile {
    const char *name;
    Texture2D texture;
    Color tint;
    float animSpeed;    // Perlin tiles: how fast the offset moves, 0 for static tiles
    int perlinScale;
    float dirX, dirY;
} Tile;

static Tile tiles[TILES];
static bool preview = false;
static int zoomed = -1;         // Index of the enlarged tile, -1 for none
static float previewTimer = 0.0f;

static Rectangle TileRect(int i)
{
    return (Rectangle){ 24.0f + (i%4)*(TILE + 46), 56.0f + (i/4)*(TILE + 36), TILE, TILE };
}

static void AddTile(int i, const char *name, Image image, Color tint)
{
    tiles[i].name = name;
    tiles[i].tint = tint;
    tiles[i].texture = LoadTextureFromImage(image);
    SetTextureFilter(tiles[i].texture, TEXTURE_FILTER_BILINEAR);
    UnloadImage(image);
}

// Regenerate a Perlin tile with an offset that drifts over time, then upload it
static void StepPerlin(Tile *tile, float t)
{
    Image image = GenImagePerlinNoise(TILE, TILE, (int)(t*tile->animSpeed*tile->dirX), (int)(t*tile->animSpeed*tile->dirY), (float)tile->perlinScale/4.0f);
    UpdateTexture(tile->texture, image.data);
    UnloadImage(image);
}

static void UpdateDrawFrame(void)
{
    float t = (float)GetTime();
    for (int i = 0; i < TILES; i++) if (tiles[i].animSpeed > 0.0f) StepPerlin(&tiles[i], t);

    if (preview)
    {
        // Autopilot: enlarge a different tile every few seconds
        previewTimer += GetFrameTime();
        if (previewTimer > 3.0f) { previewTimer = 0.0f; zoomed = (zoomed < 0)? ((int)(t/6.0f)*3 + 1)%TILES : -1; }
    }
    else if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
    {
        int hit = -1;
        for (int i = 0; i < TILES; i++) if (CheckCollisionPointRec(GetMousePosition(), TileRect(i))) hit = i;
        zoomed = (zoomed >= 0)? -1 : hit;
    }

    BeginDrawing();
        ClearBackground((Color){ 20, 22, 30, 255 });
        DrawText("GenImage*", 24, 14, 28, RAYWHITE);
        for (int i = 0; i < TILES; i++)
        {
            Rectangle r = TileRect(i);
            DrawTexture(tiles[i].texture, (int)r.x, (int)r.y, tiles[i].tint);
            DrawRectangleLinesEx(r, 2, (Color){ 70, 76, 96, 255 });
            DrawText(tiles[i].name, (int)r.x, (int)(r.y + TILE + 6), 20, LIGHTGRAY);
        }
        if (!preview) DrawText("Click a tile to enlarge it", 400, 20, 20, LIGHTGRAY);

        if (zoomed >= 0)
        {
            DrawRectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, Fade(BLACK, 0.8f));
            Rectangle dst = { 225, 20, 350, 350 };
            DrawTexturePro(tiles[zoomed].texture, (Rectangle){ 0, 0, TILE, TILE }, dst, (Vector2){ 0, 0 }, 0.0f, tiles[zoomed].tint);
            DrawRectangleLinesEx(dst, 3, RAYWHITE);
            DrawText(tiles[zoomed].name, 225, 384, 28, RAYWHITE);
            if (!preview) DrawText("Click anywhere to close", 225, 420, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: procedural images");

    AddTile(0, "PerlinNoise", GenImagePerlinNoise(TILE, TILE, 0, 0, 2.0f), WHITE);
    AddTile(1, "Cellular", GenImageCellular(TILE, TILE, 32), WHITE);
    AddTile(2, "WhiteNoise", GenImageWhiteNoise(TILE, TILE, 0.5f), WHITE);
    AddTile(3, "Checked", GenImageChecked(TILE, TILE, 22, 22, (Color){ 240, 120, 60, 255 }, (Color){ 40, 50, 90, 255 }), WHITE);
    AddTile(4, "GradientLinear", GenImageGradientLinear(TILE, TILE, 30, (Color){ 255, 90, 120, 255 }, (Color){ 70, 60, 200, 255 }), WHITE);
    AddTile(5, "GradientRadial", GenImageGradientRadial(TILE, TILE, 0.2f, (Color){ 255, 240, 160, 255 }, (Color){ 120, 20, 90, 255 }), WHITE);
    AddTile(6, "GradientSquare", GenImageGradientSquare(TILE, TILE, 0.3f, (Color){ 120, 255, 200, 255 }, (Color){ 10, 60, 90, 255 }), WHITE);
    AddTile(7, "Perlin clouds", GenImagePerlinNoise(TILE, TILE, 0, 0, 1.0f), (Color){ 120, 190, 255, 255 });
    tiles[0].animSpeed = 30.0f; tiles[0].perlinScale = 8; tiles[0].dirX = 1.0f; tiles[0].dirY = 0.4f;
    tiles[7].animSpeed = 20.0f; tiles[7].perlinScale = 4; tiles[7].dirX = -0.5f; tiles[7].dirY = 1.0f;

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < TILES; i++) UnloadTexture(tiles[i].texture);
    CloseWindow();
    return 0;
}
