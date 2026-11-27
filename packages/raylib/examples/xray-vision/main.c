// X-ray vision: a heist floor plan where hidden gems and guards glow through walls, built on depth-test switches and face culling
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define WALL_HEIGHT 3.0f
#define GEM_COUNT 6
#define GUARD_COUNT 3
#define SCAN_RADIUS 9.0f

typedef struct Box { Vector3 center, size; } Box;
typedef struct Sheet { Vector2 a, b, inward; } Sheet;      // A one-sided outer wall: it faces into the building

static const Box inner[] = {        // Inner walls: solid boxes with doorways between them
    { { -3, 1.5f, -3.75f }, { 0.3f, 3, 4.5f } }, { { -3, 1.5f, 3.75f }, { 0.3f, 3, 4.5f } },
    { { 3, 1.5f, -4.5f }, { 0.3f, 3, 3.0f } },   { { 3, 1.5f, 3.0f }, { 0.3f, 3, 6.0f } },
    { { -6.75f, 1.5f, 0 }, { 4.5f, 3, 0.3f } },  { { 6.75f, 1.5f, 0 }, { 4.5f, 3, 0.3f } },
};
static const Sheet outer[4] = {
    { { -9, 6 }, { 9, 6 }, { 0, -1 } }, { { 9, -6 }, { -9, -6 }, { 0, 1 } },
    { { -9, -6 }, { -9, 6 }, { 1, 0 } }, { { 9, 6 }, { 9, -6 }, { -1, 0 } },
};
static const Vector2 route[] = { { -6, 3 }, { -4, 1 }, { -1.5f, 0.5f }, { 0, -2 }, { 1.5f, -1.5f }, { 5, -1.5f }, { 7, -4.5f }, { 5, -1.5f },
                                 { 1.5f, -1.5f }, { 0, 2 }, { -2, 1.2f }, { -4, 1 } };
static const Vector2 gemSpots[] = { { -7, -3.5f }, { -6.5f, 4.5f }, { 0, -4.5f }, { 6.5f, 3.5f }, { 7.5f, -4.5f }, { -1, 4.5f }, { 5, -2.5f }, { -7.5f, 2 } };
static const Vector2 patrols[GUARD_COUNT][2] = { { { -8, -2 }, { -8, -5 } }, { { 4.5f, 2 }, { 8, 5 } }, { { 0.5f, -5 }, { -1.5f, -3 } } };

static Camera3D camera = { 0 };
static Vector3 player = { -6, 0, 3 };
static Vector3 gems[GEM_COUNT];
static int spotIndex = 0, collected = 0, caught = 0, cullMode = 0;
static bool preview = false, xray = true, flash = false;
static float elapsed = 0, guardSpeed = 1.4f;
static Vector3 guards[GUARD_COUNT];

static bool OuterVisible(int i)     // Does the wall's inside face turn toward the camera, and does the culling mode keep it?
{
    Vector2 mid = Vector2Scale(Vector2Add(outer[i].a, outer[i].b), 0.5f);
    float facing = outer[i].inward.x*(camera.position.x - mid.x) + outer[i].inward.y*(camera.position.z - mid.y);
    return (cullMode == 0)? facing > 0 : (cullMode == 1)? facing < 0 : true;
}

static bool Hidden(Vector3 p)       // Does a wall stand between the camera and the point?
{
    Vector3 target = { p.x, p.y + 0.6f, p.z };
    Ray ray = { camera.position, Vector3Normalize(Vector3Subtract(target, camera.position)) };
    float dist = Vector3Distance(camera.position, target);
    for (int i = 0; i < 6; i++)
    {
        BoundingBox b = { Vector3Subtract(inner[i].center, Vector3Scale(inner[i].size, 0.5f)), Vector3Add(inner[i].center, Vector3Scale(inner[i].size, 0.5f)) };
        RayCollision c = GetRayCollisionBox(ray, b);
        if (c.hit && c.distance < dist) return true;
    }
    for (int i = 0; i < 4; i++)
    {
        if (!OuterVisible(i) && cullMode != 2) continue;
        Vector2 a = outer[i].a, b = outer[i].b;
        RayCollision c = GetRayCollisionQuad(ray, (Vector3){ a.x, 0, a.y }, (Vector3){ b.x, 0, b.y }, (Vector3){ b.x, WALL_HEIGHT, b.y }, (Vector3){ a.x, WALL_HEIGHT, a.y });
        if (c.hit && c.distance < dist) return true;
    }
    return false;
}

static void DrawGem(Vector3 p, Color c, float grow)
{
    rlPushMatrix();
        rlTranslatef(p.x, 0.8f + 0.12f*sinf(elapsed*3 + p.x), p.z);
        rlRotatef(elapsed*90, 0, 1, 0);
        rlRotatef(45, 1, 0, 1);
        DrawCubeV((Vector3){ 0, 0, 0 }, (Vector3){ 0.5f*grow, 0.5f*grow, 0.5f*grow }, c);
    rlPopMatrix();
}

static void DrawGuard(Vector3 p, Color c, float grow)
{
    DrawCapsule((Vector3){ p.x, 0.45f, p.z }, (Vector3){ p.x, 1.2f, p.z }, 0.42f*grow, 6, 10, c);
}

static void DrawWalls(void)
{
    for (int i = 0; i < 6; i++) DrawCubeV(inner[i].center, inner[i].size, (Color){ 96, 102, 130, 255 });
    // Outer walls are single quads wound to face inward; culling decides which of them you see
    rlSetCullFace((cullMode == 1)? RL_CULL_FACE_FRONT : RL_CULL_FACE_BACK);
    if (cullMode == 2) rlDisableBackfaceCulling();
    rlBegin(RL_QUADS);
    for (int i = 0; i < 4; i++)
    {
        Vector2 a = outer[i].a, b = outer[i].b;
        Vector2 n = { -(b.y - a.y), b.x - a.x };            // (B-A) x up: the side the quad faces
        if (n.x*outer[i].inward.x + n.y*outer[i].inward.y < 0) { Vector2 t = a; a = b; b = t; }
        rlColor4ub(150, 156, 190, 255); rlVertex3f(a.x, 0, a.y); rlVertex3f(b.x, 0, b.y);
        rlColor4ub(70, 76, 110, 255); rlVertex3f(b.x, WALL_HEIGHT, b.y); rlVertex3f(a.x, WALL_HEIGHT, a.y);
    }
    rlEnd();
    if (cullMode == 2) rlEnableBackfaceCulling();
    rlSetCullFace(RL_CULL_FACE_BACK);
}

static void Walk(Vector3 *p, Vector2 move)
{
    p->x = Clamp(p->x + move.x, -8.6f, 8.6f); p->z = Clamp(p->z + move.y, -5.6f, 5.6f);
    for (int i = 0; i < 6; i++)             // Push the player out of wall boxes
    {
        float hx = inner[i].size.x/2 + 0.4f, hz = inner[i].size.z/2 + 0.4f;
        float dx = p->x - inner[i].center.x, dz = p->z - inner[i].center.z;
        if (fabsf(dx) < hx && fabsf(dz) < hz)
        {
            if (hx - fabsf(dx) < hz - fabsf(dz)) p->x = inner[i].center.x + ((dx > 0)? hx : -hx);
            else p->z = inner[i].center.z + ((dz > 0)? hz : -hz);
        }
    }
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    elapsed += dt;
    if (preview)
    {
        // Autopilot: walk the route through the doorways, switching the culling mode now and then
        static int target = 1;
        Vector2 to = Vector2Subtract(route[target], (Vector2){ player.x, player.z });
        if (Vector2Length(to) < 0.2f) target = (target + 1)%12;
        else { Vector2 s = Vector2Scale(Vector2Normalize(to), 3.0f*dt); player.x += s.x; player.z += s.y; }
        cullMode = 0;
    }
    else
    {
        Vector2 m = { (float)(IsKeyDown(KEY_D) || IsKeyDown(KEY_RIGHT)) - (IsKeyDown(KEY_A) || IsKeyDown(KEY_LEFT)), (float)(IsKeyDown(KEY_S) || IsKeyDown(KEY_DOWN)) - (IsKeyDown(KEY_W) || IsKeyDown(KEY_UP)) };
        if (Vector2Length(m) > 0) Walk(&player, Vector2Scale(Vector2Normalize(m), 4.0f*dt));
        if (IsKeyPressed(KEY_X)) xray = !xray;
        if (IsKeyPressed(KEY_C)) cullMode = (cullMode + 1)%3;
    }
    for (int i = 0; i < GUARD_COUNT; i++)
    {
        Vector2 a = patrols[i][0], b = patrols[i][1];
        float len = Vector2Distance(a, b), s = fmodf(elapsed*guardSpeed + i*1.3f, 2*len), d = (s < len)? s : 2*len - s;
        Vector2 p = Vector2Lerp(a, b, d/len);
        guards[i] = (Vector3){ p.x, 0, p.y };
        if (!preview && Vector2Distance(p, (Vector2){ player.x, player.z }) < 0.9f) { player = (Vector3){ -6, 0, 3 }; caught++; flash = true; }
    }
    for (int i = 0; i < GEM_COUNT; i++)
        if (Vector2Distance((Vector2){ gems[i].x, gems[i].z }, (Vector2){ player.x, player.z }) < 0.8f)
        {
            collected++;
            Vector2 s = gemSpots[spotIndex++%8];
            gems[i] = (Vector3){ s.x, 0, s.y };
        }

    Vector3 want = { player.x*0.8f, 9.0f, player.z*0.6f + 8.5f };
    if (preview) want = (Vector3){ player.x*0.6f, 11.5f, player.z*0.4f + 8.5f };
    camera.position = Vector3Lerp(camera.position, want, 0.06f);
    camera.target = Vector3Lerp(camera.target, (Vector3){ player.x*0.8f, 0.5f, player.z*0.6f - 0.5f }, 0.06f);

    BeginDrawing();
        ClearBackground((Color){ 10, 12, 20, 255 });
        BeginMode3D(camera);
            DrawPlane((Vector3){ -6, 0, 0 }, (Vector2){ 6, 12 }, (Color){ 60, 54, 70, 255 });
            DrawPlane((Vector3){ 0, 0, 0 }, (Vector2){ 6, 12 }, (Color){ 52, 62, 70, 255 });
            DrawPlane((Vector3){ 6, 0, 0 }, (Vector2){ 6, 12 }, (Color){ 64, 58, 52, 255 });

            bool gemHidden[GEM_COUNT], guardHidden[GUARD_COUNT];
            for (int i = 0; i < GEM_COUNT; i++) { gemHidden[i] = Hidden(gems[i]); DrawGem(gems[i], (Color){ 90, 230, 255, 255 }, 1.0f); }
            for (int i = 0; i < GUARD_COUNT; i++) { guardHidden[i] = Hidden(guards[i]); DrawGuard(guards[i], (Color){ 240, 90, 80, 255 }, 1.0f); }
            DrawCapsule((Vector3){ player.x, 0.4f, player.z }, (Vector3){ player.x, 1.1f, player.z }, 0.35f, 6, 10, (Color){ 250, 220, 90, 255 });
            DrawWalls();         // Walls come after the actors, so they cover whatever stands behind them

            // X-ray pass: depth test off, so the silhouettes land on top of the walls
            rlDisableDepthTest();
            rlDisableDepthMask();
            BeginBlendMode(BLEND_ADDITIVE);
                for (int i = 0; i < GEM_COUNT && xray; i++)
                    if (gemHidden[i] && Vector3Distance(gems[i], player) < SCAN_RADIUS) { DrawGem(gems[i], (Color){ 40, 170, 230, 255 }, 1.5f); DrawGem(gems[i], (Color){ 120, 255, 255, 255 }, 1.0f); }
                for (int i = 0; i < GUARD_COUNT && xray; i++)
                    if (guardHidden[i] && Vector3Distance(guards[i], player) < SCAN_RADIUS) { DrawGuard(guards[i], (Color){ 150, 40, 30, 255 }, 1.35f); DrawGuard(guards[i], (Color){ 255, 120, 90, 255 }, 1.0f); }
                if (Hidden(player)) DrawCapsule((Vector3){ player.x, 0.4f, player.z }, (Vector3){ player.x, 1.1f, player.z }, 0.35f, 6, 10, (Color){ 200, 170, 40, 255 });
            EndBlendMode();
            rlEnableDepthMask();
            rlEnableDepthTest();
        EndMode3D();

        if (!preview)
        {
            const char *modes[3] = { "back faces culled: near wall vanishes", "front faces culled: far walls vanish", "culling off: sealed box" };
            DrawText("WASD / arrows: move  |  X: x-ray  |  C: culling mode  |  collect gems, dodge guards", 12, 12, 18, LIGHTGRAY);
            DrawText(TextFormat("Gems %d   Caught %d   X-ray %s   Culling: %s", collected, caught, xray? "on" : "off", modes[cullMode]), 12, SCREEN_HEIGHT - 28, 18, flash? ORANGE : GRAY);
        }
        else DrawText("X-RAY", 16, 12, 34, Fade(WHITE, 0.6f));
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: x-ray vision");
    camera.position = (Vector3){ -5, 9, 11 };
    camera.target = (Vector3){ -5, 0.5f, 2 };
    camera.up = (Vector3){ 0, 1, 0 };
    camera.fovy = 50.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    for (int i = 0; i < GEM_COUNT; i++) { Vector2 s = gemSpots[spotIndex++%8]; gems[i] = (Vector3){ s.x, 0, s.y }; }
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
