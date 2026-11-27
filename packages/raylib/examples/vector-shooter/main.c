// Vector shooter: a wireframe ship in a wrap-around field of splitting shards, with an AI pilot in cards
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_ROCKS 80
#define MAX_BULLETS 24
#define MAX_DEBRIS 160
#define BULLET_SPEED 520.0f

typedef struct Rock { Vector2 pos, vel; float radius, rot, spin; int sides; bool alive; } Rock;
typedef struct Bullet { Vector2 pos, vel; float life; } Bullet;
typedef struct Debris { Vector2 pos, vel; float angle, spin, life; Color color; } Debris;

static Rock rocks[MAX_ROCKS];
static Bullet bullets[MAX_BULLETS];
static Debris debris[MAX_DEBRIS];
static Vector2 shipPos, shipVel;
static float shipAngle;                 // Radians, 0 points right
static float cooldown, invulnerable, respawnTimer;
static int lives, score, wave, best;
static bool shipAlive, preview = false;

static Vector2 WrapField(Vector2 p) { return (Vector2){ fmodf(p.x + SCREEN_WIDTH, SCREEN_WIDTH), fmodf(p.y + SCREEN_HEIGHT, SCREEN_HEIGHT) }; }

static void SpawnRock(Vector2 pos, float radius)
{
    for (int i = 0; i < MAX_ROCKS; i++)
        if (!rocks[i].alive)
        {
            float a = GetRandomValue(0, 628)/100.0f, speed = 30.0f + (60.0f - radius)*1.4f + wave*4;
            rocks[i] = (Rock){ pos, { cosf(a)*speed, sinf(a)*speed }, radius, 0, GetRandomValue(-90, 90)/50.0f, GetRandomValue(5, 8), true };
            return;
        }
}

static void Explode(Vector2 at, int pieces, Color color)
{
    for (int n = 0; n < pieces; n++)
        for (int i = 0; i < MAX_DEBRIS; i++)
            if (debris[i].life <= 0)
            {
                float a = GetRandomValue(0, 628)/100.0f, s = (float)GetRandomValue(30, 170);
                debris[i] = (Debris){ at, { cosf(a)*s, sinf(a)*s }, a, GetRandomValue(-10, 10)*1.0f, 0.5f + GetRandomValue(0, 60)/100.0f, color };
                break;
            }
}

static void StartWave(void)
{
    wave++;
    for (int i = 0; i < (preview? 6 : 2) + wave; i++)
    {
        Vector2 p;
        do p = (Vector2){ (float)GetRandomValue(0, SCREEN_WIDTH), (float)GetRandomValue(0, SCREEN_HEIGHT) };
        while (Vector2Distance(p, shipPos) < 160);
        SpawnRock(p, 38);
    }
}

static void NewGame(void)
{
    for (int i = 0; i < MAX_ROCKS; i++) rocks[i].alive = false;
    shipPos = (Vector2){ 400, 225 }; shipVel = Vector2Zero(); shipAngle = -PI/2;
    shipAlive = true; invulnerable = 2; lives = 3; score = 0; wave = 0;
    StartWave();
}

static Vector2 Delta(Vector2 from, Vector2 to)      // Shortest vector on the wrapping field
{
    Vector2 d = Vector2Subtract(to, from);
    if (d.x > SCREEN_WIDTH/2) d.x -= SCREEN_WIDTH;
    if (d.x < -SCREEN_WIDTH/2) d.x += SCREEN_WIDTH;
    if (d.y > SCREEN_HEIGHT/2) d.y -= SCREEN_HEIGHT;
    if (d.y < -SCREEN_HEIGHT/2) d.y += SCREEN_HEIGHT;
    return d;
}

// The cards' pilot: aim at the nearest shard (leading it), fire when lined up, thrust away when one is close
static void Pilot(bool *left, bool *right, bool *thrust, bool *fire)
{
    int best = -1; float bestDist = 1e9f;
    for (int i = 0; i < MAX_ROCKS; i++)
        if (rocks[i].alive) { float d = Vector2Length(Delta(shipPos, rocks[i].pos)); if (d < bestDist) { bestDist = d; best = i; } }
    if (best < 0) return;
    Vector2 d = Delta(shipPos, Vector2Add(rocks[best].pos, Vector2Scale(rocks[best].vel, bestDist/BULLET_SPEED)));
    float diff = fmodf(atan2f(d.y, d.x) - shipAngle + 3*PI, 2*PI) - PI;
    *left = diff < -0.06f; *right = diff > 0.06f;
    *fire = fabsf(diff) < 0.12f && bestDist < 330;
    *thrust = (bestDist < rocks[best].radius + 110 && Vector2Length(shipVel) < 140) || Vector2Length(shipVel) < 10;
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    bool left = false, right = false, thrust = false, fire = false;
    if (preview) { if (shipAlive) Pilot(&left, &right, &thrust, &fire); }
    else
    {
        left = IsKeyDown(KEY_LEFT) || IsKeyDown(KEY_A); right = IsKeyDown(KEY_RIGHT) || IsKeyDown(KEY_D);
        thrust = IsKeyDown(KEY_UP) || IsKeyDown(KEY_W); fire = IsKeyDown(KEY_SPACE);
    }
    bool over = lives <= 0;

    if (shipAlive && !over)
    {
        shipAngle += (right - left)*4.2f*dt;
        if (thrust) shipVel = Vector2Add(shipVel, (Vector2){ cosf(shipAngle)*260*dt, sinf(shipAngle)*260*dt });
        shipVel = Vector2Scale(shipVel, 1.0f - 0.6f*dt);
        shipPos = WrapField(Vector2Add(shipPos, Vector2Scale(shipVel, dt)));
        cooldown -= dt; invulnerable -= dt;
        if (fire && cooldown <= 0)
        {
            cooldown = 0.22f;
            for (int i = 0; i < MAX_BULLETS; i++)
                if (bullets[i].life <= 0)
                {
                    Vector2 dir = { cosf(shipAngle), sinf(shipAngle) };
                    bullets[i] = (Bullet){ Vector2Add(shipPos, Vector2Scale(dir, 16)), Vector2Add(shipVel, Vector2Scale(dir, BULLET_SPEED)), 1.1f };
                    break;
                }
        }
    }
    else if (!shipAlive && !over)
    {
        respawnTimer -= dt;
        if (respawnTimer <= 0) { shipAlive = true; shipPos = (Vector2){ 400, 225 }; shipVel = Vector2Zero(); shipAngle = -PI/2; invulnerable = 2.5f; }
    }
    if (over && (preview? GetRandomValue(0, 120) == 0 : IsKeyPressed(KEY_ENTER))) NewGame();

    int alive = 0;
    for (int i = 0; i < MAX_ROCKS; i++)
    {
        Rock *r = &rocks[i];
        if (!r->alive) continue;
        alive++;
        r->pos = WrapField(Vector2Add(r->pos, Vector2Scale(r->vel, dt))); r->rot += r->spin*dt*RAD2DEG*0.5f;
        for (int b = 0; b < MAX_BULLETS && r->alive; b++)
            if (bullets[b].life > 0 && CheckCollisionCircles(bullets[b].pos, 2, r->pos, r->radius))
            {
                bullets[b].life = 0; r->alive = false;
                score += (r->radius > 30)? 20 : (r->radius > 18)? 50 : 100;
                Explode(r->pos, (int)r->radius/3, (Color){ 120, 255, 200, 255 });
                if (r->radius > 14) { SpawnRock(r->pos, r->radius*0.6f); SpawnRock(r->pos, r->radius*0.6f); }
            }
        if (r->alive && shipAlive && invulnerable <= 0 && CheckCollisionCircles(shipPos, 9, r->pos, r->radius*0.9f))
        {
            shipAlive = false; lives--; respawnTimer = 1.5f; Explode(shipPos, 24, WHITE);
        }
    }
    if (alive == 0 && !over) StartWave();
    if (score > best) best = score;
    for (int b = 0; b < MAX_BULLETS; b++)
        if (bullets[b].life > 0) { bullets[b].life -= dt; bullets[b].pos = WrapField(Vector2Add(bullets[b].pos, Vector2Scale(bullets[b].vel, dt))); }
    for (int i = 0; i < MAX_DEBRIS; i++)
        if (debris[i].life > 0) { debris[i].life -= dt; debris[i].pos = Vector2Add(debris[i].pos, Vector2Scale(debris[i].vel, dt)); debris[i].angle += debris[i].spin*dt; }

    BeginDrawing();
        ClearBackground((Color){ 6, 8, 14, 255 });
        for (int i = 0; i < 50; i++)                     // Fixed star field
            DrawCircle((i*173)%SCREEN_WIDTH, (i*89 + i*i*7)%SCREEN_HEIGHT, (i%7 == 0)? 1.5f : 1, Fade(WHITE, 0.25f + (i%4)*0.1f));
        float thick = preview? 6.0f : 2.0f;
        for (int i = 0; i < MAX_ROCKS; i++)
            if (rocks[i].alive)
            {
                Color c = (rocks[i].radius > 30)? (Color){ 255, 170, 80, 255 } : (rocks[i].radius > 18)? (Color){ 255, 120, 140, 255 } : (Color){ 200, 130, 255, 255 };
                DrawPolyLinesEx(rocks[i].pos, rocks[i].sides, rocks[i].radius, rocks[i].rot, thick, c);
                DrawPolyLinesEx(rocks[i].pos, rocks[i].sides, rocks[i].radius*0.55f, -rocks[i].rot, preview? 3.0f : 1.0f, Fade(c, 0.4f));
            }
        for (int b = 0; b < MAX_BULLETS; b++) if (bullets[b].life > 0) DrawCircleV(bullets[b].pos, preview? 7 : 3, (Color){ 255, 255, 120, 255 });
        for (int i = 0; i < MAX_DEBRIS; i++)
            if (debris[i].life > 0)
            {
                Vector2 e = { debris[i].pos.x + cosf(debris[i].angle)*7, debris[i].pos.y + sinf(debris[i].angle)*7 };
                DrawLineEx(debris[i].pos, e, preview? 5 : 2, Fade(debris[i].color, debris[i].life));
            }
        if (shipAlive && (invulnerable <= 0 || ((int)(GetTime()*12))%2))
        {
            float k = preview? 2.0f : 1.0f;     // Cards draw the ship twice as big
            Vector2 nose = { shipPos.x + cosf(shipAngle)*16*k, shipPos.y + sinf(shipAngle)*16*k };
            Vector2 l = { shipPos.x + cosf(shipAngle + 2.5f)*14*k, shipPos.y + sinf(shipAngle + 2.5f)*14*k };
            Vector2 r = { shipPos.x + cosf(shipAngle - 2.5f)*14*k, shipPos.y + sinf(shipAngle - 2.5f)*14*k };
            DrawTriangleLinesEx(nose, l, r, preview? 5.0f : 2.5f, (Color){ 120, 220, 255, 255 });
            if (thrust)
            {
                Vector2 tail = { shipPos.x - cosf(shipAngle)*(14 + GetRandomValue(0, 10))*k, shipPos.y - sinf(shipAngle)*(14 + GetRandomValue(0, 10))*k };
                DrawLineEx(Vector2Lerp(l, r, 0.5f), tail, 3*k, ORANGE);
            }
        }
        DrawText(TextFormat("%05d", score), 14, 10, preview? 30 : 26, RAYWHITE);
        for (int i = 0; i < lives; i++) DrawTriangleLinesEx((Vector2){ 780.0f - i*26, 14 }, (Vector2){ 772.0f - i*26, 32 }, (Vector2){ 788.0f - i*26, 32 }, 2, (Color){ 120, 220, 255, 255 });
        if (!preview)
        {
            DrawText("Left/Right turn  |  Up thrust  |  Space fire", 14, SCREEN_HEIGHT - 28, 18, LIGHTGRAY);
            DrawText(TextFormat("Wave %d   Best %d", wave, best), 14, 40, 18, GRAY);
            if (over)
            {
                DrawText("Hull lost", 400 - MeasureText("Hull lost", 44)/2, 170, 44, WHITE);
                DrawText("Enter to fly again", 400 - MeasureText("Enter to fly again", 20)/2, 226, 20, LIGHTGRAY);
            }
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: vector shooter");
    NewGame();
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
