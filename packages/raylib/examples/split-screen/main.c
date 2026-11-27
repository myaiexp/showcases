// Split-screen: two players race for orbs in one arena, each seen by a Camera2D drawn into its own RenderTexture
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define HALF 400
#define ARENA_W 1400.0f
#define ARENA_H 900.0f
#define MAX_ORBS 16
#define MAX_WALLS 7
#define GOAL 15

typedef struct { Vector2 pos, vel; Color color; int score; float dash, stun, dashing; Camera2D camera; } Player;
typedef struct { Vector2 pos; int value; bool alive; float age; } Orb;

static bool preview = false;            // Gallery card: both players are AIs
static Player players[2];
static Orb orbs[MAX_ORBS];
static RenderTexture2D views[2];
static float spawnTimer = 0.0f, banner = 0.0f, aiRetarget[2] = { 0 };
static int winner = -1;
static Vector2 aiGoal[2];
static const Rectangle walls[MAX_WALLS] = { { 300, 200, 40, 220 }, { 1060, 480, 40, 220 }, { 560, 120, 280, 40 }, { 560, 740, 280, 40 }, { 640, 400, 120, 100 }, { 160, 620, 200, 40 }, { 1040, 240, 200, 40 } };

static void Reset(void)
{
    players[0] = (Player){ { 200, 450 }, { 0 }, { 255, 126, 92, 255 }, 0, 0, 0, 0, { 0 } };
    players[1] = (Player){ { 1200, 450 }, { 0 }, { 96, 192, 255, 255 }, 0, 0, 0, 0, { 0 } };
    for (int i = 0; i < 2; i++) { players[i].camera = (Camera2D){ { HALF/2.0f, SCREEN_HEIGHT/2.0f }, players[i].pos, 0.0f, 1.0f }; aiRetarget[i] = 0; }
    for (int i = 0; i < MAX_ORBS; i++) orbs[i].alive = false;
    winner = -1;
}

static void PushOut(Vector2 *p, float r)
{
    for (int i = 0; i < MAX_WALLS; i++)
    {
        Rectangle w = walls[i];
        Vector2 q = { Clamp(p->x, w.x, w.x + w.width), Clamp(p->y, w.y, w.y + w.height) };
        float d = Vector2Distance(*p, q);
        if (d < r && d > 0.001f) *p = Vector2Add(q, Vector2Scale(Vector2Subtract(*p, q), r/d));
    }
    p->x = Clamp(p->x, r, ARENA_W - r); p->y = Clamp(p->y, r, ARENA_H - r);
}

static void SpawnOrb(void)
{
    for (int i = 0; i < MAX_ORBS; i++)
        if (!orbs[i].alive)
        {
            Vector2 p = { (float)GetRandomValue(60, (int)ARENA_W - 60), (float)GetRandomValue(60, (int)ARENA_H - 60) };
            for (int w = 0; w < MAX_WALLS; w++) if (CheckCollisionCircleRec(p, 24.0f, walls[w])) return;
            orbs[i] = (Orb){ p, (GetRandomValue(0, 5) == 0)? 3 : 1, true, 0.0f };
            return;
        }
}

static Vector2 AiSteer(int i)
{
    Player *me = &players[i], *other = &players[1 - i];
    if (aiRetarget[i] <= 0.0f || (aiGoal[i].x == 0 && aiGoal[i].y == 0))
    {
        float best = 1e9f; aiRetarget[i] = 1.5f; aiGoal[i] = (Vector2){ ARENA_W/2.0f, ARENA_H/2.0f };
        for (int k = 0; k < MAX_ORBS; k++)
            if (orbs[k].alive) { float d = Vector2Distance(orbs[k].pos, me->pos)/(float)orbs[k].value + (float)GetRandomValue(0, 120); if (d < best) { best = d; aiGoal[i] = orbs[k].pos; } }
    }
    if (me->dash <= 0.0f && Vector2Distance(me->pos, other->pos) < 110.0f && other->stun <= 0.0f && GetRandomValue(0, 20) == 0) { me->dash = 1.4f; me->dashing = 0.25f; me->vel = Vector2Add(me->vel, Vector2Scale(Vector2Normalize(Vector2Subtract(other->pos, me->pos)), 520.0f)); }
    return Vector2Normalize(Vector2Subtract(aiGoal[i], me->pos));
}

static void Update(float dt)
{
    if (winner >= 0) { banner -= dt; if (banner <= 0.0f) Reset(); return; }
    spawnTimer -= dt; if (spawnTimer <= 0.0f) { SpawnOrb(); spawnTimer = 0.45f; }
    for (int i = 0; i < MAX_ORBS; i++) orbs[i].age += dt;
    for (int i = 0; i < 2; i++)
    {
        Player *p = &players[i], *other = &players[1 - i];
        Vector2 dir = { 0 };
        bool dash = false;
        aiRetarget[i] -= dt;
        if (preview) dir = AiSteer(i);
        else if (i == 0) { dir = (Vector2){ (float)(IsKeyDown(KEY_D) - IsKeyDown(KEY_A)), (float)(IsKeyDown(KEY_S) - IsKeyDown(KEY_W)) }; dash = IsKeyPressed(KEY_SPACE); }
        else { dir = (Vector2){ (float)(IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT)), (float)(IsKeyDown(KEY_DOWN) - IsKeyDown(KEY_UP)) }; dash = IsKeyPressed(KEY_ENTER) || IsKeyPressed(KEY_RIGHT_SHIFT); }
        p->dash -= dt; p->stun -= dt; p->dashing -= dt;
        if (dash && p->dash <= 0.0f && p->stun <= 0.0f)
        {
            Vector2 d = (Vector2Length(dir) > 0.1f)? Vector2Normalize(dir) : Vector2Normalize(p->vel);
            p->vel = Vector2Add(p->vel, Vector2Scale(d, 520.0f)); p->dash = 1.4f; p->dashing = 0.25f;
        }
        if (p->stun > 0.0f) dir = (Vector2){ 0 };
        if (Vector2Length(dir) > 0.1f) p->vel = Vector2Add(p->vel, Vector2Scale(Vector2Normalize(dir), 1500.0f*dt));
        p->vel = Vector2Scale(p->vel, expf(-4.0f*dt));
        if (Vector2Length(p->vel) > 230.0f && p->dashing <= 0.0f) p->vel = Vector2Scale(Vector2Normalize(p->vel), 230.0f);
        p->pos = Vector2Add(p->pos, Vector2Scale(p->vel, dt));
        PushOut(&p->pos, 16.0f);

        // A dash that connects stuns the other player and shakes orbs loose
        if (p->dashing > 0.0f && other->stun <= 0.0f && Vector2Distance(p->pos, other->pos) < 34.0f)
        {
            other->stun = 0.8f; other->vel = Vector2Scale(p->vel, 0.8f);
            int lost = (other->score > 2)? 2 : other->score; other->score -= lost;
            for (int k = 0; k < lost; k++) { SpawnOrb(); }
        }
        for (int k = 0; k < MAX_ORBS; k++)
            if (orbs[k].alive && Vector2Distance(orbs[k].pos, p->pos) < 16.0f + 10.0f*orbs[k].value) { orbs[k].alive = false; p->score += orbs[k].value; aiRetarget[i] = 0.0f; }
        if (p->score >= GOAL) { winner = i; banner = 3.0f; }
        Vector2 want = { Clamp(p->pos.x + p->vel.x*0.25f, HALF/2.0f, ARENA_W - HALF/2.0f), Clamp(p->pos.y + p->vel.y*0.25f, SCREEN_HEIGHT/2.0f, ARENA_H - SCREEN_HEIGHT/2.0f) };
        p->camera.target = Vector2Lerp(p->camera.target, want, 1.0f - expf(-7.0f*dt));
    }
}

static void DrawArena(int viewer)
{
    DrawRectangle(0, 0, (int)ARENA_W, (int)ARENA_H, (Color){ 26, 28, 44, 255 });
    for (int x = 0; x <= (int)ARENA_W; x += 100) DrawLine(x, 0, x, (int)ARENA_H, Fade(WHITE, 0.06f));
    for (int y = 0; y <= (int)ARENA_H; y += 100) DrawLine(0, y, (int)ARENA_W, y, Fade(WHITE, 0.06f));
    DrawRectangleLinesEx((Rectangle){ 0, 0, ARENA_W, ARENA_H }, 8.0f, (Color){ 90, 94, 130, 255 });
    for (int i = 0; i < MAX_WALLS; i++) { DrawRectangleRec(walls[i], (Color){ 70, 74, 108, 255 }); DrawRectangleLinesEx(walls[i], 3.0f, (Color){ 130, 136, 180, 255 }); }
    for (int i = 0; i < MAX_ORBS; i++)
    {
        if (!orbs[i].alive) continue;
        float pulse = 1.0f + 0.15f*sinf(orbs[i].age*6.0f), r = (8.0f + 5.0f*orbs[i].value)*pulse;
        Color c = (orbs[i].value == 3)? (Color){ 255, 120, 220, 255 } : GOLD;
        DrawCircleV(orbs[i].pos, r*2.0f, Fade(c, 0.18f)); DrawCircleV(orbs[i].pos, r, c); DrawCircleV(orbs[i].pos, r*0.4f, WHITE);
    }
    for (int i = 0; i < 2; i++)
    {
        Player *p = &players[i];
        DrawCircleV(p->pos, 28.0f, Fade(p->color, 0.18f + ((p->dashing > 0.0f)? 0.3f : 0.0f)));
        DrawCircleV(p->pos, 16.0f, (p->stun > 0.0f && ((int)(GetTime()*16.0))%2)? WHITE : p->color);
        DrawCircleV(Vector2Add(p->pos, (Vector2){ -5, -5 }), 5.0f, Fade(WHITE, 0.6f));
        if (i == viewer) DrawCircleLinesV(p->pos, 22.0f, WHITE);
    }
}

static void UpdateDrawFrame(void)
{
    Update(fminf(GetFrameTime(), 0.05f));
    for (int v = 0; v < 2; v++)
    {
        BeginTextureMode(views[v]);
            ClearBackground(BLACK);
            BeginMode2D(players[v].camera);
                DrawArena(v);
            EndMode2D();
            // An arrow toward the rival when they are out of this view
            Vector2 rel = Vector2Subtract(players[1 - v].pos, players[v].camera.target);
            if (fabsf(rel.x) > HALF/2.0f - 10.0f || fabsf(rel.y) > SCREEN_HEIGHT/2.0f - 10.0f)
            {
                Vector2 d = Vector2Normalize(rel), c = { HALF/2.0f, SCREEN_HEIGHT/2.0f };
                Vector2 tip = Vector2Add(c, Vector2Scale(d, 90.0f)), side = { -d.y, d.x };
                DrawTriangle(tip, Vector2Add(Vector2Subtract(tip, Vector2Scale(d, 18.0f)), Vector2Scale(side, 9.0f)), Vector2Subtract(Vector2Subtract(tip, Vector2Scale(d, 18.0f)), Vector2Scale(side, 9.0f)), players[1 - v].color);
            }
            DrawText(TextFormat("%d", players[v].score), 16, 8, 40, players[v].color);
            DrawRectangle(16, 54, (int)(120.0f*players[v].score/GOAL), 8, players[v].color);
            if (!preview) DrawText(v == 0? "WASD + Space" : "Arrows + Enter", (v == 0)? 16 : 130, SCREEN_HEIGHT - 30, 20, Fade(WHITE, 0.6f));
        EndTextureMode();
    }

    BeginDrawing();
        ClearBackground(BLACK);
        for (int v = 0; v < 2; v++) DrawTextureRec(views[v].texture, (Rectangle){ 0, 0, HALF, -SCREEN_HEIGHT }, (Vector2){ (float)v*HALF, 0 }, WHITE);
        DrawRectangle(HALF - 2, 0, 4, SCREEN_HEIGHT, RAYWHITE);
        // A map of the whole arena between the views
        float k = 0.07f; Vector2 o = { HALF - ARENA_W*k/2.0f, SCREEN_HEIGHT - ARENA_H*k - 8.0f };
        DrawRectangle((int)o.x - 2, (int)o.y - 2, (int)(ARENA_W*k) + 4, (int)(ARENA_H*k) + 4, Fade(BLACK, 0.7f));
        for (int i = 0; i < MAX_WALLS; i++) DrawRectangle((int)(o.x + walls[i].x*k), (int)(o.y + walls[i].y*k), (int)(walls[i].width*k) + 1, (int)(walls[i].height*k) + 1, GRAY);
        for (int i = 0; i < MAX_ORBS; i++) if (orbs[i].alive) DrawRectangle((int)(o.x + orbs[i].pos.x*k) - 1, (int)(o.y + orbs[i].pos.y*k) - 1, 3, 3, GOLD);
        for (int i = 0; i < 2; i++) DrawCircleV(Vector2Add(o, Vector2Scale(players[i].pos, k)), 4.0f, players[i].color);
        if (winner >= 0) { DrawRectangle(0, 170, SCREEN_WIDTH, 100, Fade(BLACK, 0.7f)); DrawText(winner == 0? "PLAYER 1 WINS" : "PLAYER 2 WINS", SCREEN_WIDTH/2 - MeasureText(winner == 0? "PLAYER 1 WINS" : "PLAYER 2 WINS", 40)/2, 200, 40, players[winner].color); }
        if (!preview) DrawText(TextFormat("First to %d. Dash to knock orbs loose.", GOAL), 16, 76, 20, Fade(WHITE, 0.6f));
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: split-screen");
    views[0] = LoadRenderTexture(HALF, SCREEN_HEIGHT);
    views[1] = LoadRenderTexture(HALF, SCREEN_HEIGHT);
    SetRandomSeed(9);
    Reset();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadRenderTexture(views[0]);
    UnloadRenderTexture(views[1]);
    CloseWindow();
    return 0;
}
