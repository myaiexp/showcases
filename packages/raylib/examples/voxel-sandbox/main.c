// Voxel sandbox: a small block world drawn with DrawCubeV, edited by picking blocks with GetRayCollisionBox
#include "raylib.h"
#include "raymath.h"
#include <stdlib.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define WX 16
#define WY 10
#define WZ 16

static const Color palette[8] = { BLANK, { 96, 176, 72, 255 }, { 140, 100, 66, 255 }, { 132, 136, 144, 255 }, { 228, 210, 152, 255 },
                                  { 122, 84, 50, 255 }, { 52, 138, 64, 255 }, { 184, 68, 60, 255 } };
static const char *blockNames[8] = { "", "grass", "dirt", "stone", "sand", "wood", "leaves", "brick" };

typedef struct Pick { bool hit; int x, y, z; Vector3 normal; } Pick;

static bool preview = false;
static Camera3D camera = { 0 };
static Shader shader = { 0 };
static unsigned char world[WX][WY][WZ];
static int held = 7;
static float yaw = 0.7f, pitch = 0.6f, distance = 31.0f;
static Vector2 pressAt = { 0 }, aim = { 0 };
static float autoTimer = 0.0f;
static int autoStep = 0;
static int blockCount = 0;

static bool InWorld(int x, int y, int z) { return x >= 0 && y >= 0 && z >= 0 && x < WX && y < WY && z < WZ; }
static bool Filled(int x, int y, int z) { return InWorld(x, y, z) && world[x][y][z] != 0; }

static void Tree(int x, int z, int top)
{
    for (int y = top; y < top + 3 && y < WY; y++) world[x][y][z] = 5;
    for (int dx = -2; dx <= 2; dx++) for (int dz = -2; dz <= 2; dz++) for (int dy = 0; dy < 2; dy++)
    {
        int lx = x + dx, ly = top + 2 + dy, lz = z + dz;
        if (InWorld(lx, ly, lz) && !world[lx][ly][lz] && abs(dx) + abs(dz) + dy < 4) world[lx][ly][lz] = 6;
    }
}

static void Generate(void)
{
    for (int x = 0; x < WX; x++) for (int y = 0; y < WY; y++) for (int z = 0; z < WZ; z++) world[x][y][z] = 0;
    for (int x = 0; x < WX; x++) for (int z = 0; z < WZ; z++)
    {
        int h = 3 + (int)(1.6f*sinf(x*0.45f)*cosf(z*0.38f) + 1.2f*sinf(x*0.17f + z*0.23f) + 0.5f*sinf((x + z)*0.9f));
        for (int y = 0; y <= h; y++) world[x][y][z] = (y == h) ? (h <= 2 ? 4 : 1) : (y >= h - 1 ? 2 : 3);
    }
    Tree(4, 5, 4); Tree(11, 10, 4); Tree(12, 3, 4);
}

static Pick PickBlock(Ray ray)
{
    Pick best = { 0 };
    float nearest = 1e9f;
    for (int x = 0; x < WX; x++) for (int y = 0; y < WY; y++) for (int z = 0; z < WZ; z++)
    {
        if (!world[x][y][z]) continue;
        BoundingBox box = { { x - 0.5f, y - 0.5f, z - 0.5f }, { x + 0.5f, y + 0.5f, z + 0.5f } };
        RayCollision hit = GetRayCollisionBox(ray, box);
        if (hit.hit && hit.distance < nearest) { nearest = hit.distance; best = (Pick){ true, x, y, z, hit.normal }; }
    }
    return best;
}

static void Place(Pick p)
{
    int x = p.x + (int)p.normal.x, y = p.y + (int)p.normal.y, z = p.z + (int)p.normal.z;
    if (InWorld(x, y, z) && !world[x][y][z]) world[x][y][z] = (unsigned char)held;
}

static void Remove(Pick p) { if (p.y > 0) world[p.x][p.y][p.z] = 0; }

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), t = (float)GetTime();
    Vector2 mouse = GetMousePosition();
    bool place = false, remove = false;

    if (preview)
    {
        yaw += dt*0.2f;
        // A scripted cursor wanders over the world: it builds a wall of blocks, then digs it out again
        aim = (Vector2){ 400.0f + 170.0f*sinf(t*0.9f), 250.0f + 70.0f*sinf(t*1.7f + 1.0f) };
        mouse = aim;
        autoTimer += dt;
        if (autoTimer > 0.3f)
        {
            autoTimer = 0.0f; autoStep++;
            held = 1 + autoStep/6%7;
            if ((autoStep/24)%2 == 0) place = true; else remove = true;
        }
    }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT))
        {
            Vector2 d = GetMouseDelta();
            yaw -= d.x*0.008f;
            pitch = Clamp(pitch + d.y*0.008f, 0.1f, 1.45f);
        }
        yaw += (IsKeyDown(KEY_LEFT) - IsKeyDown(KEY_RIGHT))*1.6f*dt;
        distance = Clamp(distance - GetMouseWheelMove()*1.5f, 12.0f, 48.0f);
        for (int k = 0; k < 7; k++) if (IsKeyPressed(KEY_ONE + k)) held = k + 1;
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) pressAt = mouse;
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT) && Vector2Distance(pressAt, mouse) < 5.0f)
        {
            if (IsKeyDown(KEY_LEFT_SHIFT) || IsKeyDown(KEY_X)) remove = true; else place = true;
        }
        if (IsMouseButtonPressed(MOUSE_BUTTON_RIGHT)) remove = true;
        if (IsKeyPressed(KEY_R)) Generate();
    }
    camera.position = (Vector3){ WX/2.0f + distance*cosf(pitch)*sinf(yaw), 2.0f + distance*sinf(pitch), WZ/2.0f + distance*cosf(pitch)*cosf(yaw) };

    Pick pick = PickBlock(GetScreenToWorldRay(mouse, camera));
    if (pick.hit && place) Place(pick);
    if (pick.hit && remove) Remove(pick);

    blockCount = 0;
    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 96, 150, 222, 255 }, (Color){ 214, 232, 244, 255 });
        BeginMode3D(camera);
            BeginShaderMode(shader);
                for (int x = 0; x < WX; x++) for (int y = 0; y < WY; y++) for (int z = 0; z < WZ; z++)
                {
                    if (!world[x][y][z]) continue;
                    bool exposed = !Filled(x + 1, y, z) || !Filled(x - 1, y, z) || !Filled(x, y + 1, z) || !Filled(x, y - 1, z)
                                   || !Filled(x, y, z + 1) || !Filled(x, y, z - 1);
                    if (!exposed) continue;
                    DrawCubeV((Vector3){ (float)x, (float)y, (float)z }, Vector3One(), palette[world[x][y][z]]);
                    blockCount++;
                }
            EndShaderMode();
            if (pick.hit)
            {
                DrawCubeWiresV((Vector3){ (float)pick.x, (float)pick.y, (float)pick.z }, (Vector3){ 1.03f, 1.03f, 1.03f }, WHITE);
                Vector3 ghost = { pick.x + pick.normal.x, pick.y + pick.normal.y, pick.z + pick.normal.z };
                DrawCubeWiresV(ghost, Vector3One(), Fade(palette[held], 0.9f));
            }
        EndMode3D();

        if (preview) { DrawCircleLines((int)mouse.x, (int)mouse.y, 9, WHITE); DrawCircleV(mouse, 3.0f, WHITE); }
        if (!preview)
        {
            DrawRectangle(0, 0, SCREEN_WIDTH, 62, Fade(BLACK, 0.45f));
            DrawRectangle(0, SCREEN_HEIGHT - 62, SCREEN_WIDTH, 62, Fade(BLACK, 0.45f));
            DrawText("Click place | right-click or Shift+click remove", 12, 10, 20, RAYWHITE);
            DrawText("Drag/arrows orbit | wheel zoom | 1-7 block | R reset", 12, 34, 20, RAYWHITE);
            for (int k = 0; k < 7; k++)
            {
                Rectangle r = { 12.0f + k*46, SCREEN_HEIGHT - 52.0f, 40, 40 };
                DrawRectangleRec(r, palette[k + 1]);
                DrawRectangleLinesEx(r, k + 1 == held ? 4.0f : 1.0f, k + 1 == held ? WHITE : DARKGRAY);
                DrawText(TextFormat("%d", k + 1), (int)r.x + 4, (int)r.y + 2, 16, BLACK);
            }
            DrawText(TextFormat("%s   %d blocks drawn", blockNames[held], blockCount), 12 + 7*46 + 8, SCREEN_HEIGHT - 42, 20, RAYWHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: voxel sandbox");

    camera.target = (Vector3){ WX/2.0f, 2.0f, WZ/2.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 40.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    shader = LoadShader("voxel.vs.glsl", "voxel.fs.glsl");
    Generate();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadShader(shader);
    CloseWindow();
    return 0;
}
