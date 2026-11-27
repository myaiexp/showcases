// Billboard forest: hundreds of code-drawn tree sprites as billboards around a billboard-particle campfire
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"
#include "sprites.h"
#include <stdlib.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define PLANTS 380
#define PARTS 70
#define FLIES 18
#define EDGE 58.0f

typedef struct Plant { Vector3 pos; int kind; float w, h; float key; } Plant;
typedef struct Part { Vector3 pos, vel; float life, age; bool smoke; } Part;

static bool preview = false;
static Camera3D camera = { 0 };
static Texture2D sheet = { 0 }, glow = { 0 };
static Plant plants[PLANTS];
static Part parts[PARTS];
static float bob = 0.0f, walkAngle = 0.0f;
static const Vector3 fire = { 0.0f, 0.0f, 0.0f };

static int ByDistance(const void *a, const void *b)
{
    float d = ((const Plant *)b)->key - ((const Plant *)a)->key;     // far to near
    return (d > 0) - (d < 0);
}

static float Rand(float lo, float hi) { return lo + (hi - lo)*GetRandomValue(0, 10000)/10000.0f; }

static void Spawn(Part *p)
{
    bool smoke = GetRandomValue(0, 4) == 0;
    p->pos = (Vector3){ Rand(-0.35f, 0.35f), 0.4f, Rand(-0.35f, 0.35f) };
    p->vel = (Vector3){ Rand(-0.3f, 0.3f), smoke ? Rand(1.0f, 1.6f) : Rand(1.6f, 2.8f), Rand(-0.3f, 0.3f) };
    p->life = smoke ? Rand(2.0f, 3.2f) : Rand(0.7f, 1.3f);
    p->age = 0.0f;
    p->smoke = smoke;
}

// Ambient moonlight, a warm pool around the fire, and fog with distance
static Color Lit(Vector3 p, float eyeDist)
{
    float fireD = Vector3DistanceSqr(p, fire);
    float glowAmt = 1.4f/(1.0f + fireD*0.035f);
    float fog = 0.35f + 0.65f*expf(-eyeDist/42.0f);
    float r = (0.42f + glowAmt*1.0f)*fog, g = (0.52f + glowAmt*0.55f)*fog, b = (0.78f + glowAmt*0.22f)*fog;
    return (Color){ (unsigned char)(Clamp(r, 0, 1)*255), (unsigned char)(Clamp(g, 0, 1)*255), (unsigned char)(Clamp(b, 0, 1)*255), 255 };
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f), t = (float)GetTime();
    Vector3 before = camera.position;

    if (preview)
    {
        walkAngle += dt*0.28f;
        float r = 13.0f + 3.0f*sinf(walkAngle*1.7f);
        camera.position = (Vector3){ r*cosf(walkAngle), 1.7f, r*sinf(walkAngle) };
        Vector3 tangent = { -sinf(walkAngle), 0, cosf(walkAngle) };
        camera.target = Vector3Add((Vector3){ 0, 1.6f, 0 }, Vector3Scale(tangent, 9.0f*sinf(walkAngle*2.3f)));
    }
    else
    {
        float speed = (IsKeyDown(KEY_LEFT_SHIFT) ? 9.0f : 4.5f)*dt;
        Vector3 move = { (float)(IsKeyDown(KEY_W) - IsKeyDown(KEY_S))*speed, (float)(IsKeyDown(KEY_D) - IsKeyDown(KEY_A))*speed, 0 };
        Vector3 look = { 0 };
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { Vector2 d = GetMouseDelta(); look = (Vector3){ d.x*0.15f, d.y*0.15f, 0 }; }
        look.x += (IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT))*90.0f*dt;
        UpdateCameraPro(&camera, move, look, 0.0f);
        Vector3 push = { 0 };
        for (int i = 0; i < PLANTS; i++)
        {
            if (plants[i].kind == 4 || plants[i].kind == 3) continue;
            Vector3 away = Vector3Subtract(camera.position, plants[i].pos); away.y = 0;
            float d = Vector3Length(away);
            if (d < 0.9f && d > 0.001f) push = Vector3Add(push, Vector3Scale(away, (0.9f - d)/d));
        }
        float fd = Vector3Length(camera.position);
        if (fd < 1.4f) push = Vector3Add(push, Vector3Scale(camera.position, (1.4f - fd)/fmaxf(fd, 0.01f)));
        if (fd > EDGE) push = Vector3Add(push, Vector3Scale(camera.position, (EDGE - fd)/fd));
        camera.position = Vector3Add(camera.position, push); camera.target = Vector3Add(camera.target, push);
        float moved = Vector3Distance(camera.position, before);
        if (moved > 0.0001f) bob += moved*2.2f;
        float lift = 1.7f + 0.06f*sinf(bob) - camera.position.y;
        camera.position.y += lift; camera.target.y += lift;
    }

    for (int i = 0; i < PARTS; i++)
    {
        Part *p = &parts[i];
        p->age += dt;
        p->pos = Vector3Add(p->pos, Vector3Scale(p->vel, dt));
        p->vel.x += sinf(t*3.0f + i)*dt*0.8f;
        if (p->age >= p->life) Spawn(p);
    }

    for (int i = 0; i < PLANTS; i++) plants[i].key = Vector3DistanceSqr(plants[i].pos, camera.position);
    qsort(plants, PLANTS, sizeof(Plant), ByDistance);

    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 6, 10, 28, 255 }, (Color){ 34, 40, 70, 255 });
        BeginMode3D(camera);
            DrawPlane((Vector3){ 0, 0, 0 }, (Vector2){ 260, 260 }, (Color){ 16, 30, 24, 255 });
            DrawCircle3D((Vector3){ 0, 0.02f, 0 }, 5.0f, (Vector3){ 1, 0, 0 }, 90.0f, Fade(ORANGE, 0.25f));
            for (int i = 0; i < 8; i++)
            {
                float a = i*PI/4;
                DrawSphere((Vector3){ 1.1f*cosf(a), 0.18f, 1.1f*sinf(a) }, 0.26f, (Color){ 110, 106, 100, 255 });
            }
            DrawCylinderEx((Vector3){ -0.9f, 0.15f, -0.6f }, (Vector3){ 0.9f, 0.55f, 0.6f }, 0.16f, 0.14f, 8, (Color){ 90, 58, 34, 255 });
            DrawCylinderEx((Vector3){ 0.9f, 0.15f, -0.6f }, (Vector3){ -0.9f, 0.55f, 0.6f }, 0.16f, 0.14f, 8, (Color){ 74, 48, 30, 255 });

            for (int i = 0; i < PLANTS; i++)
            {
                const Plant *p = &plants[i];
                Rectangle src = { (float)p->kind*CELL_W, 0, (p->pos.x > 0 ? CELL_W : -CELL_W), CELL_H };   // mirror half of them
                DrawBillboardRec(camera, sheet, src, (Vector3){ p->pos.x, p->h/2, p->pos.z }, (Vector2){ p->w, p->h }, Lit(p->pos, sqrtf(p->key)));
            }

            rlDisableDepthMask();
            BeginBlendMode(BLEND_ADDITIVE);
                DrawBillboard(camera, glow, (Vector3){ 0, 1.0f, 0 }, 6.0f + 0.5f*sinf(t*9.0f), Fade((Color){ 255, 120, 40, 255 }, 0.16f));
                for (int i = 0; i < PARTS; i++)
                {
                    const Part *p = &parts[i];
                    if (p->smoke) continue;
                    float k = p->age/p->life;
                    Color c = k < 0.4f ? Fade((Color){ 255, 200, 90, 255 }, 0.4f) : Fade((Color){ 255, (unsigned char)(140 - 100*k), 30, 255 }, 0.5f*(1.0f - k));
                    DrawBillboard(camera, glow, p->pos, 1.3f*(1.0f - 0.7f*k), c);
                }
                for (int i = 0; i < FLIES; i++)
                {
                    Vector3 f = { 14.0f*cosf(i*1.7f + t*0.13f*(1 + i%3)), 1.2f + 1.5f*sinf(t*0.7f + i), 14.0f*sinf(i*2.3f + t*0.1f) };
                    DrawBillboard(camera, glow, f, 0.5f, Fade((Color){ 200, 255, 120, 255 }, 0.5f + 0.5f*sinf(t*4.0f + i*3.0f)));
                }
            EndBlendMode();
            for (int i = 0; i < PARTS; i++)
            {
                const Part *p = &parts[i];
                if (!p->smoke) continue;
                float k = p->age/p->life;
                DrawBillboard(camera, glow, p->pos, 1.2f + 2.4f*k, Fade((Color){ 90, 90, 100, 255 }, 0.3f*(1.0f - k)));
            }
            rlEnableDepthMask();
        EndMode3D();

        if (!preview) DrawText("WASD walk, Shift run, drag or arrows look", 12, 10, 20, LIGHTGRAY);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: billboard forest");
    SetRandomSeed(2024);

    camera.position = (Vector3){ 0.0f, 1.7f, 11.0f };
    camera.target = (Vector3){ 0.0f, 1.5f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 62.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    sheet = MakeSheet();
    glow = MakeGlow();

    for (int i = 0; i < PLANTS; i++)
    {
        float a = Rand(0, 2*PI), r = 4.5f + Rand(0, 1)*(EDGE + 14.0f - 4.5f);
        int kind = GetRandomValue(0, 9); kind = kind < 3 ? 0 : kind < 5 ? 1 : kind < 6 ? 2 : kind < 8 ? 3 : 4;
        float h = (kind == 0 ? Rand(7, 11) : kind == 1 ? Rand(6, 8) : kind == 2 ? Rand(6, 9) : kind == 3 ? Rand(1.2f, 2.0f) : Rand(0.7f, 1.2f));
        plants[i] = (Plant){ { r*cosf(a), 0, r*sinf(a) }, kind, h*CELL_W/CELL_H*(kind == 3 ? 1.6f : 1.0f), h, 0 };
    }
    for (int i = 0; i < PARTS; i++) { Spawn(&parts[i]); parts[i].age = parts[i].life*i/PARTS; }

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadTexture(sheet);
    UnloadTexture(glow);
    CloseWindow();
    return 0;
}
