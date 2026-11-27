// Instanced asteroid belt: thousands of rocks drawn by three DrawMeshInstanced calls, lit by a star
#include "raylib.h"
#include "raymath.h"
#include "rock.h"
#include <stdlib.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_ROCKS 20000

typedef struct Rock {
    float radius, angle, height;
    float speed;                // Radians per second round the star
    float size;
    Vector3 axis;
    float tumble;               // Radians per second about its own axis
} Rock;

static bool preview = false;
static Camera3D camera = { 0 };
static Shader shader = { 0 };
static Material material = { 0 };
static Mesh rockMeshes[3];
static Texture2D glowTexture;
static Rock rocks[MAX_ROCKS];
static Matrix *transforms = NULL;
static int count = 6000;
static float yaw = 0.4f, pitch = 0.42f, distance = 48.0f;
static float timeScale = 1.0f;
static float clock = 0.0f;
static Vector2 stars[90];

static float Rand(float lo, float hi) { return lo + (hi - lo)*GetRandomValue(0, 10000)/10000.0f; }

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (preview) { yaw += dt*0.12f; pitch = 0.3f + 0.12f*sinf(clock*0.2f); }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT))
        {
            Vector2 d = GetMouseDelta();
            yaw -= d.x*0.006f;
            pitch = Clamp(pitch + d.y*0.006f, -0.2f, 1.45f);
        }
        else yaw += dt*0.05f;
        distance = Clamp(distance - GetMouseWheelMove()*2.5f, 14.0f, 90.0f);
        if (IsKeyPressed(KEY_UP)) count = (count*2 > MAX_ROCKS)? MAX_ROCKS : count*2;
        if (IsKeyPressed(KEY_DOWN)) count = (count/2 < 250)? 250 : count/2;
        if (IsKeyPressed(KEY_RIGHT)) timeScale = fminf(timeScale*2.0f, 16.0f);
        if (IsKeyPressed(KEY_LEFT)) timeScale = fmaxf(timeScale*0.5f, 0.0625f);
    }
    clock += dt*timeScale;
    camera.position = (Vector3){ distance*cosf(pitch)*sinf(yaw), distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) };

    // Every rock circles the star and tumbles; one matrix per rock, sent to the GPU in a few draw calls
    for (int i = 0; i < count; i++)
    {
        const Rock *r = &rocks[i];
        float a = r->angle + r->speed*clock;
        Matrix m = MatrixScale(r->size, r->size, r->size);
        m = MatrixMultiply(m, MatrixRotate(r->axis, r->tumble*clock));
        transforms[i] = MatrixMultiply(m, MatrixTranslate(r->radius*cosf(a), r->height, r->radius*sinf(a)));
    }
    SetShaderValue(shader, shader.locs[SHADER_LOC_VECTOR_VIEW], &camera.position, SHADER_UNIFORM_VEC3);

    BeginDrawing();
        ClearBackground((Color){ 4, 5, 14, 255 });
        for (int i = 0; i < 90; i++) DrawCircleV(stars[i], (i%9 == 0)? 2.0f : 1.0f, Fade(WHITE, 0.25f + 0.5f*(i%5)/4.0f));
        BeginMode3D(camera);
            for (int k = 0; k < 3; k++)         // Three rock shapes, a third of the instances each
            {
                int first = count*k/3, last = count*(k + 1)/3;
                DrawMeshInstanced(rockMeshes[k], material, transforms + first, last - first);
            }
            DrawSphere(Vector3Zero(), 3.0f, (Color){ 255, 230, 170, 255 });
            BeginBlendMode(BLEND_ADDITIVE);
                DrawBillboard(camera, glowTexture, Vector3Zero(), 26.0f, (Color){ 255, 200, 120, 255 });
            EndBlendMode();
        EndMode3D();

        if (!preview)
        {
            DrawText("Drag: orbit   Wheel: zoom   Up/Down: rock count   Left/Right: speed", 12, 10, 20, LIGHTGRAY);
            DrawText(TextFormat("%d rocks, 3 draw calls   x%.2f speed   %d fps", count, timeScale, GetFPS()), 12, 34, 20, WHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: instanced asteroid belt");
    if (preview) count = 1800;

    camera.target = Vector3Zero();
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 45.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    shader = LoadShader("asteroid.vs.glsl", "asteroid.fs.glsl");
    shader.locs[SHADER_LOC_VECTOR_VIEW] = GetShaderLocation(shader, "viewPos");
    // The attribute that carries each instance's matrix is found through the model-matrix slot
    shader.locs[SHADER_LOC_MATRIX_MODEL] = GetShaderLocationAttrib(shader, "instanceTransform");
    material = LoadMaterialDefault();
    material.shader = shader;

    rockMeshes[0] = GenMeshRock(7, 10, 0.7f);
    rockMeshes[1] = GenMeshRock(6, 9, 2.1f);
    rockMeshes[2] = GenMeshRock(5, 8, 4.3f);
    Image g = GenImageGradientRadial(256, 256, 0.15f, WHITE, BLACK);
    glowTexture = LoadTextureFromImage(g);
    UnloadImage(g);
    transforms = (Matrix *)MemAlloc(MAX_ROCKS*sizeof(Matrix));

    SetRandomSeed(7);
    for (int i = 0; i < MAX_ROCKS; i++)
    {
        float r = Rand(16.0f, 30.0f) + ((GetRandomValue(0, 9) == 0)? Rand(-4.0f, 6.0f) : 0.0f);
        float s = powf(Rand(0.0f, 1.0f), 3.0f);
        rocks[i] = (Rock){ r, Rand(0.0f, 2.0f*PI), Rand(-1.0f, 1.0f)*(0.6f + 0.1f*fabsf(r - 23.0f)),
                           0.9f*powf(r, -1.5f)*12.0f, 0.12f + 0.5f*s, Vector3Normalize((Vector3){ Rand(-1, 1), Rand(-1, 1), Rand(-1, 1) + 0.01f }), Rand(-1.5f, 1.5f) };
    }
    for (int i = 0; i < 90; i++) stars[i] = (Vector2){ Rand(0, SCREEN_WIDTH), Rand(0, SCREEN_HEIGHT) };

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    MemFree(transforms);
    for (int i = 0; i < 3; i++) UnloadMesh(rockMeshes[i]);
    UnloadTexture(glowTexture);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
