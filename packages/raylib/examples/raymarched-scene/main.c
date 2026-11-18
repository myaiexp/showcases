// Raymarched scene: a signed-distance-field world drawn by one full-screen fragment shader
#include "raylib.h"
#include <stddef.h>
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450

static bool preview = false;
static Shader shader = { 0 };
static RenderTexture2D lowRes;      // Cards march at half size and scale up
static int locRes, locTime, locCam, locTarget, locSun;
static float camYaw = 0.5f, camPitch = 0.38f, camDist = 9.0f;
static float sunAzimuth = 2.3f, sunElevation = 0.75f;
static float clock = 0.0f;
static bool paused = false;

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        // Autopilot: the camera sways and the sun slowly swings
        camYaw = 0.5f + 0.9f*sinf(clock*0.25f);
        camPitch = 0.3f + 0.12f*sinf(clock*0.4f);
        camDist = 9.0f;
        sunAzimuth = 2.3f + 0.7f*sinf(clock*0.15f);
    }
    else
    {
        if (IsKeyPressed(KEY_SPACE)) paused = !paused;
        camDist = Clamp(camDist - GetMouseWheelMove()*0.6f, 4.0f, 16.0f);
        if (IsCursorOnScreen())
        {
            float u = mouse.x/SCREEN_WIDTH, v = mouse.y/SCREEN_HEIGHT;
            if (IsMouseButtonDown(MOUSE_BUTTON_LEFT))       // Holding the button moves the sun instead
            {
                sunAzimuth = (u - 0.5f)*2.0f*PI;
                sunElevation = Lerp(1.45f, 0.12f, v);
            }
            else
            {
                camYaw = (u - 0.5f)*PI*1.6f;
                camPitch = Lerp(0.9f, 0.04f, v);
            }
        }
    }
    if (!paused) clock += dt;

    Vector3 cam = { camDist*cosf(camPitch)*sinf(camYaw), 1.2f + camDist*sinf(camPitch), camDist*cosf(camPitch)*cosf(camYaw) };
    Vector3 target = { 0.0f, 1.0f, 0.0f };
    Vector3 sun = { cosf(sunElevation)*sinf(sunAzimuth), sinf(sunElevation), cosf(sunElevation)*cosf(sunAzimuth) };
    float res[2] = { preview? SCREEN_WIDTH/2.0f : SCREEN_WIDTH, preview? SCREEN_HEIGHT/2.0f : SCREEN_HEIGHT };
    SetShaderValue(shader, locRes, res, SHADER_UNIFORM_VEC2);
    SetShaderValue(shader, locTime, &clock, SHADER_UNIFORM_FLOAT);
    SetShaderValue(shader, locCam, &cam, SHADER_UNIFORM_VEC3);
    SetShaderValue(shader, locTarget, &target, SHADER_UNIFORM_VEC3);
    SetShaderValue(shader, locSun, &sun, SHADER_UNIFORM_VEC3);

    BeginDrawing();
        if (preview)
        {
            BeginTextureMode(lowRes);
                BeginShaderMode(shader);
                    DrawRectangle(0, 0, lowRes.texture.width, lowRes.texture.height, WHITE);
                EndShaderMode();
            EndTextureMode();
            DrawTexturePro(lowRes.texture, (Rectangle){ 0, 0, (float)lowRes.texture.width, -(float)lowRes.texture.height },
                           (Rectangle){ 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT }, (Vector2){ 0, 0 }, 0.0f, WHITE);
        }
        else
        {
            BeginShaderMode(shader);
                DrawRectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, WHITE);
            EndShaderMode();
            DrawRectangle(0, 0, 420, 82, (Color){ 0, 0, 0, 110 });
            DrawText("Mouse: look around   Wheel: zoom", 12, 10, 20, LIGHTGRAY);
            DrawText("Hold click: move the sun   Space: pause", 12, 34, 20, LIGHTGRAY);
            DrawText(TextFormat("t = %.1f s", clock), 12, 58, 20, WHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: raymarched scene");

    shader = LoadShader(NULL, "scene.fs.glsl");
    locRes = GetShaderLocation(shader, "resolution");
    locTime = GetShaderLocation(shader, "time");
    locCam = GetShaderLocation(shader, "camPos");
    locTarget = GetShaderLocation(shader, "camTarget");
    locSun = GetShaderLocation(shader, "sunDir");
    lowRes = LoadRenderTexture(SCREEN_WIDTH/2, SCREEN_HEIGHT/2);
    SetTextureFilter(lowRes.texture, TEXTURE_FILTER_BILINEAR);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadRenderTexture(lowRes);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
