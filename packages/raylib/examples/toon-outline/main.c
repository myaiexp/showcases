// Toon shading: banded cel lighting plus inverted-hull outlines drawn with front-face culling
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define PROP_COUNT 5

typedef struct Prop {
    Mesh mesh;
    Material toon;
    Vector3 position;
    float scale;
    float spin;
    bool outlined;
} Prop;

static bool preview = false;
static Camera3D camera = { 0 };
static Shader toonShader, outlineShader;
static Material inkMaterial;
static Prop props[PROP_COUNT + 1];      // The last one is the floor
static int lightLoc, bandsLoc, thicknessLoc, inkLoc;
static int bands = 4;
static float thickness = 3.0f;
static bool outlines = true;
static float lightAzimuth = 0.8f, lightHeight = 0.9f;

static Matrix PropTransform(const Prop *p, float t)
{
    Matrix m = MatrixMultiply(MatrixScale(p->scale, p->scale, p->scale), MatrixRotate((Vector3){ 0.3f, 1.0f, 0.2f }, t*p->spin));
    return MatrixMultiply(m, MatrixTranslate(p->position.x, p->position.y, p->position.z));
}

static Material ToonMaterial(Color color)
{
    Material m = LoadMaterialDefault();
    m.shader = toonShader;
    m.maps[MATERIAL_MAP_DIFFUSE].color = color;
    return m;
}

static void UpdateDrawFrame(void)
{
    float t = (float)GetTime();

    if (preview)
    {
        lightAzimuth = t*0.8f;
        lightHeight = 0.9f;
        bands = 3 + (int)(t/4.0f)%3;
        thickness = 3.0f;
    }
    else
    {
        if (IsCursorOnScreen())
        {
            Vector2 m = GetMousePosition();
            lightAzimuth = (m.x/SCREEN_WIDTH)*2.0f*PI;
            lightHeight = Lerp(2.2f, 0.25f, m.y/SCREEN_HEIGHT);
        }
        if (IsKeyPressed(KEY_UP)) bands = (bands < 8)? bands + 1 : 8;
        if (IsKeyPressed(KEY_DOWN)) bands = (bands > 0)? bands - 1 : 0;
        if (IsKeyPressed(KEY_RIGHT)) thickness = fminf(thickness + 1.0f, 12.0f);
        if (IsKeyPressed(KEY_LEFT)) thickness = fmaxf(thickness - 1.0f, 1.0f);
        if (IsKeyPressed(KEY_O)) outlines = !outlines;
    }
    Vector3 lightDir = Vector3Normalize((Vector3){ cosf(lightAzimuth), lightHeight, sinf(lightAzimuth) });
    float yaw = 0.5f + 0.35f*sinf(t*0.2f);
    camera.position = (Vector3){ 10.0f*sinf(yaw), 4.6f, 10.0f*cosf(yaw) };

    SetShaderValue(toonShader, lightLoc, &lightDir, SHADER_UNIFORM_VEC3);
    SetShaderValue(toonShader, toonShader.locs[SHADER_LOC_VECTOR_VIEW], &camera.position, SHADER_UNIFORM_VEC3);
    SetShaderValue(toonShader, bandsLoc, &bands, SHADER_UNIFORM_INT);
    SetShaderValue(outlineShader, thicknessLoc, &thickness, SHADER_UNIFORM_FLOAT);

    BeginDrawing();
        ClearBackground((Color){ 255, 236, 200, 255 });
        BeginMode3D(camera);
            // Pass 1, the hull: front faces are culled, so only the back of each slightly inflated copy
            // shows around the silhouette, in flat ink
            if (outlines)
            {
                rlSetCullFace(RL_CULL_FACE_FRONT);
                for (int i = 0; i < PROP_COUNT; i++) if (props[i].outlined) DrawMesh(props[i].mesh, inkMaterial, PropTransform(&props[i], t));
                rlSetCullFace(RL_CULL_FACE_BACK);
            }
            // Pass 2: the banded shading itself
            for (int i = 0; i <= PROP_COUNT; i++) DrawMesh(props[i].mesh, props[i].toon, PropTransform(&props[i], t));
            DrawSphere(Vector3Scale(lightDir, 9.0f), 0.35f, (Color){ 255, 200, 60, 255 });
        EndMode3D();

        if (!preview)
        {
            Color ink = (Color){ 60, 40, 50, 255 };
            DrawText("Mouse: move the sun   Up/Down: tone bands", 12, 10, 20, ink);
            DrawText("Left/Right: line width   O: outlines on/off", 12, 34, 20, ink);
            DrawText(TextFormat("%s   line %.0f px   outlines %s", bands > 0? TextFormat("%d bands", bands) : "smooth", thickness, outlines? "on" : "off"), 12, 58, 20, ink);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: toon shading");

    camera.target = (Vector3){ 0.0f, 1.2f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 42.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    toonShader = LoadShader("toon.vs.glsl", "toon.fs.glsl");
    toonShader.locs[SHADER_LOC_VECTOR_VIEW] = GetShaderLocation(toonShader, "viewPos");
    lightLoc = GetShaderLocation(toonShader, "lightDir");
    bandsLoc = GetShaderLocation(toonShader, "bands");
    outlineShader = LoadShader("outline.vs.glsl", "outline.fs.glsl");
    thicknessLoc = GetShaderLocation(outlineShader, "thickness");
    inkLoc = GetShaderLocation(outlineShader, "ink");
    float ink[4] = { 0.16f, 0.1f, 0.14f, 1.0f };
    SetShaderValue(outlineShader, inkLoc, ink, SHADER_UNIFORM_VEC4);
    inkMaterial = LoadMaterialDefault();
    inkMaterial.shader = outlineShader;

    props[0] = (Prop){ GenMeshKnot(0.55f, 1.7f, 24, 120), ToonMaterial((Color){ 255, 120, 90, 255 }), { 0.0f, 2.0f, 0.0f }, 1.0f, 0.5f, true };
    props[1] = (Prop){ GenMeshTorus(0.45f, 1.6f, 24, 64), ToonMaterial((Color){ 90, 170, 255, 255 }), { -4.2f, 1.9f, 0.5f }, 1.0f, 0.7f, true };
    props[2] = (Prop){ GenMeshSphere(1.4f, 36, 36), ToonMaterial((Color){ 120, 220, 140, 255 }), { 4.0f, 1.4f, 0.0f }, 1.0f, 0.0f, true };
    props[3] = (Prop){ GenMeshSphere(0.7f, 28, 28), ToonMaterial((Color){ 255, 210, 80, 255 }), { -2.0f, 0.7f, 3.0f }, 1.0f, 0.0f, true };
    props[4] = (Prop){ GenMeshTorus(0.3f, 1.0f, 20, 48), ToonMaterial((Color){ 200, 130, 240, 255 }), { 2.2f, 0.9f, 3.2f }, 1.0f, -0.9f, true };
    props[5] = (Prop){ GenMeshPlane(30.0f, 30.0f, 1, 1), ToonMaterial((Color){ 236, 190, 140, 255 }), { 0.0f, 0.0f, 0.0f }, 1.0f, 0.0f, false };

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i <= PROP_COUNT; i++) UnloadMesh(props[i].mesh);
    UnloadShader(toonShader);
    UnloadShader(outlineShader);
    CloseWindow();
    return 0;
}
