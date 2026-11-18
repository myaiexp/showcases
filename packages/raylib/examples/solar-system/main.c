// Solar system: planets and moons on chained matrix orbits, drawn with DrawModelEx, with trails and screen labels
#include "raylib.h"
#include "raymath.h"
#include "bodies.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define TRAIL 90
#define STARS 220

static bool preview = false;
static Camera3D camera = { 0 };
static Shader shader = { 0 };
static Model sphere = { 0 };
static Texture2D textures[BODY_COUNT] = { 0 };
static Vector3 positions[BODY_COUNT];
static Vector3 trail[BODY_COUNT][TRAIL];
static int trailHead = 0;
static Vector3 stars[STARS];
static float days = 0.0f, rate = 30.0f;      // simulated days, and days per real second
static bool paused = false;
static int focus = -1;                         // -1 views the whole system
static Vector3 target = { 0 };
static float yaw = 0.5f, pitch = 0.6f, distance = 72.0f, distanceGoal = 72.0f;
static int emissiveLoc = -1;

// Each body's matrix is its own orbit (translate out, then turn) multiplied by its parent's
static void ComputePositions(void)
{
    Matrix world[BODY_COUNT];
    for (int i = 0; i < BODY_COUNT; i++)
    {
        const Body *b = &bodies[i];
        float angle = b->phase + 2.0f*PI*days/b->period;
        Matrix local = MatrixMultiply(MatrixTranslate(b->orbit, 0.0f, 0.0f), MatrixRotateY(-angle));
        world[i] = (b->parent < 0) ? local : MatrixMultiply(local, world[b->parent]);
        positions[i] = Vector3Transform(Vector3Zero(), world[i]);
    }
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (preview) { rate = 60.0f; yaw += dt*0.15f; pitch = 0.65f + 0.1f*sinf((float)GetTime()*0.3f); }
    else
    {
        if (IsKeyPressed(KEY_SPACE)) paused = !paused;
        if (IsKeyPressed(KEY_UP) || IsKeyPressed(KEY_RIGHT)) rate = fminf(rate*2.0f, 4000.0f);
        if (IsKeyPressed(KEY_DOWN) || IsKeyPressed(KEY_LEFT)) rate = fmaxf(rate/2.0f, 0.5f);
        for (int k = 0; k <= 8; k++) if (IsKeyPressed(KEY_ZERO + k)) focus = (k == 0) ? -1 : (int[]){ 1, 2, 3, 5, 6, 11, 13, 14 }[k - 1];
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT))
        {
            Vector2 d = GetMouseDelta();
            yaw -= d.x*0.008f;
            pitch = Clamp(pitch + d.y*0.008f, -1.2f, 1.45f);
        }
        distanceGoal = Clamp(distanceGoal*(1.0f - GetMouseWheelMove()*0.1f), 3.0f, 130.0f);
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT) && Vector2Length(GetMouseDelta()) < 1.0f)
        {
            Ray ray = GetScreenToWorldRay(GetMousePosition(), camera);
            float best = 1e9f;
            for (int i = 0; i < BODY_COUNT; i++)
            {
                RayCollision hit = GetRayCollisionSphere(ray, positions[i], fmaxf(bodies[i].radius, 0.6f));
                if (hit.hit && hit.distance < best) { best = hit.distance; focus = i; }
            }
        }
    }
    if (!paused) days += dt*rate;
    ComputePositions();
    trailHead = (trailHead + 1)%TRAIL;
    for (int i = 0; i < BODY_COUNT; i++) trail[i][trailHead] = positions[i];

    Vector3 goal = (focus < 0) ? Vector3Zero() : positions[focus];
    target = Vector3Lerp(target, goal, Clamp(dt*5.0f, 0.0f, 1.0f));
    float want = (focus < 0) ? distanceGoal : fmaxf(distanceGoal*(0.1f + bodies[focus].radius*0.12f), 3.0f);
    distance = Lerp(distance, preview ? 74.0f : want, Clamp(dt*4.0f, 0.0f, 1.0f));
    camera.target = target;
    camera.position = Vector3Add(target, (Vector3){ distance*cosf(pitch)*sinf(yaw), distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) });

    BeginDrawing();
        ClearBackground((Color){ 3, 4, 10, 255 });
        BeginMode3D(camera);
            for (int i = 0; i < STARS; i++) DrawCubeV(stars[i], (Vector3){ 0.5f, 0.5f, 0.5f }, (Color){ 200, 210, 255, (unsigned char)(90 + (i*37)%150) });
            for (int i = 1; i < BODY_COUNT; i++)
            {
                const Body *b = &bodies[i];
                Vector3 center = (b->parent <= 0) ? Vector3Zero() : positions[b->parent];
                if (b->parent <= 0 || focus == b->parent || focus == i) DrawCircle3D(center, b->orbit, (Vector3){ 1, 0, 0 }, 90.0f, Fade(WHITE, b->parent <= 0 ? 0.22f : 0.35f));
                if (b->parent <= 0)
                    for (int k = 1; k < TRAIL; k++)
                    {
                        int a = (trailHead + k)%TRAIL, c = (a + TRAIL - 1)%TRAIL;
                        if (k > 1 && Vector3DistanceSqr(trail[i][a], trail[i][c]) < 25.0f) DrawLine3D(trail[i][c], trail[i][a], Fade(b->b, k/(float)TRAIL*0.8f));
                    }
            }
            for (int i = 0; i < BODY_COUNT; i++)
            {
                const Body *b = &bodies[i];
                float one = (i == 0) ? 1.0f : 0.0f;
                SetShaderValue(shader, emissiveLoc, &one, SHADER_UNIFORM_FLOAT);
                sphere.materials[0].maps[MATERIAL_MAP_DIFFUSE].texture = textures[i];
                DrawModelEx(sphere, positions[i], (Vector3){ 0, 1, 0 }, days*360.0f/(i == 0 ? 25.0f : 1.5f + i), (Vector3){ b->radius, b->radius, b->radius }, WHITE);
                if (b->ring)
                    for (int k = 0; k < 9; k++)
                        DrawCircle3D(positions[i], b->radius*(1.45f + 0.12f*k), (Vector3){ 1, 0, 0.3f }, 90.0f, Fade((k%3 == 1) ? DARKBROWN : (Color){ 226, 205, 160, 255 }, 0.85f));
            }
            BeginBlendMode(BLEND_ADDITIVE);
                DrawSphereEx(Vector3Zero(), 3.7f + 0.1f*sinf((float)GetTime()*3.0f), 20, 20, Fade(ORANGE, 0.16f));
                DrawSphereEx(Vector3Zero(), 4.8f, 16, 16, Fade(ORANGE, 0.06f));
            EndBlendMode();
        EndMode3D();

        if (!preview)
        {
            for (int i = 0; i < BODY_COUNT; i++)
            {
                if (bodies[i].parent > 0 && focus != bodies[i].parent && focus != i && distance > 20.0f) continue;
                Vector2 s = GetWorldToScreen(Vector3Add(positions[i], (Vector3){ 0, bodies[i].radius + 0.4f, 0 }), camera);
                DrawText(bodies[i].name, (int)s.x - MeasureText(bodies[i].name, 16)/2, (int)s.y - 16, 16, i == focus ? YELLOW : (Color){ 200, 210, 230, 255 });
            }
            DrawText("Drag orbit | wheel zoom | click or 1-8 focus, 0 all", 12, 10, 20, LIGHTGRAY);
            DrawText(TextFormat("Left/Right time x%.1f   Space %s   day %.0f", rate, paused ? "resume" : "pause", days), 12, 34, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: solar system");

    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 45.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    shader = LoadShader("sun.vs.glsl", "sun.fs.glsl");
    emissiveLoc = GetShaderLocation(shader, "emissive");
    sphere = LoadModelFromMesh(GenMeshSphere(1.0f, 24, 32));
    sphere.materials[0].shader = shader;
    for (int i = 0; i < BODY_COUNT; i++) textures[i] = MakePlanetTexture(&bodies[i], i + 1);
    SetRandomSeed(7);
    for (int i = 0; i < STARS; i++)
    {
        Vector3 v = { (float)GetRandomValue(-100, 100), (float)GetRandomValue(-100, 100), (float)GetRandomValue(-100, 100) };
        stars[i] = Vector3Scale(Vector3Normalize(Vector3Length(v) < 1.0f ? (Vector3){ 1, 0, 0 } : v), 150.0f);
    }
    ComputePositions();
    for (int i = 0; i < BODY_COUNT; i++) for (int k = 0; k < TRAIL; k++) trail[i][k] = positions[i];

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < BODY_COUNT; i++) UnloadTexture(textures[i]);
    UnloadModel(sphere);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
