// Side-scroller camera: a runner crosses an endless level while Camera2D leads, eases and kicks in on landings
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <string.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_BLOCKS 24
#define MAX_DUST 48
#define GRAVITY 1900.0f
#define RUN_SPEED 330.0f
#define JUMP_SPEED 720.0f

typedef struct { float x, w, y; bool gem; } Block;          // A slab of ground: top at y, solid downward
typedef struct { Vector2 pos, vel; float life; } Dust;

static bool preview = false;            // Gallery card: the runner plays itself
static bool autopilot = false;
static Block blocks[MAX_BLOCKS];
static int blockCount = 0;
static float nextX = 0.0f, lastY = 0.0f;
static Dust dust[MAX_DUST];

static Vector2 pos, vel;                // Feet position and velocity
static bool onGround = false;
static float coyote = 0.0f, jumpBuffer = 0.0f, facing = 1.0f, runPhase = 0.0f;
static float safeX = 0.0f, safeY = 0.0f, groundY = 0.0f;
static int gems = 0;
static Camera2D camera = { 0 };
static float zoomKick = 0.0f, lead = 0.0f;

static void AddBlock(void)
{
    if (blockCount == MAX_BLOCKS) { memmove(blocks, blocks + 1, sizeof(Block)*(MAX_BLOCKS - 1)); blockCount--; }
    Block b = { 0 };
    b.x = nextX + (blockCount == 0? 0.0f : (float)GetRandomValue(70, 170));
    b.w = (float)GetRandomValue(220, 520);
    b.y = Clamp(lastY + GetRandomValue(-80, 80), 290.0f, 410.0f);
    b.gem = (GetRandomValue(0, 2) > 0);
    blocks[blockCount++] = b;
    nextX = b.x + b.w;
    lastY = b.y;
}

static const Block *BlockAt(float x)
{
    for (int i = 0; i < blockCount; i++) if (x >= blocks[i].x && x <= blocks[i].x + blocks[i].w) return &blocks[i];
    return NULL;
}

static void Reset(void)
{
    blockCount = 0; nextX = -1200.0f; lastY = 360.0f; gems = 0;
    SetRandomSeed(7);
    AddBlock(); blocks[0].x = -1200.0f; blocks[0].w = 1600.0f; blocks[0].y = 360.0f; nextX = 400.0f; blocks[0].gem = false;
    while (nextX < 2200.0f) AddBlock();
    pos = (Vector2){ 0.0f, 360.0f }; vel = (Vector2){ 0 };
    safeX = pos.x; safeY = pos.y; groundY = pos.y;
    camera.target = (Vector2){ pos.x, pos.y - 70.0f };
}

static void Puff(Vector2 at, int n, float speed)
{
    for (int i = 0; i < MAX_DUST && n > 0; i++)
        if (dust[i].life <= 0.0f)
        {
            dust[i].pos = at;
            dust[i].vel = (Vector2){ (float)GetRandomValue(-100, 100)/100.0f*speed, -(float)GetRandomValue(20, 100)/100.0f*speed*0.5f };
            dust[i].life = 0.5f; n--;
        }
}

static void Step(float dt)
{
    // Intent: keys, or the autopilot looking at the ground ahead
    float dir = 0.0f; bool jump = false;
    if (autopilot)
    {
        dir = 1.0f;
        const Block *under = BlockAt(pos.x + 14.0f + 8.0f);
        const Block *step = BlockAt(pos.x + 14.0f + 34.0f);
        if (onGround && (!under || (step && step->y < pos.y - 6.0f))) jump = true;
        if (onGround && under && under->y < pos.y - 6.0f) jump = true;
    }
    else
    {
        dir = (float)(IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT));
        jump = IsKeyPressed(KEY_SPACE) || IsKeyPressed(KEY_UP);
    }
    if (jump) jumpBuffer = 0.12f;
    jumpBuffer -= dt; coyote -= dt;
    if (onGround) coyote = 0.1f;

    vel.x += (dir*RUN_SPEED - vel.x)*(1.0f - expf(-12.0f*dt));
    if (jumpBuffer > 0.0f && coyote > 0.0f) { vel.y = -JUMP_SPEED; jumpBuffer = 0.0f; coyote = 0.0f; Puff(pos, 5, 90.0f); }
    if (!autopilot && vel.y < -250.0f && !(IsKeyDown(KEY_SPACE) || IsKeyDown(KEY_UP))) vel.y += GRAVITY*dt*1.5f;   // Short hop
    vel.y += GRAVITY*dt;
    if (dir != 0.0f) facing = dir;

    // Move on x, then y, resolving against the slabs
    pos.x += vel.x*dt;
    Rectangle body = { pos.x - 14.0f, pos.y - 44.0f, 28.0f, 44.0f };
    for (int i = 0; i < blockCount; i++)
    {
        Rectangle solid = { blocks[i].x, blocks[i].y, blocks[i].w, 2000.0f };
        if (CheckCollisionRecs(body, solid)) { pos.x = (vel.x > 0.0f)? solid.x - 14.0f : solid.x + solid.width + 14.0f; vel.x = 0.0f; body.x = pos.x - 14.0f; }
    }
    float before = vel.y;
    pos.y += vel.y*dt;
    bool wasGround = onGround; onGround = false;
    body = (Rectangle){ pos.x - 14.0f, pos.y - 44.0f, 28.0f, 44.0f };
    for (int i = 0; i < blockCount; i++)
    {
        Rectangle solid = { blocks[i].x, blocks[i].y, blocks[i].w, 2000.0f };
        if (vel.y >= 0.0f && CheckCollisionRecs(body, solid))
        {
            pos.y = solid.y; vel.y = 0.0f; onGround = true; safeX = pos.x; safeY = pos.y; groundY = pos.y;
            if (!wasGround)
            {
                zoomKick = Clamp(zoomKick + (before - 450.0f)/2500.0f, 0.0f, 0.14f);   // Harder landing, bigger kick
                Puff((Vector2){ pos.x, pos.y }, 8, 160.0f);
            }
        }
        if (blocks[i].gem && Vector2Distance((Vector2){ pos.x, pos.y - 22.0f }, (Vector2){ blocks[i].x + blocks[i].w*0.5f, blocks[i].y - 70.0f }) < 36.0f) { blocks[i].gem = false; gems++; }
    }
    if (pos.y > 900.0f) { pos = (Vector2){ safeX - 60.0f, safeY - 120.0f }; vel = (Vector2){ 0 }; }   // Fell in a gap: back to the last footing
    if (onGround) runPhase += fabsf(vel.x)*dt*0.06f;
    while (nextX < pos.x + 1800.0f) AddBlock();

    // Camera: look ahead of the motion, follow the last ground rather than every hop, relax the zoom
    lead += (Clamp(vel.x*0.4f, -150.0f, 150.0f) - lead)*(1.0f - expf(-3.0f*dt));
    camera.target.x += (pos.x + lead - camera.target.x)*(1.0f - expf(-6.0f*dt));
    float wantY = (onGround? pos.y : fminf(groundY, pos.y + 60.0f)) - 70.0f;
    camera.target.y += (wantY - camera.target.y)*(1.0f - expf(-3.0f*dt));
    zoomKick -= zoomKick*(1.0f - expf(-4.0f*dt));
    camera.zoom = 1.0f + zoomKick;
    for (int i = 0; i < MAX_DUST; i++) if (dust[i].life > 0.0f) { dust[i].life -= dt; dust[i].pos = Vector2Add(dust[i].pos, Vector2Scale(dust[i].vel, dt)); }
}

// One band of hills that scrolls at a fraction of the camera's speed
static void DrawHills(float factor, float base, float amp, float freq, Color c)
{
    float shift = camera.target.x*factor;
    float lift = (camera.target.y - 300.0f)*factor*0.5f;
    for (int sx = 0; sx < SCREEN_WIDTH + 8; sx += 8)
    {
        float wx = sx + shift;
        float h = base - lift - amp*(0.55f*sinf(wx*freq) + 0.3f*sinf(wx*freq*2.7f + 1.3f) + 0.15f*sinf(wx*freq*6.1f));
        DrawRectangle(sx, (int)h, 8, SCREEN_HEIGHT - (int)h, c);
    }
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    if (!preview && IsKeyPressed(KEY_A)) autopilot = !autopilot;
    Step(dt);

    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 28, 26, 74, 255 }, (Color){ 240, 128, 104, 255 });
        DrawCircle(560, 170, 64, (Color){ 255, 214, 150, 255 });
        DrawHills(0.08f, 300.0f, 70.0f, 0.004f, (Color){ 120, 80, 130, 255 });
        DrawHills(0.22f, 350.0f, 60.0f, 0.006f, (Color){ 84, 56, 112, 255 });
        DrawHills(0.45f, 400.0f, 45.0f, 0.009f, (Color){ 52, 38, 84, 255 });

        BeginMode2D(camera);
            for (int i = 0; i < blockCount; i++)
            {
                Block *b = &blocks[i];
                DrawRectangle((int)b->x, (int)b->y, (int)b->w, 900, (Color){ 30, 24, 50, 255 });
                for (float x = ceilf(b->x/48.0f)*48.0f; x < b->x + b->w; x += 48.0f) DrawLineEx((Vector2){ x, b->y + 14 }, (Vector2){ x, b->y + 900 }, 2.0f, (Color){ 40, 33, 66, 255 });
                DrawRectangle((int)b->x, (int)b->y, (int)b->w, 12, (Color){ 96, 190, 120, 255 });
                DrawRectangle((int)b->x, (int)b->y + 12, (int)b->w, 4, (Color){ 52, 120, 90, 255 });
                if (b->gem)
                {
                    Vector2 g = { b->x + b->w*0.5f, b->y - 70.0f + 4.0f*sinf((float)GetTime()*3.0f + b->x) };
                    DrawPoly(g, 4, 13.0f, 0.0f, GOLD);
                    DrawPoly(g, 4, 7.0f, 0.0f, YELLOW);
                }
            }
            for (int i = 0; i < MAX_DUST; i++) if (dust[i].life > 0.0f) DrawCircleV(dust[i].pos, 2.0f + 6.0f*dust[i].life, Fade((Color){ 230, 220, 210, 255 }, dust[i].life));
            // The runner: legs swing while running, body leans into the motion
            float swing = onGround? sinf(runPhase)*9.0f*fminf(fabsf(vel.x)/RUN_SPEED, 1.0f) : 6.0f;
            DrawRectangle((int)(pos.x - 8 + swing), (int)pos.y - 14, 8, 14, (Color){ 40, 40, 90, 255 });
            DrawRectangle((int)(pos.x + 0 - swing), (int)pos.y - 14, 8, 14, (Color){ 40, 40, 90, 255 });
            DrawRectanglePro((Rectangle){ pos.x, pos.y - 14.0f, 28.0f, 32.0f }, (Vector2){ 14.0f, 32.0f }, vel.x*0.02f, (Color){ 238, 96, 84, 255 });
            DrawCircleV((Vector2){ pos.x + 6.0f*facing, pos.y - 34.0f }, 4.0f, RAYWHITE);
            DrawCircleV((Vector2){ pos.x + 8.0f*facing, pos.y - 34.0f }, 2.0f, BLACK);
        EndMode2D();

        if (!preview)
        {
            DrawText("Left/Right: run   Space: jump (hold for height)   A: autopilot", 20, 20, 20, LIGHTGRAY);
            DrawText(TextFormat("zoom %.3f   look-ahead %+.0f px   gems %d", camera.zoom, lead, gems), 20, SCREEN_HEIGHT - 34, 20, RAYWHITE);
            if (autopilot) DrawText("autopilot", SCREEN_WIDTH - 130, 20, 20, GOLD);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    autopilot = preview;

    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: side-scroller camera");
    camera.offset = (Vector2){ SCREEN_WIDTH/2.0f, 290.0f };
    camera.zoom = 1.0f;
    Reset();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
