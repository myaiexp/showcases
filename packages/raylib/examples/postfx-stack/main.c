// Post-processing stack: a neon 3D scene rendered to a texture, then a chain of fragment shaders
#include "raylib.h"
#include <stddef.h>
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define FX_COUNT 5

typedef struct Effect {
    const char *name;
    const char *file;
    int key;                // Number key that toggles it
    bool on;
    Shader shader;
    int timeLoc;
} Effect;

// Listed in the order they run: each reads the previous result
static Effect fx[FX_COUNT] = {
    { "Pixel", "pixelate.fs.glsl", KEY_FIVE, false },
    { "Glow", "glow.fs.glsl", KEY_ONE, true },
    { "Fringe", "aberration.fs.glsl", KEY_THREE, true },
    { "CRT", "crt.fs.glsl", KEY_TWO, true },
    { "Vignette", "vignette.fs.glsl", KEY_FOUR, true },
};
static const char *numbers[FX_COUNT] = { "5", "1", "3", "2", "4" };

static bool preview = false;
static Camera3D camera = { 0 };
static RenderTexture2D scene, ping[2];
static Model knot;

// The scene: unlit neon shapes on a dark grid, so the effects have bright things to work on
static void DrawScene(float t)
{
    ClearBackground((Color){ 6, 4, 18, 255 });
    BeginMode3D(camera);
        for (int i = -16; i <= 16; i += 2)
        {
            DrawCube((Vector3){ (float)i, 0.0f, 0.0f }, 0.04f, 0.02f, 32.0f, (Color){ 110, 40, 200, 255 });
            DrawCube((Vector3){ 0.0f, 0.0f, (float)i }, 32.0f, 0.02f, 0.04f, (Color){ 110, 40, 200, 255 });
        }
        DrawModelWiresEx(knot, (Vector3){ 0.0f, 2.2f, 0.0f }, (Vector3){ 0.4f, 1.0f, 0.2f }, t*40.0f, Vector3One(), (Color){ 60, 255, 240, 255 });
        for (int i = 0; i < 8; i++)
        {
            float a = t*0.5f + i*PI/4.0f;
            float y = 0.9f + 0.6f*sinf(t*2.0f + i);
            Vector3 p = { 5.0f*cosf(a), y, 5.0f*sinf(a) };
            Color c = ColorFromHSV(i*45.0f + t*20.0f, 0.85f, 1.0f);
            DrawCube(p, 1.0f, 1.0f, 1.0f, c);
            DrawCubeWires(p, 1.05f, 1.05f, 1.05f, WHITE);
            DrawLine3D((Vector3){ p.x, 0.0f, p.z }, p, c);
        }
        DrawSphere((Vector3){ 0.0f, 2.2f, 0.0f }, 0.35f, (Color){ 255, 240, 200, 255 });
    EndMode3D();
    DrawText("RASTER", 340, 396, 40, (Color){ 255, 90, 160, 255 });
}

// One pass of the chain: draw `from` through the effect's shader (into the current target)
static void Pass(const Effect *e, Texture2D from)
{
    BeginShaderMode(e->shader);
        DrawTextureRec(from, (Rectangle){ 0, 0, (float)from.width, -(float)from.height }, (Vector2){ 0, 0 }, WHITE);
    EndShaderMode();
}

static void UpdateDrawFrame(void)
{
    float t = (float)GetTime();

    if (preview)
    {
        // Autopilot: a different mix of effects every few seconds
        int step = (int)(t/2.4f);
        for (int i = 0; i < FX_COUNT; i++) fx[i].on = ((step*7 + i*3 + (step >> 1)) % 4) < 2 || (i == 1 && step % 3 == 0);
    }
    else
    {
        for (int i = 0; i < FX_COUNT; i++) if (IsKeyPressed(fx[i].key)) fx[i].on = !fx[i].on;
        Vector2 m = GetMousePosition();
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
            for (int i = 0; i < FX_COUNT; i++)
                if (CheckCollisionPointRec(m, (Rectangle){ 12.0f + i*106.0f, 396.0f, 100.0f, 42.0f })) fx[i].on = !fx[i].on;
    }
    for (int i = 0; i < FX_COUNT; i++) SetShaderValue(fx[i].shader, fx[i].timeLoc, &t, SHADER_UNIFORM_FLOAT);

    float yaw = t*0.18f;
    camera.position = (Vector3){ 11.0f*sinf(yaw), 5.5f + 1.2f*sinf(t*0.3f), 11.0f*cosf(yaw) };

    BeginDrawing();
        BeginTextureMode(scene);
            DrawScene(t);
        EndTextureMode();

        // Ping-pong: each enabled effect reads the last result and writes into the other texture,
        // and the final one writes to the screen
        Texture2D current = scene.texture;
        int last = -1, writes = 0;
        for (int i = 0; i < FX_COUNT; i++) if (fx[i].on) last = i;
        ClearBackground(BLACK);
        for (int i = 0; i < FX_COUNT; i++)
        {
            if (!fx[i].on) continue;
            if (i == last) Pass(&fx[i], current);
            else
            {
                BeginTextureMode(ping[writes]);
                    Pass(&fx[i], current);
                EndTextureMode();
                current = ping[writes].texture;
                writes ^= 1;
            }
        }
        if (last < 0) DrawTextureRec(current, (Rectangle){ 0, 0, SCREEN_WIDTH, -SCREEN_HEIGHT }, (Vector2){ 0, 0 }, WHITE);

        // The chain, drawn after it, so the controls are never filtered
        for (int i = 0; i < FX_COUNT; i++)
        {
            Rectangle r = { 12.0f + i*106.0f, 396.0f, 100.0f, 42.0f };
            if (preview) { DrawCircle((int)(r.x + 50), 428, 8, fx[i].on? LIME : (Color){ 60, 60, 70, 255 }); continue; }
            DrawRectangleRec(r, fx[i].on? (Color){ 20, 120, 80, 220 } : (Color){ 20, 20, 30, 200 });
            DrawRectangleLinesEx(r, 2.0f, fx[i].on? LIME : GRAY);
            DrawText(TextFormat("%s %s", numbers[i], fx[i].name), (int)r.x + 8, (int)r.y + 12, 20, fx[i].on? WHITE : GRAY);
        }
        if (!preview) DrawText("Number keys or clicks toggle the chain, left to right", 12, 12, 20, LIGHTGRAY);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: post-processing stack");

    camera.target = (Vector3){ 0.0f, 1.5f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 50.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    scene = LoadRenderTexture(SCREEN_WIDTH, SCREEN_HEIGHT);
    for (int i = 0; i < 2; i++)
    {
        ping[i] = LoadRenderTexture(SCREEN_WIDTH, SCREEN_HEIGHT);
        SetTextureFilter(ping[i].texture, TEXTURE_FILTER_BILINEAR);
    }
    float resolution[2] = { SCREEN_WIDTH, SCREEN_HEIGHT };
    for (int i = 0; i < FX_COUNT; i++)
    {
        fx[i].shader = LoadShader(NULL, fx[i].file);
        fx[i].timeLoc = GetShaderLocation(fx[i].shader, "time");
        SetShaderValue(fx[i].shader, GetShaderLocation(fx[i].shader, "resolution"), resolution, SHADER_UNIFORM_VEC2);
    }
    knot = LoadModelFromMesh(GenMeshKnot(0.5f, 1.8f, 16, 96));

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadModel(knot);
    for (int i = 0; i < FX_COUNT; i++) UnloadShader(fx[i].shader);
    UnloadRenderTexture(scene);
    UnloadRenderTexture(ping[0]);
    UnloadRenderTexture(ping[1]);
    CloseWindow();
    return 0;
}
