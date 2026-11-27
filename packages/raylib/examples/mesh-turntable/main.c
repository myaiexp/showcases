// Mesh turntable: every GenMesh* shape on its own pedestal, solid or wireframe, with bounding boxes
#include "raylib.h"
#include "raymath.h"
#include "wire.h"
#include <stdio.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define COUNT 9
#define RING 5.4f
#define PEDESTAL 0.45f

static const char *names[COUNT] = { "GenMeshPoly", "GenMeshPlane", "GenMeshCube", "GenMeshSphere", "GenMeshHemiSphere",
                                    "GenMeshCylinder", "GenMeshCone", "GenMeshTorus", "GenMeshKnot" };
static const Color tints[COUNT] = { ORANGE, SKYBLUE, GOLD, PINK, LIME, VIOLET, RED, GREEN, WHITE };

static bool preview = false;
static Camera3D camera = { 0 };
static Shader shader = { 0 };
static Texture2D checker = { 0 }, plain = { 0 };
static Model models[COUNT] = { 0 };
static BoundingBox boxes[COUNT] = { 0 };   // local-space box from GetMeshBoundingBox
static Vector3 scales[COUNT] = { 0 };
static Vector3 places[COUNT] = { 0 };
static float yaw = 0.6f, pitch = 0.5f, distance = 14.0f;
static bool wire = false, showBoxes = true, textured = true;
static int selected = 3;
static Vector2 pressAt = { 0 };

static BoundingBox WorldBox(int i)
{
    return (BoundingBox){ Vector3Add(Vector3Multiply(boxes[i].min, scales[i]), places[i]),
                          Vector3Add(Vector3Multiply(boxes[i].max, scales[i]), places[i]) };
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();

    if (preview)
    {
        yaw += dt*0.35f;
        selected = ((int)(t/2.0f)) % COUNT;
        wire = ((int)(t/5.0f)) % 2 == 1;
        textured = true;
    }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT))
        {
            Vector2 d = GetMouseDelta();
            yaw -= d.x*0.008f;
            pitch = Clamp(pitch + d.y*0.008f, 0.05f, 1.4f);
        }
        else yaw += dt*0.12f;
        distance = Clamp(distance - GetMouseWheelMove()*0.8f, 7.0f, 24.0f);
        if (IsKeyPressed(KEY_SPACE)) wire = !wire;
        if (IsKeyPressed(KEY_B)) showBoxes = !showBoxes;
        if (IsKeyPressed(KEY_T)) textured = !textured;
        if (IsKeyPressed(KEY_RIGHT)) selected = (selected + 1)%COUNT;
        if (IsKeyPressed(KEY_LEFT)) selected = (selected + COUNT - 1)%COUNT;
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) pressAt = GetMousePosition();
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT) && Vector2Distance(pressAt, GetMousePosition()) < 5.0f)
        {
            Ray ray = GetScreenToWorldRay(GetMousePosition(), camera);
            float best = 1e9f;
            for (int i = 0; i < COUNT; i++)
            {
                RayCollision hit = GetRayCollisionBox(ray, WorldBox(i));
                if (hit.hit && hit.distance < best) { best = hit.distance; selected = i; }
            }
        }
    }
    camera.position = (Vector3){ distance*cosf(pitch)*sinf(yaw), 0.8f + distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) };

    for (int i = 0; i < COUNT; i++)
        models[i].materials[0].maps[MATERIAL_MAP_DIFFUSE].texture = textured ? checker : plain;

    BeginDrawing();
        ClearBackground((Color){ 14, 16, 24, 255 });
        BeginMode3D(camera);
            DrawCylinder((Vector3){ 0, -0.3f, 0 }, RING + 2.4f, RING + 2.4f, 0.3f, 64, (Color){ 28, 32, 46, 255 });
            for (int i = 0; i < COUNT; i++)
            {
                Vector3 base = { places[i].x, 0.0f, places[i].z };
                DrawCylinder(base, 1.15f, 1.3f, PEDESTAL, 28, i == selected ? GRAY : DARKGRAY);
                if (wire) DrawMeshEdges(models[i].meshes[0], places[i], scales[i], tints[i]);
                else DrawModelEx(models[i], places[i], (Vector3){ 0, 1, 0 }, 0.0f, scales[i], WHITE);
                if (showBoxes || preview) DrawBoundingBox(WorldBox(i), i == selected ? YELLOW : Fade(LIGHTGRAY, 0.5f));
            }
        EndMode3D();

        if (!preview)
        {
            for (int i = 0; i < COUNT; i++)
            {
                Vector2 s = GetWorldToScreen(Vector3Add(places[i], (Vector3){ 0, boxes[i].max.y*scales[i].y + 0.5f, 0 }), camera);
                const char *label = names[i] + 7;
                DrawText(label, (int)s.x - MeasureText(label, 16)/2, (int)s.y - 8, 16, i == selected ? YELLOW : LIGHTGRAY);
            }
            DrawText("Drag orbit | wheel zoom | click or arrows pick", 12, 10, 20, LIGHTGRAY);
            DrawText(TextFormat("[Space] %s   [B] boxes %s   [T] texture %s", wire ? "wireframe" : "solid",
                     showBoxes ? "on" : "off", textured ? "on" : "off"), 12, 34, 20, LIGHTGRAY);
            BoundingBox b = boxes[selected];
            Mesh m = models[selected].meshes[0];
            DrawRectangle(0, SCREEN_HEIGHT - 58, SCREEN_WIDTH, 58, Fade(BLACK, 0.6f));
            DrawText(TextFormat("%s()", names[selected]), 12, SCREEN_HEIGHT - 52, 20, YELLOW);
            DrawText(TextFormat("%d vertices, %d triangles, box %.2f x %.2f x %.2f", m.vertexCount, m.triangleCount,
                     b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z), 12, SCREEN_HEIGHT - 26, 20, LIGHTGRAY);
        }
        else DrawText(names[selected], 12, SCREEN_HEIGHT - 34, 24, YELLOW);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: mesh turntable");

    camera.target = (Vector3){ 0.0f, 0.8f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 45.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    shader = LoadShader("scene.vs.glsl", "scene.fs.glsl");
    Image img = GenImageChecked(256, 256, 32, 32, WHITE, (Color){ 150, 150, 160, 255 });
    checker = LoadTextureFromImage(img);
    UnloadImage(img);
    img = GenImageColor(2, 2, WHITE);
    plain = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureFilter(checker, TEXTURE_FILTER_BILINEAR);

    Mesh meshes[COUNT] = {
        GenMeshPoly(6, 1.0f), GenMeshPlane(2.0f, 2.0f, 4, 4), GenMeshCube(1.6f, 1.6f, 1.6f),
        GenMeshSphere(1.0f, 20, 20), GenMeshHemiSphere(1.0f, 12, 20), GenMeshCylinder(0.8f, 1.8f, 24),
        GenMeshCone(0.9f, 1.8f, 24), GenMeshTorus(0.4f, 1.8f, 16, 32), GenMeshKnot(0.8f, 1.6f, 14, 56),
    };
    for (int i = 0; i < COUNT; i++)
    {
        boxes[i] = GetMeshBoundingBox(meshes[i]);
        Vector3 size = Vector3Subtract(boxes[i].max, boxes[i].min);
        float s = 2.0f/fmaxf(size.x, fmaxf(size.y, size.z));
        scales[i] = (Vector3){ s, s, s };
        float a = 2.0f*PI*i/COUNT;
        places[i] = (Vector3){ RING*sinf(a), PEDESTAL + 0.1f - boxes[i].min.y*s, RING*cosf(a) };
        models[i] = LoadModelFromMesh(meshes[i]);
        models[i].materials[0].shader = shader;
        models[i].materials[0].maps[MATERIAL_MAP_DIFFUSE].color = tints[i];
    }

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < COUNT; i++) UnloadModel(models[i]);
    UnloadTexture(checker);
    UnloadTexture(plain);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
