// Procedural city: a night skyline of generated boxes with generated window textures and a fly-through camera
#include "raylib.h"
#include "raymath.h"
#include "city.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define GRID 8                       // blocks per side
#define PITCH 20.0f                  // block 12 + street 8
#define MAX_BUILDINGS 200
#define TEXTURES 4
#define LAMP_GLOW 40
#define TRAFFIC 56

typedef struct Building { Model model; Vector3 roof; float height; } Building;

static bool preview = false, autopilot = true;
static Camera3D camera = { 0 };
static Shader shader = { 0 };
static Texture2D windows[TEXTURES], road = { 0 }, glow = { 0 };
static Model ground = { 0 };
static Building buildings[MAX_BUILDINGS];
static int buildingCount = 0;
static float yaw = 0.0f;
static int nodeX = GRID/2, nodeZ = GRID/2, fromX = GRID/2, fromZ = GRID/2 + 1;     // intersection the drone is heading for, and the last
static float Rand(float lo, float hi) { return lo + (hi - lo)*GetRandomValue(0, 10000)/10000.0f; }
static Vector3 Node(int ix, int iz) { return (Vector3){ (ix - GRID/2.0f)*PITCH, 0, (iz - GRID/2.0f)*PITCH }; }

static void Generate(void)
{
    for (int bx = 0; bx < GRID; bx++)
    {
        for (int bz = 0; bz < GRID; bz++)
        {
            Vector3 centre = { (bx - (GRID - 1)/2.0f)*PITCH, 0, (bz - (GRID - 1)/2.0f)*PITCH };
            float downtown = expf(-(centre.x*centre.x + centre.z*centre.z)/5000.0f);
            bool split = GetRandomValue(0, 2) > 0;
            int parts = split ? 2 : 1;
            float lot = 12.0f/parts;
            for (int i = 0; i < parts*parts && buildingCount < MAX_BUILDINGS; i++)
            {
                float inset = Rand(0.2f, 1.0f), w = lot - inset*2.0f, d = lot - inset*2.0f - Rand(0.0f, 1.0f);
                float h = 7.0f + 72.0f*downtown*Rand(0.3f, 1.0f) + Rand(0.0f, 9.0f);
                Vector3 corner = { centre.x - 6.0f + (i%parts)*lot + inset, 0, centre.z - 6.0f + (i/parts)*lot + inset };
                Building *b = &buildings[buildingCount++];
                b->model = MakeBox(corner, (Vector3){ w, h, d }, WINDOW_CELL_W*WINDOW_CELLS, WINDOW_CELL_H*WINDOW_CELLS, true);
                b->model.materials[0].shader = shader;
                b->model.materials[0].maps[MATERIAL_MAP_DIFFUSE].texture = windows[GetRandomValue(0, TEXTURES - 1)];
                b->roof = (Vector3){ corner.x + w/2, h, corner.z + d/2 };
                b->height = h;
            }
        }
    }
    float half = GRID*PITCH/2.0f + 20.0f;
    ground = MakeBox((Vector3){ -half, -0.3f, -half }, (Vector3){ half*2, 0.3f, half*2 }, 1.0f, 1.0f, false);
    // the road texture repeats once per block pitch: rewrite the top face's UVs
    float *uv = ground.meshes[0].texcoords;
    for (int k = 16; k < 20; k++) { float x = ground.meshes[0].vertices[k*3], z = ground.meshes[0].vertices[k*3 + 2]; uv[k*2] = (x + half)/PITCH + 0.0f; uv[k*2 + 1] = (z + half)/PITCH; }
    ground.materials[0].shader = shader;
    ground.materials[0].maps[MATERIAL_MAP_DIFFUSE].texture = road;
}

static void Autopilot(float dt, float t)
{
    Vector3 goal = Node(nodeX, nodeZ);
    Vector2 to = { goal.x - camera.position.x, goal.z - camera.position.z };
    if (Vector2Length(to) < 4.0f)
    {
        int options[4][2], n = 0;
        static const int dx[4] = { 1, -1, 0, 0 }, dz[4] = { 0, 0, 1, -1 };
        for (int d = 0; d < 4; d++)
        {
            int nx = nodeX + dx[d], nz = nodeZ + dz[d];
            if (nx < 0 || nz < 0 || nx > GRID || nz > GRID || (nx == fromX && nz == fromZ)) continue;
            options[n][0] = nx; options[n][1] = nz; n++;
        }
        int pick = GetRandomValue(0, n - 1);
        fromX = nodeX; fromZ = nodeZ; nodeX = options[pick][0]; nodeZ = options[pick][1];
        goal = Node(nodeX, nodeZ);
        to = (Vector2){ goal.x - camera.position.x, goal.z - camera.position.z };
    }
    float want = atan2f(to.x, to.y), diff = Wrap(want - yaw, -PI, PI);
    yaw += Clamp(diff, -2.4f*dt, 2.4f*dt);
    camera.position.x += sinf(yaw)*13.0f*dt;
    camera.position.z += cosf(yaw)*13.0f*dt;
    camera.position.y = Lerp(camera.position.y, 24.0f + 9.0f*sinf(t*0.35f), dt);
    camera.target = (Vector3){ camera.position.x + sinf(yaw), camera.position.y - 0.22f + 0.1f*sinf(t*0.5f), camera.position.z + cosf(yaw) };
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f), t = (float)GetTime();
    if (!preview)
    {
        float s = (IsKeyDown(KEY_LEFT_SHIFT) ? 40.0f : 16.0f)*dt;
        Vector3 move = { (float)(IsKeyDown(KEY_W) - IsKeyDown(KEY_S))*s, (float)(IsKeyDown(KEY_D) - IsKeyDown(KEY_A))*s, (float)(IsKeyDown(KEY_E) - IsKeyDown(KEY_Q))*s };
        Vector2 d = IsMouseButtonDown(MOUSE_BUTTON_LEFT) ? GetMouseDelta() : Vector2Zero();
        bool manual = move.x != 0 || move.y != 0 || move.z != 0 || d.x != 0 || d.y != 0;
        if (IsKeyPressed(KEY_C)) autopilot = !autopilot;
        else if (manual) autopilot = false;
        if (!autopilot)
        {
            UpdateCameraPro(&camera, move, (Vector3){ d.x*0.15f, d.y*0.15f, 0 }, 0.0f);
            if (camera.position.y < 2.0f) { camera.target.y += 2.0f - camera.position.y; camera.position.y = 2.0f; }
            yaw = atan2f(camera.target.x - camera.position.x, camera.target.z - camera.position.z);
        }
    }
    if (autopilot) Autopilot(dt, t);

    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 6, 6, 22, 255 }, (Color){ 60, 30, 70, 255 });
        BeginMode3D(camera);
            DrawSphere((Vector3){ camera.position.x - 300, 260, camera.position.z - 400 }, 16.0f, (Color){ 240, 240, 225, 255 });
            for (int i = 0; i < 90; i++)
                DrawCubeV(Vector3Add(camera.position, (Vector3){ 700.0f*cosf(i*2.4f)*cosf(0.2f + (i%7)*0.2f), 120.0f + (i*53)%400, 700.0f*sinf(i*2.4f)*cosf(0.2f + (i%7)*0.2f) }), (Vector3){ 2, 2, 2 }, Fade(WHITE, 0.7f));
            DrawModel(ground, Vector3Zero(), 1.0f, WHITE);
            for (int i = 0; i < buildingCount; i++) DrawModel(buildings[i].model, Vector3Zero(), 1.0f, WHITE);
            for (int i = 0; i < buildingCount; i++)
            {
                if (buildings[i].height < 36.0f) continue;       // beacons on the tallest roofs
                DrawCylinderEx(buildings[i].roof, Vector3Add(buildings[i].roof, (Vector3){ 0, 5, 0 }), 0.15f, 0.05f, 5, GRAY);
                if (sinf(t*2.5f + i) > 0.0f) DrawSphere(Vector3Add(buildings[i].roof, (Vector3){ 0, 5.1f, 0 }), 0.4f, RED);
            }
            // Traffic: pairs of lights sliding along the street centre lines, white towards you, red away
            for (int i = 0; i < TRAFFIC; i++)
            {
                float lane = (i%(GRID + 1) - GRID/2.0f)*PITCH, span = GRID*PITCH + 40.0f;
                float dir = (i&1) ? 1.0f : -1.0f, pos = fmodf(t*(7.0f + (i%5)*1.5f)*dir + i*37.0f, span);
                if (pos < 0) pos += span;
                pos -= span/2.0f;
                float side = (i&1) ? 1.4f : -1.4f;
                Vector3 p = (i%2 == 0 && i%4 < 2) ? (Vector3){ pos, 0.5f, lane + side } : (Vector3){ lane + side, 0.5f, pos };
                DrawCubeV(p, (Vector3){ 1.4f, 0.6f, 1.4f }, (dir > 0) ? (Color){ 255, 70, 60, 255 } : (Color){ 255, 250, 220, 255 });
            }
            BeginBlendMode(BLEND_ADDITIVE);
                for (int i = 0; i < LAMP_GLOW; i++)
                {
                    Vector3 n = Node(1 + (i*3)%(GRID - 1), 1 + (i*5)%(GRID - 1));
                    DrawBillboard(camera, glow, (Vector3){ n.x, 4.0f, n.z }, 7.0f, Fade((Color){ 255, 190, 110, 255 }, 0.5f));
                }
            EndBlendMode();
        EndMode3D();
        if (!preview) DrawRectangle(0, 0, SCREEN_WIDTH, 36, Fade(BLACK, 0.55f));
        if (!preview) DrawText(autopilot ? "Autopilot | WASD + drag take over, Q/E down/up, Shift fast" : "WASD fly, drag look, Q/E down/up, Shift fast | C autopilot", 12, 10, 20, LIGHTGRAY);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: procedural city");
    SetRandomSeed(808);

    camera.position = Vector3Add(Node(GRID/2, GRID/2 + 1), (Vector3){ 0, 24, 0 });
    camera.target = Vector3Add(camera.position, (Vector3){ 0, 0, -1 });
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 70.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    yaw = PI;

    shader = LoadShader("night.vs.glsl", "night.fs.glsl");
    windows[0] = MakeWindowTexture(1, 0.45f, 0.8f, (Color){ 30, 32, 46, 255 });
    windows[1] = MakeWindowTexture(2, 0.30f, 0.4f, (Color){ 36, 30, 44, 255 });
    windows[2] = MakeWindowTexture(3, 0.65f, 0.9f, (Color){ 26, 34, 44, 255 });
    windows[3] = MakeWindowTexture(4, 0.20f, 0.2f, (Color){ 34, 36, 40, 255 });
    road = MakeRoadTexture();
    Image g = GenImageColor(64, 64, BLANK);
    ImageDrawCircleGradient(&g, (Vector2){ 32, 32 }, 31.0f, WHITE, BLANK);
    glow = LoadTextureFromImage(g);
    UnloadImage(g);
    Generate();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < buildingCount; i++) UnloadModel(buildings[i].model);
    UnloadModel(ground);
    for (int i = 0; i < TEXTURES; i++) UnloadTexture(windows[i]);
    UnloadTexture(road);
    UnloadTexture(glow);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
