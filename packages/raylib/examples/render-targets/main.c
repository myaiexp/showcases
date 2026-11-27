// Render targets: a wall of monitors, each showing a live camera drawn into its own render texture
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"
#include "world.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define FEEDS 6
#define FEED_W 256
#define FEED_H 192

typedef struct Feed {
    RenderTexture2D target;
    Camera3D camera;
    const char *name;
    Vector3 center;         // Where its monitor hangs
    int frames;
} Feed;

static Feed feeds[FEEDS];
static Camera3D view = { 0 };
static bool preview = false;
static int focus = -1;
static float elapsed = 0, orbit = 0, tilt = 0.0f;
static int refresh = 0;

static Camera3D MakeCamera(Vector3 position, Vector3 target, float fovy)
{
    return (Camera3D){ position, target, { 0, 1, 0 }, fovy, CAMERA_PERSPECTIVE };
}

// Each feed's camera follows its own rule
static void AimCameras(float t)
{
    Vector3 car = CarPosition(t), heading = CarHeading(t);
    feeds[0].camera = MakeCamera((Vector3){ 0.01f, 8.0f, 0 }, (Vector3){ 0, 0, 0 }, 42);
    feeds[1].camera = MakeCamera((Vector3){ 5.5f, 1.8f, 5.5f }, (Vector3){ 0, 0.6f, 0 }, 40);
    feeds[2].camera = MakeCamera((Vector3){ 5.5f*cosf(t*0.3f), 3.2f, 5.5f*sinf(t*0.3f) }, (Vector3){ 0, 0.8f, 0 }, 40);
    feeds[3].camera = MakeCamera((Vector3){ car.x + heading.x*0.1f, car.y + 0.3f, car.z + heading.z*0.1f }, (Vector3){ car.x + heading.x*3, 0.25f, car.z + heading.z*3 }, 75);
    feeds[4].camera = MakeCamera((Vector3){ -5.0f, 2.2f, -3.5f }, BallPosition(t), 28);
    feeds[5].camera = MakeCamera((Vector3){ 0.6f, 0.35f, 4.4f }, (Vector3){ 0, 1.1f, 0 }, 95);
}

static void RenderFeed(int i, float t)
{
    Feed *f = &feeds[i];
    BeginTextureMode(f->target);
        ClearBackground((Color){ 10, 14, 22, 255 });
        BeginMode3D(f->camera);
            DrawWorld(t);
        EndMode3D();
        for (int y = 0; y < FEED_H; y += 4) DrawRectangle(0, y, FEED_W, 1, Fade(BLACK, 0.18f));      // Scan lines
        DrawText(TextFormat("CAM %d  %s", i + 1, f->name), 8, 6, 20, Fade(WHITE, 0.9f));
        if (((int)(t*1.5f) + i)%2) DrawCircle(FEED_W - 18, 16, 6, RED);
        DrawText(TextFormat("%05d", f->frames++), FEED_W - 70, FEED_H - 20, 16, Fade(WHITE, 0.7f));
    EndTextureMode();
}

// A texture on a quad in 3D: raw vertices, with v flipped because render textures are upside down
static void DrawScreen(const Feed *f)
{
    Vector3 c = f->center;
    float hw = 1.5f, hh = 1.125f;
    DrawCube((Vector3){ c.x, c.y, c.z - 0.12f }, hw*2 + 0.35f, hh*2 + 0.35f, 0.2f, (Color){ 24, 26, 34, 255 });
    rlSetTexture(f->target.texture.id);
    rlBegin(RL_QUADS);
        rlColor4ub(255, 255, 255, 255);
        rlTexCoord2f(0, 0); rlVertex3f(c.x - hw, c.y - hh, c.z);
        rlTexCoord2f(1, 0); rlVertex3f(c.x + hw, c.y - hh, c.z);
        rlTexCoord2f(1, 1); rlVertex3f(c.x + hw, c.y + hh, c.z);
        rlTexCoord2f(0, 1); rlVertex3f(c.x - hw, c.y + hh, c.z);
    rlEnd();
    rlSetTexture(0);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    elapsed += dt;
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        int phase = ((int)(elapsed/3.5f))%4;        // Overview, then three close-ups
        focus = (phase == 0)? -1 : (int[]){ -1, 0, 3, 5 }[phase];
        orbit = 0.25f*sinf(elapsed*0.4f);
    }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT) && focus < 0) { orbit = Clamp(orbit - GetMouseDelta().x*0.004f, -0.8f, 0.8f); tilt = Clamp(tilt + GetMouseDelta().y*0.004f, -0.4f, 0.5f); }
        for (int k = 0; k < FEEDS; k++) if (IsKeyPressed(KEY_ONE + k)) focus = (focus == k)? -1 : k;
        if (IsKeyPressed(KEY_ESCAPE) || IsKeyPressed(KEY_SPACE)) focus = -1;
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT) && Vector2Length(GetMouseDelta()) < 3.0f)
        {
            Ray ray = GetScreenToWorldRay(mouse, view);
            for (int k = 0; k < FEEDS; k++)
            {
                Vector3 c = feeds[k].center;
                RayCollision hit = GetRayCollisionQuad(ray, (Vector3){ c.x - 1.5f, c.y - 1.125f, c.z }, (Vector3){ c.x + 1.5f, c.y - 1.125f, c.z }, (Vector3){ c.x + 1.5f, c.y + 1.125f, c.z }, (Vector3){ c.x - 1.5f, c.y + 1.125f, c.z });
                if (hit.hit) focus = (focus == k)? -1 : k;
            }
        }
    }

    // The camera glides to the overview, or up to a monitor
    Vector3 wantPos = { 8.0f*sinf(orbit), 4.2f + tilt*6, 8.5f*cosf(orbit) + 1.0f }, wantTarget = { 0, 2.6f, -4 };
    if (focus >= 0) { Vector3 c = feeds[focus].center; wantPos = (Vector3){ c.x, c.y + 2.2f, c.z + 4.6f }; wantTarget = c; }
    view.position = Vector3Lerp(view.position, wantPos, 0.07f);
    view.target = Vector3Lerp(view.target, wantTarget, 0.07f);

    // Two feeds refresh per frame in turn, like a security desk cycling its cameras
    AimCameras(elapsed);
    for (int k = 0; k < 2; k++) RenderFeed((refresh + k)%FEEDS, elapsed);
    refresh = (refresh + 2)%FEEDS;

    BeginDrawing();
        ClearBackground((Color){ 14, 14, 20, 255 });
        BeginMode3D(view);
            DrawPlane((Vector3){ 0, -0.2f, 0 }, (Vector2){ 40, 40 }, (Color){ 26, 28, 38, 255 });
            DrawCube((Vector3){ 0, 3.4f, -4.4f }, 12, 8, 0.2f, (Color){ 34, 36, 50, 255 });
            for (int i = 0; i < FEEDS; i++) DrawScreen(&feeds[i]);
            DrawWorld(elapsed);
            // A glow under each screen
            BeginBlendMode(BLEND_ADDITIVE);
                for (int i = 0; i < FEEDS; i++) DrawCube((Vector3){ feeds[i].center.x, feeds[i].center.y - 1.4f, -4.28f }, 2.6f, 0.05f, 0.05f, Fade(SKYBLUE, 0.35f));
            EndBlendMode();
        EndMode3D();

        if (!preview)
        {
            DrawText("Click a monitor or press 1-6 to zoom in  |  Space: back  |  Drag: look around", 12, 12, 18, LIGHTGRAY);
            DrawText(focus >= 0? TextFormat("CAM %d: %s  (a %dx%d render texture, redrawn every third frame)", focus + 1, feeds[focus].name, FEED_W, FEED_H) : "Six cameras, six RenderTexture2D targets, one scene", 12, SCREEN_HEIGHT - 28, 18, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: render targets");
    WorldInit();
    const char *names[FEEDS] = { "ROOF", "GATE", "ORBIT", "CAR", "TRACK", "LOW" };
    for (int i = 0; i < FEEDS; i++)
    {
        feeds[i].target = LoadRenderTexture(FEED_W, FEED_H);
        feeds[i].name = names[i];
        feeds[i].center = (Vector3){ -3.3f + (i%3)*3.3f, (i/3)? 2.0f : 4.6f, -4.2f };
    }
    view = MakeCamera((Vector3){ 0, 4.2f, 9.5f }, (Vector3){ 0, 2.6f, -4 }, 45);
    AimCameras(0);
    for (int i = 0; i < FEEDS; i++) RenderFeed(i, 0);
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    for (int i = 0; i < FEEDS; i++) UnloadRenderTexture(feeds[i].target);
    WorldUnload();
    CloseWindow();
    return 0;
}
