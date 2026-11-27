// Orbiting lights: generated meshes lit per pixel by a custom shader with three moving lights
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MESH_COUNT 6
#define LIGHT_COUNT 3

// Vertex shader: world-space position and normal for the lighting below.
// The attribute and uniform names are the ones raylib binds by default (rlgl.h).
static const char *vertexShader =
    "#version 300 es\n"
    "in vec3 vertexPosition;\n"
    "in vec3 vertexNormal;\n"
    "uniform mat4 mvp;\n"
    "uniform mat4 matModel;\n"
    "uniform mat4 matNormal;\n"
    "out vec3 worldPos;\n"
    "out vec3 worldNormal;\n"
    "void main() {\n"
    "    worldPos = vec3(matModel*vec4(vertexPosition, 1.0));\n"
    "    worldNormal = normalize(vec3(matNormal*vec4(vertexNormal, 0.0)));\n"
    "    gl_Position = mvp*vec4(vertexPosition, 1.0);\n"
    "}\n";

// Fragment shader: Blinn-Phong from three coloured point lights, plus a rim term
static const char *fragmentShader =
    "#version 300 es\n"
    "precision mediump float;\n"
    "in vec3 worldPos;\n"
    "in vec3 worldNormal;\n"
    "uniform vec4 colDiffuse;\n"
    "uniform vec3 viewPos;\n"
    "uniform vec3 lightPos[3];\n"
    "uniform vec3 lightColor[3];\n"
    "out vec4 finalColor;\n"
    "void main() {\n"
    "    vec3 n = normalize(worldNormal);\n"
    "    vec3 v = normalize(viewPos - worldPos);\n"
    "    vec3 light = vec3(0.06);\n"
    "    for (int i = 0; i < 3; i++) {\n"
    "        vec3 toLight = lightPos[i] - worldPos;\n"
    "        float falloff = 1.0/(1.0 + 0.08*dot(toLight, toLight));\n"
    "        vec3 l = normalize(toLight);\n"
    "        float diffuse = max(dot(n, l), 0.0);\n"
    "        float specular = pow(max(dot(n, normalize(l + v)), 0.0), 48.0);\n"
    "        light += lightColor[i]*(diffuse*colDiffuse.rgb + specular)*falloff*4.0;\n"
    "    }\n"
    "    float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);\n"
    "    light += rim*vec3(0.25, 0.3, 0.5);\n"
    "    finalColor = vec4(pow(light, vec3(1.0/2.2)), 1.0);\n"
    "}\n";

static bool preview = false;
static Camera3D camera = { 0 };
static Shader shader = { 0 };
static Model models[MESH_COUNT] = { 0 };
static int lightPosLoc = -1;
static int lightColorLoc = -1;
static float yaw = 0.6f;
static float pitch = 0.45f;
static float distance = 13.0f;

static const Vector3 lightColors[LIGHT_COUNT] = { { 1.0f, 0.35f, 0.25f }, { 0.25f, 0.6f, 1.0f }, { 0.4f, 1.0f, 0.5f } };

static void UpdateDrawFrame(void)
{
    float t = (float)GetTime();

    // Orbit the camera: drag with the mouse and scroll to zoom, or drift on its own in a card
    if (!preview && IsMouseButtonDown(MOUSE_BUTTON_LEFT))
    {
        Vector2 delta = GetMouseDelta();
        yaw -= delta.x*0.008f;
        pitch = Clamp(pitch + delta.y*0.008f, -1.2f, 1.4f);
    }
    else yaw += GetFrameTime()*0.15f;
    if (!preview) distance = Clamp(distance - GetMouseWheelMove(), 6.0f, 24.0f);
    camera.position = (Vector3){ distance*cosf(pitch)*sinf(yaw), distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) };

    // The lights circle the ring of meshes at different speeds and heights
    Vector3 lightPos[LIGHT_COUNT];
    for (int i = 0; i < LIGHT_COUNT; i++)
    {
        float a = t*(0.7f + 0.3f*i) + i*2.1f;
        lightPos[i] = (Vector3){ 6.5f*cosf(a), 1.5f + 1.5f*sinf(t*0.9f + i), 6.5f*sinf(a) };
    }
    SetShaderValueV(shader, lightPosLoc, lightPos, SHADER_UNIFORM_VEC3, LIGHT_COUNT);
    SetShaderValue(shader, shader.locs[SHADER_LOC_VECTOR_VIEW], &camera.position, SHADER_UNIFORM_VEC3);

    BeginDrawing();
        ClearBackground((Color){ 10, 10, 16, 255 });
        BeginMode3D(camera);
            for (int i = 0; i < MESH_COUNT; i++)
            {
                float a = 2.0f*PI*i/MESH_COUNT;
                Vector3 position = { 4.0f*cosf(a), 0.0f, 4.0f*sinf(a) };
                DrawModelEx(models[i], position, (Vector3){ 0.3f, 1.0f, 0.2f }, t*30.0f + i*40.0f, Vector3One(), WHITE);
            }
            for (int i = 0; i < LIGHT_COUNT; i++)
            {
                Color c = ColorFromNormalized((Vector4){ lightColors[i].x, lightColors[i].y, lightColors[i].z, 1.0f });
                DrawSphere(lightPos[i], 0.18f, c);
            }
            DrawGrid(16, 1.0f);
        EndMode3D();

        if (!preview)
        {
            DrawText("Drag to orbit, scroll to zoom", 12, 12, 20, LIGHTGRAY);
            DrawFPS(SCREEN_WIDTH - 90, 12);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");

    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: orbiting lights");

    camera.target = (Vector3){ 0.0f, 0.0f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 45.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    shader = LoadShaderFromMemory(vertexShader, fragmentShader);
    shader.locs[SHADER_LOC_VECTOR_VIEW] = GetShaderLocation(shader, "viewPos");
    lightPosLoc = GetShaderLocation(shader, "lightPos");
    lightColorLoc = GetShaderLocation(shader, "lightColor");
    SetShaderValueV(shader, lightColorLoc, lightColors, SHADER_UNIFORM_VEC3, LIGHT_COUNT);

    Mesh meshes[MESH_COUNT] = {
        GenMeshTorus(0.4f, 1.6f, 24, 48),
        GenMeshKnot(0.8f, 1.6f, 24, 96),
        GenMeshSphere(1.0f, 32, 32),
        GenMeshCube(1.5f, 1.5f, 1.5f),
        GenMeshCylinder(0.8f, 1.6f, 32),
        GenMeshHemiSphere(1.1f, 24, 24),
    };
    const Color tints[MESH_COUNT] = { GOLD, RAYWHITE, SKYBLUE, PINK, LIME, ORANGE };
    for (int i = 0; i < MESH_COUNT; i++)
    {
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

    for (int i = 0; i < MESH_COUNT; i++) UnloadModel(models[i]);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
