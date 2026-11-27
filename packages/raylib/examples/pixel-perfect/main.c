// Pixel-perfect retro: a tiny pebble-throwing game drawn into a 200x112 RenderTexture and scaled with point filtering
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <stdio.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define VW 200
#define VH 112
#define MAX_SLIMES 16
#define MAX_PEBBLES 12
#define MAX_SPARKS 64

typedef struct { Vector2 p; float phase; bool alive; } Slime;
typedef struct { Vector2 p, v; float life; } Bit;           // Pebbles and sparks

static bool preview = false;            // Gallery card: the player plays itself, and cannot lose
static RenderTexture2D target, ground;
static int look = 0;                    // 0: 4x point, 1: 3.5x point (uneven pixels), 2: 4x bilinear (blurry)
static Slime slimes[MAX_SLIMES];
static Bit pebbles[MAX_PEBBLES], sparks[MAX_SPARKS];
static Vector2 player = { 100, 70 }, aim = { 150, 50 };
static float facing = 1.0f, cooldown = 0.0f, invuln = 0.0f, spawnTimer = 3.0f, walk = 0.0f, clockT = 0.0f;
static int hearts = 3, score = 0, best = 0;
static const Vector2 pond = { 150.0f, 36.0f };
static const Color grassA = { 88, 142, 70, 255 }, grassB = { 78, 128, 62, 255 }, ink = { 24, 20, 38, 255 };

static void PaintGround(void)
{
    BeginTextureMode(ground);
        ClearBackground(grassA);
        SetRandomSeed(21);
        for (int i = 0; i < 260; i++) DrawRectangle(GetRandomValue(0, VW - 1), GetRandomValue(0, VH - 1), GetRandomValue(1, 3), 1, grassB);
        for (int i = 0; i < 26; i++)
        {
            int x = GetRandomValue(8, VW - 9), y = GetRandomValue(8, VH - 9);
            DrawPixel(x, y, (i%2)? (Color){ 244, 232, 120, 255 } : (Color){ 236, 130, 160, 255 });
            DrawPixel(x, y + 1, (Color){ 52, 100, 52, 255 });
        }
        DrawCircleV(pond, 17, (Color){ 214, 196, 140, 255 });
        DrawCircleV(pond, 14, (Color){ 64, 118, 176, 255 });
        for (int i = 0; i < 6; i++) DrawRectangle((int)pond.x - 9 + i*3, (int)pond.y - 5 + (i%3)*4, 4, 1, (Color){ 110, 168, 214, 255 });
        for (int x = 0; x < VW; x += 8)                      // A border of bushes
            for (int y = 0; y < VH; y += 8)
                if (x < 8 || y < 8 || x >= VW - 8 || y >= VH - 8)
                {
                    DrawRectangle(x, y + 1, 8, 7, (Color){ 40, 92, 62, 255 });
                    DrawRectangle(x + 1, y, 6, 3, (Color){ 52, 112, 72, 255 });
                    DrawPixel(x + 2 + (x*7 + y)%4, y + 3, (Color){ 76, 150, 92, 255 });
                }
    EndTextureMode();
}

static void Burst(Vector2 at, int n)
{
    for (int i = 0; i < MAX_SPARKS && n > 0; i++)
        if (sparks[i].life <= 0.0f) { float a = (float)GetRandomValue(0, 628)/100.0f; sparks[i] = (Bit){ at, { cosf(a)*(float)GetRandomValue(20, 60), sinf(a)*(float)GetRandomValue(20, 60) }, 0.4f }; n--; }
}

static void Fire(Vector2 to)
{
    if (cooldown > 0.0f) return;
    for (int i = 0; i < MAX_PEBBLES; i++)
        if (pebbles[i].life <= 0.0f) { pebbles[i] = (Bit){ player, Vector2Scale(Vector2Normalize(Vector2Subtract(to, player)), 150.0f), 1.0f }; cooldown = 0.22f; return; }
}

static void Restart(void)
{
    for (int i = 0; i < MAX_SLIMES; i++) slimes[i].alive = false;
    hearts = 3; score = 0; player = (Vector2){ 100, 70 }; invuln = 1.0f; spawnTimer = 3.0f;
}

static void Update(float dt, Vector2 mouseV)
{
    clockT += dt; cooldown -= dt; invuln -= dt;
    Vector2 dir = { 0 };
    Slime *nearest = NULL; float nd = 1e9f;
    for (int i = 0; i < MAX_SLIMES; i++) if (slimes[i].alive) { float d = Vector2Distance(slimes[i].p, player); if (d < nd) { nd = d; nearest = &slimes[i]; } }

    if (preview)
    {
        Vector2 orbit = { 100.0f + 60.0f*cosf(clockT*0.5f), 62.0f + 30.0f*sinf(clockT*0.7f) };
        dir = Vector2Subtract(orbit, player);
        if (nearest && nd < 34.0f) dir = Vector2Add(dir, Vector2Scale(Vector2Subtract(player, nearest->p), 3.0f));
        aim = nearest? Vector2Lerp(aim, nearest->p, 0.3f) : Vector2Add(player, (Vector2){ 20, 0 });
        if (nearest && nd < 90.0f) Fire(aim);
        hearts = 3;
    }
    else
    {
        dir = (Vector2){ (float)(IsKeyDown(KEY_D) || IsKeyDown(KEY_RIGHT)) - (IsKeyDown(KEY_A) || IsKeyDown(KEY_LEFT)), (float)(IsKeyDown(KEY_S) || IsKeyDown(KEY_DOWN)) - (IsKeyDown(KEY_W) || IsKeyDown(KEY_UP)) };
        aim = mouseV;
        if (hearts > 0 && IsMouseButtonDown(MOUSE_BUTTON_LEFT)) Fire(aim);
        if (hearts <= 0) { dir = (Vector2){ 0 }; if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || IsKeyPressed(KEY_R)) Restart(); }
    }
    if (Vector2Length(dir) > 0.1f) { dir = Vector2Normalize(dir); player = Vector2Add(player, Vector2Scale(dir, 52.0f*dt)); walk += dt*10.0f; }
    if (aim.x != player.x) facing = (aim.x > player.x)? 1.0f : -1.0f;
    player.x = Clamp(player.x, 12.0f, VW - 12.0f); player.y = Clamp(player.y, 14.0f, VH - 10.0f);
    if (Vector2Distance(player, pond) < 17.0f) player = Vector2Add(pond, Vector2Scale(Vector2Normalize(Vector2Subtract(player, pond)), 17.0f));

    spawnTimer -= dt;
    if (spawnTimer <= 0.0f && hearts > 0)
    {
        spawnTimer = fmaxf(0.7f, 2.4f - score*0.04f);
        for (int i = 0; i < MAX_SLIMES; i++) if (!slimes[i].alive)
        {
            bool side = GetRandomValue(0, 1);
            slimes[i] = (Slime){ side? (Vector2){ (float)GetRandomValue(0, 1)*(VW - 24) + 12, (float)GetRandomValue(14, VH - 12) } : (Vector2){ (float)GetRandomValue(14, VW - 14), (float)GetRandomValue(0, 1)*(VH - 26) + 13 }, (float)GetRandomValue(0, 100)/100.0f, true };
            break;
        }
    }
    for (int i = 0; i < MAX_SLIMES; i++)
    {
        Slime *s = &slimes[i]; if (!s->alive) continue;
        s->phase += dt*1.6f;
        float hop = fmaxf(0.0f, sinf(s->phase*2.0f*PI));
        s->p = Vector2Add(s->p, Vector2Scale(Vector2Normalize(Vector2Subtract(player, s->p)), 22.0f*hop*dt));
        if (Vector2Distance(s->p, pond) < 16.0f) s->p = Vector2Add(pond, Vector2Scale(Vector2Normalize(Vector2Subtract(s->p, pond)), 16.0f));
        if (invuln <= 0.0f && hearts > 0 && Vector2Distance(s->p, player) < 7.0f) { hearts--; invuln = 1.2f; Burst(player, 8); player = Vector2Add(player, Vector2Scale(Vector2Normalize(Vector2Subtract(player, s->p)), 8.0f)); }
    }
    for (int i = 0; i < MAX_PEBBLES; i++)
    {
        Bit *b = &pebbles[i]; if (b->life <= 0.0f) continue;
        b->life -= dt; b->p = Vector2Add(b->p, Vector2Scale(b->v, dt));
        if (b->p.x < 8 || b->p.x > VW - 8 || b->p.y < 8 || b->p.y > VH - 8) b->life = 0.0f;
        for (int j = 0; j < MAX_SLIMES; j++)
            if (slimes[j].alive && Vector2Distance(slimes[j].p, b->p) < 6.0f) { slimes[j].alive = false; b->life = 0.0f; score++; best = (score > best)? score : best; Burst(slimes[j].p, 10); }
    }
    for (int i = 0; i < MAX_SPARKS; i++) if (sparks[i].life > 0.0f) { sparks[i].life -= dt; sparks[i].p = Vector2Add(sparks[i].p, Vector2Scale(sparks[i].v, dt)); }
}

static void DrawWorld(void)
{
    DrawTextureRec(ground.texture, (Rectangle){ 0, 0, VW, -VH }, (Vector2){ 0, 0 }, WHITE);
    for (int i = 0; i < MAX_SLIMES; i++)
    {
        if (!slimes[i].alive) continue;
        float hop = fmaxf(0.0f, sinf(slimes[i].phase*2.0f*PI));
        int x = (int)slimes[i].p.x, y = (int)slimes[i].p.y, lift = (int)(hop*3.0f);
        DrawRectangle(x - 4, y + 2, 8, 2, Fade(ink, 0.4f));
        DrawRectangle(x - 4, y - 3 - lift, 8, 6 - (lift? 1 : 0) + 0, (Color){ 120, 220, 150, 255 });
        DrawRectangle(x - 3, y - 4 - lift, 6, 1, (Color){ 120, 220, 150, 255 });
        DrawRectangle(x - 3, y - 2 - lift, 6, 1, (Color){ 170, 245, 190, 255 });
        DrawPixel(x - 2, y - 1 - lift, ink); DrawPixel(x + 1, y - 1 - lift, ink);
    }
    for (int i = 0; i < MAX_PEBBLES; i++) if (pebbles[i].life > 0.0f) DrawRectangle((int)pebbles[i].p.x - 1, (int)pebbles[i].p.y - 1, 3, 3, (Color){ 240, 236, 220, 255 });
    for (int i = 0; i < MAX_SPARKS; i++) if (sparks[i].life > 0.0f) DrawPixel((int)sparks[i].p.x, (int)sparks[i].p.y, (sparks[i].life > 0.2f)? WHITE : (Color){ 170, 245, 190, 255 });

    // The player: a tiny sprite from rectangles, legs stepping while it walks
    if (hearts > 0 && (invuln <= 0.0f || ((int)(clockT*20.0f))%2))
    {
        int x = (int)player.x, y = (int)player.y, step = ((int)walk)%2;
        DrawRectangle(x - 4, y + 3, 8, 2, Fade(ink, 0.4f));
        DrawRectangle(x - 3, y + 1 + step, 2, 3 - step, ink); DrawRectangle(x + 1, y + 2 - step, 2, 2 + step, ink);
        DrawRectangle(x - 3, y - 4, 6, 5, (Color){ 226, 96, 84, 255 });
        DrawRectangle(x - 3, y - 9, 6, 5, (Color){ 244, 204, 164, 255 });
        DrawRectangle(x - 3, y - 10, 6, 2, (Color){ 96, 58, 44, 255 });
        DrawPixel(x + (facing > 0? 1 : -2), y - 7, ink);
        DrawRectangle(x + (facing > 0? 3 : -5), y - 3, 2, 2, (Color){ 244, 204, 164, 255 });
    }
    // Crosshair on the virtual pixel grid
    int ax = (int)aim.x, ay = (int)aim.y;
    DrawRectangle(ax - 3, ay, 7, 1, WHITE); DrawRectangle(ax, ay - 3, 1, 7, WHITE); DrawPixel(ax, ay, RED);
    for (int i = 0; i < 3; i++) DrawRectangle(10 + i*9, 10, 7, 6, (i < hearts)? (Color){ 232, 70, 90, 255 } : (Color){ 70, 40, 60, 255 });
    DrawText(TextFormat("%03d", score), VW - 30, 10, 10, RAYWHITE);
    if (hearts <= 0) { DrawRectangle(40, 40, 120, 30, Fade(ink, 0.85f)); DrawText("GAME OVER", 62, 46, 10, GOLD); DrawText("click to retry", 56, 58, 10, RAYWHITE); }
}

static void UpdateDrawFrame(void)
{
    float scale = (look == 1)? 3.5f : 4.0f;
    Rectangle dst = { floorf((SCREEN_WIDTH - VW*scale)/2.0f), floorf((SCREEN_HEIGHT - VH*scale)/2.0f), VW*scale, VH*scale };
    if (!preview && IsKeyPressed(KEY_F)) { look = (look + 1)%3; SetTextureFilter(target.texture, (look == 2)? TEXTURE_FILTER_BILINEAR : TEXTURE_FILTER_POINT); }
    Vector2 m = GetMousePosition();
    Vector2 mouseV = { (m.x - dst.x)/scale, (m.y - dst.y)/scale };   // Window pixels back into the 200x112 world

    Update(fminf(GetFrameTime(), 0.05f), mouseV);

    BeginTextureMode(target);
        ClearBackground(ink);
        DrawWorld();
    EndTextureMode();

    BeginDrawing();
        ClearBackground((Color){ 8, 6, 14, 255 });
        DrawTexturePro(target.texture, (Rectangle){ 0, 0, VW, -VH }, dst, (Vector2){ 0, 0 }, 0.0f, WHITE);
        if (!preview)
        {
            DrawText("WASD: move   Mouse: aim and throw   F: scaling look", 20, SCREEN_HEIGHT - 30, 20, Fade(RAYWHITE, 0.85f));
            const char *names[] = { "4x, point filter", "3.5x, point filter: uneven pixels", "4x, bilinear: blurry" };
            DrawText(TextFormat("%s   pixel (%d, %d)", names[look], (int)mouseV.x, (int)mouseV.y), 20, 20, 20, Fade(GOLD, 0.9f));
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: pixel-perfect retro");
    target = LoadRenderTexture(VW, VH);
    ground = LoadRenderTexture(VW, VH);
    SetTextureFilter(target.texture, TEXTURE_FILTER_POINT);
    PaintGround();
    SetRandomSeed(5);
    Restart();
    if (!preview) HideCursor();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadRenderTexture(target);
    UnloadRenderTexture(ground);
    CloseWindow();
    return 0;
}
