// Fog: an endless pine forest whose haze is computed per pixel from distance and height
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define GRID 11                     // Trees per side of one repeating tile
#define SPACING 9.0f
#define PERIOD (GRID*SPACING)       // The forest repeats every PERIOD units, round the camera
#define TREE_COUNT (GRID*GRID)
#define MOOD_COUNT 5

typedef struct Mood {
    const char *name;
    Vector3 fog, skyTop, sun, ambient;
    float density;
} Mood;

static const Mood moods[MOOD_COUNT] = {
    { "Morning mist", { 0.80f, 0.85f, 0.90f }, { 0.45f, 0.62f, 0.85f }, { 1.00f, 0.92f, 0.78f }, { 0.50f, 0.58f, 0.70f }, 0.030f },
    { "Dusk",         { 0.95f, 0.55f, 0.40f }, { 0.25f, 0.18f, 0.40f }, { 1.00f, 0.55f, 0.30f }, { 0.35f, 0.25f, 0.40f }, 0.022f },
    { "Toxic swamp",  { 0.55f, 0.75f, 0.30f }, { 0.20f, 0.30f, 0.20f }, { 0.85f, 1.00f, 0.50f }, { 0.30f, 0.45f, 0.25f }, 0.040f },
    { "Night",        { 0.06f, 0.09f, 0.18f }, { 0.01f, 0.02f, 0.06f }, { 0.35f, 0.45f, 0.80f }, { 0.12f, 0.16f, 0.30f }, 0.026f },
    { "Whiteout",     { 0.95f, 0.96f, 0.98f }, { 0.82f, 0.86f, 0.92f }, { 0.90f, 0.92f, 1.00f }, { 0.65f, 0.68f, 0.75f }, 0.070f },
};

static bool preview = false;
static Camera3D camera = { 0 };
static Shader shader = { 0 };
static Mesh trunkMesh, coneMesh, boulderMesh, groundMesh;
static Material trunkMat, coneMat[3], boulderMat, groundMat;
static Vector2 treeBase[TREE_COUNT];
static float treeSize[TREE_COUNT];
static int fogLoc, densityLoc, falloffLoc, sunLoc, sunColorLoc, ambientLoc;
static int mood = 0;
static float density = 0.03f, falloff = 0.25f;
static float travel = 0.0f;

static Material MakeMaterial(Color c)
{
    Material m = LoadMaterialDefault();
    m.shader = shader;
    m.maps[MATERIAL_MAP_DIFFUSE].color = c;
    return m;
}

static void SetMood(int i)
{
    mood = i;
    density = moods[i].density;
}

// The tree at tile slot i, moved to the copy of the tile nearest the camera
static Vector3 Wrapped(int i, float camX, float camZ)
{
    float x = treeBase[i].x, z = treeBase[i].y;
    x += PERIOD*floorf((camX - x)/PERIOD + 0.5f);
    z += PERIOD*floorf((camZ - z)/PERIOD + 0.5f);
    return (Vector3){ x, 0.0f, z };
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();
    Vector2 m = GetMousePosition();

    if (preview)
    {
        mood = ((int)(t/5.0f))%MOOD_COUNT;
        density = moods[mood].density;
    }
    else
    {
        for (int i = 0; i < MOOD_COUNT; i++) if (IsKeyPressed(KEY_ONE + i)) SetMood(i);
        if (IsKeyDown(KEY_RIGHT)) density = fminf(density + 0.03f*dt*(1.0f + density*20.0f), 0.25f);
        if (IsKeyDown(KEY_LEFT)) density = fmaxf(density - 0.03f*dt*(1.0f + density*20.0f), 0.0f);
        if (IsKeyDown(KEY_UP)) falloff = fminf(falloff + 0.2f*dt, 1.2f);
        if (IsKeyDown(KEY_DOWN)) falloff = fmaxf(falloff - 0.2f*dt, 0.0f);
        density = Clamp(density + GetMouseWheelMove()*0.004f, 0.0f, 0.25f);
    }
    const Mood *md = &moods[mood];

    // Drift forward through the forest; the mouse turns the head
    float yaw = preview? 0.5f*sinf(t*0.15f) : (m.x/SCREEN_WIDTH - 0.5f)*1.6f;
    float pitch = preview? -0.04f : (0.5f - m.y/SCREEN_HEIGHT)*0.6f;
    travel += dt*4.0f;
    camera.position = (Vector3){ 3.0f*sinf(t*0.2f), 2.2f + 0.3f*sinf(t*0.7f), -travel };
    camera.target = (Vector3){ camera.position.x + sinf(yaw)*10.0f, camera.position.y + sinf(pitch)*10.0f, camera.position.z - cosf(yaw)*10.0f };

    SetShaderValue(shader, shader.locs[SHADER_LOC_VECTOR_VIEW], &camera.position, SHADER_UNIFORM_VEC3);
    SetShaderValue(shader, fogLoc, &md->fog, SHADER_UNIFORM_VEC3);
    SetShaderValue(shader, densityLoc, &density, SHADER_UNIFORM_FLOAT);
    SetShaderValue(shader, falloffLoc, &falloff, SHADER_UNIFORM_FLOAT);
    Vector3 sun = Vector3Normalize((Vector3){ -0.5f, 0.55f, -0.4f });
    SetShaderValue(shader, sunLoc, &sun, SHADER_UNIFORM_VEC3);
    SetShaderValue(shader, sunColorLoc, &md->sun, SHADER_UNIFORM_VEC3);
    SetShaderValue(shader, ambientLoc, &md->ambient, SHADER_UNIFORM_VEC3);

    BeginDrawing();
        Color top = ColorFromNormalized((Vector4){ md->skyTop.x, md->skyTop.y, md->skyTop.z, 1.0f });
        Color bottom = ColorFromNormalized((Vector4){ md->fog.x, md->fog.y, md->fog.z, 1.0f });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT/2 + 20, top, bottom);
        DrawRectangle(0, SCREEN_HEIGHT/2 + 20, SCREEN_WIDTH, SCREEN_HEIGHT, bottom);
        BeginMode3D(camera);
            Matrix ground = MatrixTranslate(camera.position.x, 0.0f, camera.position.z);
            DrawMesh(groundMesh, groundMat, ground);
            for (int i = 0; i < TREE_COUNT; i++)
            {
                Vector3 p = Wrapped(i, camera.position.x, camera.position.z);
                float s = treeSize[i];
                if (i%7 == 0)
                {
                    DrawMesh(boulderMesh, boulderMat, MatrixMultiply(MatrixScale(s, s*0.7f, s), MatrixTranslate(p.x, 0.3f*s, p.z)));
                    continue;
                }
                DrawMesh(trunkMesh, trunkMat, MatrixMultiply(MatrixScale(s, s, s), MatrixTranslate(p.x, 0.0f, p.z)));
                DrawMesh(coneMesh, coneMat[i%3], MatrixMultiply(MatrixScale(s, s, s), MatrixTranslate(p.x, 0.9f*s, p.z)));
            }
        EndMode3D();

        if (preview) DrawText(md->name, 14, 12, 28, Fade(WHITE, 0.9f));
        else
        {
            DrawRectangle(0, 0, 500, 106, (Color){ 0, 0, 0, 110 });
            DrawText("Mouse: look   1-5: weather   Wheel or Left/Right: density", 12, 10, 20, LIGHTGRAY);
            DrawText("Up/Down: how fast fog thins with height", 12, 34, 20, LIGHTGRAY);
            DrawText(TextFormat("%s   density %.3f   height falloff %.2f", md->name, density, falloff), 12, 58, 20, WHITE);
            DrawRectangle(12, 86, (int)(density/0.25f*300.0f), 8, WHITE);
            DrawRectangleLines(12, 86, 300, 8, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: fog");

    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 60.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    shader = LoadShader("fog.vs.glsl", "fog.fs.glsl");
    shader.locs[SHADER_LOC_VECTOR_VIEW] = GetShaderLocation(shader, "viewPos");
    fogLoc = GetShaderLocation(shader, "fogColor");
    densityLoc = GetShaderLocation(shader, "density");
    falloffLoc = GetShaderLocation(shader, "heightFalloff");
    sunLoc = GetShaderLocation(shader, "sunDir");
    sunColorLoc = GetShaderLocation(shader, "sunColor");
    ambientLoc = GetShaderLocation(shader, "ambient");

    trunkMesh = GenMeshCylinder(0.25f, 1.2f, 8);
    coneMesh = GenMeshCone(1.3f, 5.5f, 10);
    boulderMesh = GenMeshSphere(1.0f, 12, 12);
    groundMesh = GenMeshPlane(PERIOD*2.4f, PERIOD*2.4f, 1, 1);
    trunkMat = MakeMaterial((Color){ 110, 80, 60, 255 });
    coneMat[0] = MakeMaterial((Color){ 40, 110, 70, 255 });
    coneMat[1] = MakeMaterial((Color){ 60, 130, 80, 255 });
    coneMat[2] = MakeMaterial((Color){ 30, 90, 80, 255 });
    boulderMat = MakeMaterial((Color){ 130, 130, 140, 255 });
    groundMat = MakeMaterial((Color){ 90, 120, 80, 255 });

    for (int i = 0; i < TREE_COUNT; i++)
    {
        int gx = i%GRID, gz = i/GRID;
        treeBase[i] = (Vector2){ gx*SPACING + GetRandomValue(-30, 30)*0.1f, gz*SPACING + GetRandomValue(-30, 30)*0.1f };
        treeSize[i] = 0.8f + GetRandomValue(0, 100)*0.008f;
    }
    SetMood(0);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadMesh(trunkMesh);
    UnloadMesh(coneMesh);
    UnloadMesh(boulderMesh);
    UnloadMesh(groundMesh);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
