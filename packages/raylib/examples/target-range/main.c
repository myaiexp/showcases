// Target range: a first-person shooting gallery, aim with the mouse and hit targets with ray-vs-sphere tests
#include "raylib.h"
#include "raymath.h"
#include "targets.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAGAZINE 8
#define ROUND 60.0f

typedef struct Tracer { Vector3 from, to; float ttl; } Tracer;
typedef struct Spark { Vector3 pos, vel; float ttl; Color color; } Spark;
typedef struct Popup { Vector2 pos; int points; float ttl; } Popup;

static bool preview = false;
static Camera3D camera = { 0 };
static Target targets[MAX_TARGETS];
static Tracer tracers[8];
static Spark sparks[80];
static Popup popups[10];
static int ammo = MAGAZINE, score = 0, shots = 0, hits = 0, streak = 0, best = 0;
static float reload = 0.0f, recoil = 0.0f, clock = ROUND, spawnTimer = 0.0f, clayTimer = 2.0f, aiWait = 0.0f, endTimer = 0.0f;
static Vector2 cursor = { 400, 225 };

static void Burst(Vector3 at, Color c)
{
    int made = 0;
    for (int i = 0; i < 80 && made < 14; i++)
        if (sparks[i].ttl <= 0.0f)
        {
            sparks[i] = (Spark){ at, { GetRandomValue(-50, 50)/10.0f, GetRandomValue(20, 80)/10.0f, GetRandomValue(-50, 50)/10.0f }, 0.8f, c };
            made++;
        }
}

static void Shoot(void)
{
    Ray ray = GetScreenToWorldRay(cursor, camera);
    Vector3 muzzle = Vector3Add(camera.position, (Vector3){ 0.35f, -0.35f, -0.6f });
    int hitIndex = -1;
    float nearest = 1e9f;
    Vector3 point = Vector3Add(camera.position, Vector3Scale(ray.direction, 60.0f));
    for (int i = 0; i < MAX_TARGETS; i++)
    {
        if (!targets[i].active) continue;
        RayCollision hit = GetRayCollisionSphere(ray, targets[i].pos, targets[i].radius);
        if (hit.hit && hit.distance < nearest) { nearest = hit.distance; hitIndex = i; point = hit.point; }
    }
    ammo--; shots++; recoil = 1.0f;
    for (int i = 0; i < 8; i++) if (tracers[i].ttl <= 0.0f) { tracers[i] = (Tracer){ muzzle, point, 0.12f }; break; }
    if (hitIndex < 0) { streak = 0; return; }
    Target *t = &targets[hitIndex];
    int points = TargetPoints(t);
    if (points > 0) { streak++; hits++; points *= 1 + streak/4; } else streak = 0;
    score = (int)fmaxf((float)(score + points), 0.0f);
    if (streak > best) best = streak;
    Burst(t->pos, t->kind == T_FRIEND ? SKYBLUE : t->kind == T_CLAY ? ORANGE : RED);
    for (int i = 0; i < 10; i++) if (popups[i].ttl <= 0.0f) { popups[i] = (Popup){ GetWorldToScreen(t->pos, camera), points, 0.9f }; break; }
    t->active = false;
}

// The card's player: slide the cursor onto the nearest live target and fire when it is there
static void Autoaim(float dt)
{
    int pick = -1;
    float bestD = 1e9f;
    for (int i = 0; i < MAX_TARGETS; i++)
    {
        if (!targets[i].active || targets[i].kind == T_FRIEND || (targets[i].kind != T_CLAY && targets[i].pos.y < 0.4f)) continue;
        Vector2 s = GetWorldToScreen(targets[i].pos, camera);
        float d = Vector2Distance(s, cursor);
        if (d < bestD) { bestD = d; pick = i; }
    }
    if (pick < 0) return;
    Vector3 lead = Vector3Add(targets[pick].pos, Vector3Scale(targets[pick].vel, 0.12f));
    Vector2 goal = GetWorldToScreen(lead, camera);
    cursor = Vector2Lerp(cursor, goal, Clamp(dt*7.0f, 0.0f, 1.0f));
    aiWait -= dt;
    if (bestD < 12.0f && aiWait <= 0.0f && ammo > 0 && reload <= 0.0f) { Shoot(); aiWait = 0.35f; }
    if (ammo == 0 && reload <= 0.0f) reload = 0.8f;
}

static void Restart(void) { for (int i = 0; i < MAX_TARGETS; i++) targets[i].active = false; score = shots = hits = streak = best = 0; ammo = MAGAZINE; clock = ROUND; endTimer = 0.0f; SpawnTarget(targets, T_RAIL, 18.0f); }

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f), t = (float)GetTime();
    if (clock > 0.0f)
    {
        clock -= dt;
        float spread = preview ? 15.0f : 28.0f;
        if ((spawnTimer -= dt) <= 0.0f) { SpawnTarget(targets, GetRandomValue(0, 5) == 0 ? T_FRIEND : T_POPUP, spread); spawnTimer = 0.55f; }
        if ((clayTimer -= dt) <= 0.0f) { SpawnTarget(targets, T_CLAY, spread); clayTimer = 3.0f; }
        UpdateTargets(targets, dt, t);
        if (reload > 0.0f && (reload -= dt) <= 0.0f) ammo = MAGAZINE;
        if (preview) Autoaim(dt);
        else
        {
            cursor = GetMousePosition();
            float edge = (cursor.x - 400.0f)/400.0f;       // the view turns when the cursor nears a side
            Vector3 look = { fabsf(edge) > 0.7f ? (edge - (edge > 0 ? 0.7f : -0.7f))*160.0f*dt : 0.0f, 0, 0 };
            look.x += (IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT))*70.0f*dt;
            UpdateCameraPro(&camera, (Vector3){ 0, (float)(IsKeyDown(KEY_D) - IsKeyDown(KEY_A))*4.0f*dt, 0 }, look, 0.0f);
            camera.position.x = Clamp(camera.position.x, -4.0f, 4.0f);
            if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && ammo > 0 && reload <= 0.0f) Shoot();
            if ((IsKeyPressed(KEY_R) || (ammo == 0 && IsMouseButtonPressed(MOUSE_BUTTON_LEFT))) && reload <= 0.0f && ammo < MAGAZINE) reload = 0.9f;
        }
    }
    else { endTimer += dt; if (preview ? endTimer > 1.5f : IsKeyPressed(KEY_ENTER)) Restart(); }
    recoil = fmaxf(recoil - dt*6.0f, 0.0f);
    for (int i = 0; i < 80; i++) if (sparks[i].ttl > 0) { sparks[i].ttl -= dt; sparks[i].vel.y -= 14.0f*dt; sparks[i].pos = Vector3Add(sparks[i].pos, Vector3Scale(sparks[i].vel, dt)); }
    for (int i = 0; i < 8; i++) tracers[i].ttl -= dt;
    for (int i = 0; i < 10; i++) popups[i].ttl -= dt;

    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 40, 50, 110, 255 }, (Color){ 250, 170, 110, 255 });
        BeginMode3D(camera);
            DrawPlane((Vector3){ 0, 0, -30 }, (Vector2){ 160, 120 }, (Color){ 74, 110, 60, 255 });
            for (int i = 0; i < 8; i++) DrawPlane((Vector3){ 0, 0.01f, -10.0f - i*4.0f }, (Vector2){ 60, 2 }, (Color){ 86, 128, 70, 255 });
            for (int i = 0; i < 3; i++) DrawCubeV((Vector3){ 0, 0.02f, -10.0f - i*8.0f }, (Vector3){ 60, 0.02f, 0.12f }, Fade(WHITE, 0.5f));
            for (int i = 0; i < 9; i++) DrawCubeV((Vector3){ -40.0f + i*10.0f, 1.2f, -36.0f }, (Vector3){ 10.0f, 2.4f + (i%3)*0.6f, 4.0f }, (Color){ 96, 74, 56, 255 });
            for (int i = -5; i <= 5; i++) DrawCubeV((Vector3){ i*4.0f, 0.5f, -8.0f }, (Vector3){ 0.2f, 1.0f, 0.2f }, (Color){ 120, 90, 60, 255 });
            DrawCubeV((Vector3){ 0, 0.9f, -8.0f }, (Vector3){ 44.0f, 0.12f, 0.12f }, (Color){ 120, 90, 60, 255 });
            DrawTargets(targets, t);
            for (int i = 0; i < 8; i++) if (tracers[i].ttl > 0) DrawLine3D(tracers[i].from, tracers[i].to, Fade(YELLOW, tracers[i].ttl*8.0f));
            for (int i = 0; i < 80; i++) if (sparks[i].ttl > 0) DrawCubeV(sparks[i].pos, (Vector3){ 0.14f, 0.14f, 0.14f }, Fade(sparks[i].color, sparks[i].ttl));
        EndMode3D();

        for (int i = 0; i < 10; i++) if (popups[i].ttl > 0)
            DrawText(TextFormat(popups[i].points > 0 ? "+%d" : "%d", popups[i].points), (int)popups[i].pos.x - 14, (int)(popups[i].pos.y - 30 + popups[i].ttl*30), 24, popups[i].points > 0 ? YELLOW : SKYBLUE);
        DrawRectangle(660 + (int)(recoil*10), 410 + (int)(recoil*14), 86, 60, (Color){ 40, 42, 50, 255 });          // the gun, seen from behind
        DrawRectangle(690 + (int)(recoil*10), 330 + (int)(recoil*14), 26, 120, (Color){ 58, 62, 74, 255 });
        DrawRectangle(696 + (int)(recoil*10), 330 + (int)(recoil*14), 8, 110, (Color){ 90, 96, 110, 255 });
        if (recoil > 0.6f) DrawCircleGradient((Vector2){ 703, 322 }, 26, Fade(YELLOW, 0.9f), BLANK);
        Color cc = (reload > 0.0f) ? GRAY : WHITE;
        DrawCircleLines((int)cursor.x, (int)cursor.y, 14, cc); DrawCircleLines((int)cursor.x, (int)cursor.y, 13, cc);
        DrawRectangle((int)cursor.x - 22, (int)cursor.y - 1, 12, 3, cc); DrawRectangle((int)cursor.x + 10, (int)cursor.y - 1, 12, 3, cc);
        DrawRectangle((int)cursor.x - 1, (int)cursor.y - 22, 3, 12, cc); DrawRectangle((int)cursor.x - 1, (int)cursor.y + 10, 3, 12, cc);

        DrawRectangle(0, 0, SCREEN_WIDTH, 38, Fade(BLACK, 0.5f));
        DrawText(TextFormat("Score %d", score), 12, 6, 26, WHITE);
        DrawText(TextFormat("%.0f s", fmaxf(clock, 0.0f)), 360, 6, 26, WHITE);
        for (int i = 0; i < MAGAZINE; i++) DrawRectangle(520 + i*16, 8, 10, 22, i < ammo ? GOLD : DARKGRAY);
        if (streak > 1) DrawText(TextFormat("x%d", 1 + streak/4), 680, 6, 26, ORANGE);
        if (reload > 0.0f) DrawText("RELOAD", (int)cursor.x - 40, (int)cursor.y + 28, 20, WHITE);
        if (!preview)
        {
            DrawRectangle(0, SCREEN_HEIGHT - 34, 640, 34, Fade(BLACK, 0.5f));
            DrawText("Mouse aims (edges turn) | click fires | R reloads | blue = friends", 10, SCREEN_HEIGHT - 28, 18, RAYWHITE);
        }
        if (clock <= 0.0f)
        {
            DrawRectangle(0, 150, SCREEN_WIDTH, 150, Fade(BLACK, 0.7f));
            DrawText(TextFormat("Final score %d", score), 400 - MeasureText(TextFormat("Final score %d", score), 44)/2, 165, 44, GOLD);
            const char *acc = TextFormat("Accuracy %d%%   best streak %d", shots ? hits*100/shots : 0, best);
            DrawText(acc, 400 - MeasureText(acc, 24)/2, 225, 24, WHITE);
            if (!preview) DrawText("Enter to play again", 400 - MeasureText("Enter to play again", 20)/2, 262, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: target range");
    SetRandomSeed(11);
    if (!preview) HideCursor();

    camera.position = (Vector3){ 0.0f, 1.7f, 0.0f };
    camera.target = (Vector3){ 0.0f, 1.7f, -10.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 60.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    Restart();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
