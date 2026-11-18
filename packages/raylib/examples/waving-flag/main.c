// Waving flag: a vertex shader ripples a subdivided plane and rebuilds its normals from the waves
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"
#include "flags.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450

static bool preview = false;
static Camera3D camera = { 0 };
static Shader shader = { 0 };
static Model flag = { 0 };
static Texture2D textures[FLAG_COUNT];
static int timeLoc, windLoc, sunLoc;
static int design = 0;
static float windSetting = 1.0f;
static float yaw = 0.35f, pitch = 0.18f, distance = 9.5f;

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();

    if (preview) { yaw = 0.6f*sinf(t*0.2f) + 0.1f; design = ((int)(t/6.0f))%FLAG_COUNT; }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT))
        {
            Vector2 d = GetMouseDelta();
            yaw -= d.x*0.006f;
            pitch = Clamp(pitch + d.y*0.005f, -0.1f, 0.9f);
        }
        distance = Clamp(distance - GetMouseWheelMove()*0.7f, 6.0f, 20.0f);
        for (int i = 0; i < FLAG_COUNT; i++) if (IsKeyPressed(KEY_ONE + i)) design = i;
        if (IsKeyDown(KEY_UP)) windSetting = fminf(windSetting + dt*0.8f, 2.0f);
        if (IsKeyDown(KEY_DOWN)) windSetting = fmaxf(windSetting - dt*0.8f, 0.0f);
    }
    flag.materials[0].maps[MATERIAL_MAP_DIFFUSE].texture = textures[design];

    // Gusts: the wind swells and falls on slow, unrelated sines
    float gust = windSetting*(0.8f + 0.2f*sinf(t*0.9f) + 0.15f*sinf(t*2.3f + 1.0f));
    camera.position = (Vector3){ distance*cosf(pitch)*sinf(yaw), 4.4f + distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) };

    Vector3 sun = Vector3Normalize((Vector3){ -0.5f, 0.6f, 0.7f });
    SetShaderValue(shader, timeLoc, &t, SHADER_UNIFORM_FLOAT);
    SetShaderValue(shader, windLoc, &gust, SHADER_UNIFORM_FLOAT);
    SetShaderValue(shader, sunLoc, &sun, SHADER_UNIFORM_VEC3);
    SetShaderValue(shader, shader.locs[SHADER_LOC_VECTOR_VIEW], &camera.position, SHADER_UNIFORM_VEC3);

    BeginDrawing();
        ClearBackground((Color){ 120, 180, 235, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 70, 130, 210, 255 }, (Color){ 220, 235, 245, 255 });
        BeginMode3D(camera);
            DrawPlane((Vector3){ 0, 0, 0 }, (Vector2){ 60, 60 }, (Color){ 110, 160, 90, 255 });
            DrawCylinder((Vector3){ -2.4f, 0.0f, 0.0f }, 0.09f, 0.12f, 7.0f, 12, (Color){ 200, 200, 205, 255 });
            DrawSphere((Vector3){ -2.4f, 7.1f, 0.0f }, 0.2f, (Color){ 255, 210, 80, 255 });

            // The cloth has two faces, so culling is off while it is drawn
            rlDisableBackfaceCulling();
            DrawModelEx(flag, (Vector3){ 0.0f, 5.7f, 0.0f }, (Vector3){ 1.0f, 0.0f, 0.0f }, 90.0f, Vector3One(), WHITE);
            rlEnableBackfaceCulling();
        EndMode3D();

        if (!preview)
        {
            DrawText("Drag: orbit   Wheel: zoom   Up/Down: wind   1-3: flag", 12, 10, 20, DARKBLUE);
            DrawText(TextFormat("%s   wind %.0f%%", flagNames[design], windSetting*100.0f), 12, 34, 20, DARKBLUE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: waving flag");

    camera.target = (Vector3){ 0.0f, 4.6f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 40.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    shader = LoadShader("flag.vs.glsl", "flag.fs.glsl");
    shader.locs[SHADER_LOC_VECTOR_VIEW] = GetShaderLocation(shader, "viewPos");
    timeLoc = GetShaderLocation(shader, "time");
    windLoc = GetShaderLocation(shader, "wind");
    sunLoc = GetShaderLocation(shader, "sunDir");

    for (int i = 0; i < FLAG_COUNT; i++) textures[i] = GenFlagTexture(i);
    flag = LoadModelFromMesh(GenMeshPlane(4.8f, 3.0f, 72, 44));
    flag.materials[0].shader = shader;

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    flag.materials[0].maps[MATERIAL_MAP_DIFFUSE].texture = (Texture2D){ 0 };    // The textures are unloaded below
    UnloadModel(flag);
    for (int i = 0; i < FLAG_COUNT; i++) UnloadTexture(textures[i]);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
