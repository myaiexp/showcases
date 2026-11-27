// Sprite storm: thousands of sprites from a code-drawn atlas spiral through a vortex
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_SPRITES 20000
#define CELL 16                 // Each sprite in the atlas is 16x16
#define KINDS 4

typedef struct Sprite {
    float radius, angle;
    float speed;                // Angular speed factor
    float scale;
    unsigned char kind;
    unsigned char hue;
} Sprite;

static Sprite sprites[MAX_SPRITES];
static int spriteCount = 0;
static Texture2D atlas;
static Vector2 center = { SCREEN_WIDTH/2.0f, SCREEN_HEIGHT/2.0f };
static bool preview = false;

// Four white shapes side by side, so a tint can colour them
static Image PaintAtlas(void)
{
    Image img = GenImageColor(CELL*KINDS, CELL, BLANK);
    Color white = WHITE, shade = (Color){ 190, 190, 200, 255 };
    // 0: ball with a highlight
    ImageDrawCircle(&img, 8, 8, 7, shade);
    ImageDrawCircle(&img, 6, 6, 4, white);
    // 1: diamond
    ImageDrawTriangle(&img, (Vector2){ 24, 1 }, (Vector2){ 17, 8 }, (Vector2){ 31, 8 }, white);
    ImageDrawTriangle(&img, (Vector2){ 17, 8 }, (Vector2){ 31, 8 }, (Vector2){ 24, 15 }, shade);
    // 2: arrow head
    ImageDrawTriangle(&img, (Vector2){ 33, 8 }, (Vector2){ 46, 2 }, (Vector2){ 46, 14 }, white);
    ImageDrawTriangle(&img, (Vector2){ 36, 8 }, (Vector2){ 46, 5 }, (Vector2){ 46, 11 }, shade);
    // 3: ring
    ImageDrawCircle(&img, 56, 8, 7, white);
    ImageDrawCircle(&img, 56, 8, 3, BLANK);
    return img;
}

static void Spawn(Sprite *s, bool anywhere)
{
    s->radius = anywhere? 20.0f + (float)GetRandomValue(0, 380) : 380.0f + (float)GetRandomValue(0, 80);
    s->angle = (float)GetRandomValue(0, 6283)/1000.0f;
    s->speed = 0.7f + (float)GetRandomValue(0, 60)/100.0f;
    s->scale = 0.6f + (float)GetRandomValue(0, 90)/100.0f;
    s->kind = (unsigned char)GetRandomValue(0, KINDS - 1);
    s->hue = (unsigned char)GetRandomValue(0, 255);
}

static void AddSprites(int n)
{
    for (int i = 0; i < n && spriteCount < MAX_SPRITES; i++) Spawn(&sprites[spriteCount++], true);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();
    Vector2 target = preview? (Vector2){ 400 + 170*sinf(t*0.6f), 225 + 80*sinf(t*0.9f) } : GetMousePosition();
    if (!preview && !IsCursorOnScreen()) target = (Vector2){ 400, 225 };
    center = Vector2Lerp(center, target, fminf(dt*3.0f, 1.0f));
    if (!preview && IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) AddSprites(1000);
    if (!preview && IsMouseButtonPressed(MOUSE_BUTTON_RIGHT)) spriteCount = (spriteCount > 1000)? spriteCount - 1000 : 200;

    for (int i = 0; i < spriteCount; i++)
    {
        Sprite *s = &sprites[i];
        s->angle += s->speed*(60.0f/(s->radius + 30.0f) + 0.15f)*dt*4.0f;   // Inner sprites orbit faster
        s->radius -= (12.0f + s->radius*0.12f)*dt;                           // Spiral inward
        if (s->radius < 6.0f) Spawn(s, false);
    }

    BeginDrawing();
        ClearBackground((Color){ 10, 8, 20, 255 });
        for (int i = 0; i < spriteCount; i++)
        {
            Sprite *s = &sprites[i];
            Vector2 pos = { center.x + cosf(s->angle)*s->radius, center.y + sinf(s->angle)*s->radius*0.75f };
            if (pos.x < -20 || pos.x > SCREEN_WIDTH + 20 || pos.y < -20 || pos.y > SCREEN_HEIGHT + 20) continue;
            float size = CELL*s->scale*(0.5f + s->radius/500.0f);
            Color tint = ColorFromHSV(s->hue*1.4f + s->radius*0.2f, 0.7f, 1.0f);
            DrawTexturePro(atlas, (Rectangle){ (float)s->kind*CELL, 0, CELL, CELL }, (Rectangle){ pos.x, pos.y, size, size },
                           (Vector2){ size/2, size/2 }, s->angle*RAD2DEG + 90.0f, tint);
        }
        DrawCircleGradient(center, 22, Fade(WHITE, 0.9f), Fade(WHITE, 0.0f));
        if (preview) DrawText(TextFormat("%d sprites", spriteCount), 14, 12, 28, RAYWHITE);
        else
        {
            DrawText("Move the mouse to steer the vortex. Left click: +1000 sprites. Right click: -1000", 12, 12, 18, LIGHTGRAY);
            DrawText(TextFormat("%d sprites   %d FPS", spriteCount, GetFPS()), 12, SCREEN_HEIGHT - 34, 24, RAYWHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: sprite storm");
    Image img = PaintAtlas();
    atlas = LoadTextureFromImage(img);
    UnloadImage(img);
    AddSprites(preview? 1500 : 3000);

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
