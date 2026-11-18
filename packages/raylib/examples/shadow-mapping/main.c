// Shadow mapping: the scene is drawn into a depth texture from the sun, then sampled with PCF filtering
#include "raylib.h"
#include <stddef.h>
#include "raymath.h"
#include "rlgl.h"
#include "shadowmap.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAP_SIZE 1024
#define OBJECT_COUNT 8      // The last one is the floor

typedef struct Object {
    Mesh mesh;
    Material material;
    Vector3 position;
    Vector3 axis;
    float spin;
    float scale;
    int motion;                 // 0 still, 1 bobs, 2 bounces
} Object;

static bool preview = false;
static Camera3D camera = { 0 };
static Shader litShader, depthShader;
static Material shadowPass;         // The plain default material the depth pass draws with
static RenderTexture2D shadowMap;
static Object objects[OBJECT_COUNT];
static int lightVPLoc, lightDirLoc, pcfLoc, texelLoc, checkerLoc;
static int pcf = 1;
static float sunAngle = 0.6f;
static bool sunMoves = true;
static bool showDepth = true;
static float yaw = 0.55f, pitch = 0.55f, distance = 21.0f;

static Object MakeObject(Mesh mesh, float x, float y, float z, float spin, float scale, int motion)
{
    Object o = { 0 };
    o.mesh = mesh;
    o.position = (Vector3){ x, y, z };
    o.axis = (Vector3){ 0.3f, 1.0f, 0.2f };
    o.spin = spin;
    o.scale = scale;
    o.motion = motion;
    return o;
}

static Matrix ObjectMatrix(const Object *o, float t)
{
    Vector3 p = o->position;
    if (o->motion == 1) p.y += 0.5f*sinf(t*1.7f);                     // The knot bobs, so its shadow breathes
    if (o->motion == 2) p.y += fabsf(sinf(t*2.1f))*2.5f;              // The ball bounces
    Matrix m = MatrixMultiply(MatrixScale(o->scale, o->scale, o->scale), MatrixRotate(o->axis, o->spin*t));
    return MatrixMultiply(m, MatrixTranslate(p.x, p.y, p.z));
}

static void DrawObjects(bool depthOnly, float t)
{
    for (int i = 0; i < OBJECT_COUNT; i++)
    {
        if (depthOnly && i == OBJECT_COUNT - 1) continue;      // The floor only receives
        if (!depthOnly) { int isFloor = (i == OBJECT_COUNT - 1); SetShaderValue(litShader, checkerLoc, &isFloor, SHADER_UNIFORM_INT); }
        DrawMesh(objects[i].mesh, depthOnly? shadowPass : objects[i].material, ObjectMatrix(&objects[i], t));
    }
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();

    if (preview) { sunMoves = true; yaw += dt*0.05f; }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { Vector2 d = GetMouseDelta(); yaw -= d.x*0.006f; pitch = Clamp(pitch + d.y*0.005f, 0.15f, 1.4f); }
        distance = Clamp(distance - GetMouseWheelMove()*1.0f, 10.0f, 34.0f);
        if (IsKeyPressed(KEY_SPACE)) sunMoves = !sunMoves;
        if (IsKeyDown(KEY_LEFT)) sunAngle -= dt*1.2f;
        if (IsKeyDown(KEY_RIGHT)) sunAngle += dt*1.2f;
        for (int i = 0; i < 3; i++) if (IsKeyPressed(KEY_ONE + i)) pcf = i;
        if (IsKeyPressed(KEY_D)) showDepth = !showDepth;
    }
    if (sunMoves) sunAngle += dt*0.35f;
    camera.position = (Vector3){ distance*cosf(pitch)*sinf(yaw), distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) };

    // The sun: an orthographic camera looking at the middle of the scene
    Vector3 lightDir = Vector3Normalize((Vector3){ 0.8f*cosf(sunAngle), 0.62f + 0.15f*sinf(sunAngle*0.5f), 0.8f*sinf(sunAngle) });
    Camera3D lightCam = { 0 };
    lightCam.position = Vector3Scale(lightDir, 24.0f);
    lightCam.target = (Vector3){ 0.0f, 0.0f, 0.0f };
    lightCam.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    lightCam.fovy = 26.0f;              // For an orthographic camera: the height of the view in world units
    lightCam.projection = CAMERA_ORTHOGRAPHIC;

    BeginDrawing();
        // Pass 1: depth from the light into the shadow map. Front faces are culled, which keeps surfaces from shadowing themselves
        double nearPlane = rlGetCullDistanceNear(), farPlane = rlGetCullDistanceFar();
        Matrix lightVP = MatrixIdentity();
        BeginTextureMode(shadowMap);
            ClearBackground(WHITE);
            rlSetClipPlanes(1.0, 60.0);
            BeginMode3D(lightCam);
                lightVP = MatrixMultiply(rlGetMatrixModelview(), rlGetMatrixProjection());
                rlSetCullFace(RL_CULL_FACE_FRONT);
                DrawObjects(true, t);
                rlSetCullFace(RL_CULL_FACE_BACK);
            EndMode3D();
            rlSetClipPlanes(nearPlane, farPlane);
        EndTextureMode();

        SetShaderValueMatrix(litShader, lightVPLoc, lightVP);
        SetShaderValue(litShader, lightDirLoc, &lightDir, SHADER_UNIFORM_VEC3);
        SetShaderValue(litShader, litShader.locs[SHADER_LOC_VECTOR_VIEW], &camera.position, SHADER_UNIFORM_VEC3);
        SetShaderValue(litShader, pcfLoc, &pcf, SHADER_UNIFORM_INT);

        // Pass 2: the scene from the camera, the shader comparing each pixel's light-space depth with the map
        ClearBackground((Color){ 150, 190, 230, 255 });
        BeginMode3D(camera);
            DrawObjects(false, t);
            DrawSphere(lightCam.position, 0.6f, (Color){ 255, 220, 100, 255 });
        EndMode3D();

        if (showDepth)
        {
            Rectangle dst = { SCREEN_WIDTH - 150.0f, preview? 10.0f : 66.0f, 140.0f, 140.0f };
            BeginShaderMode(depthShader);
                DrawTexturePro(shadowMap.depth, (Rectangle){ 0, 0, MAP_SIZE, -MAP_SIZE }, dst, (Vector2){ 0, 0 }, 0.0f, WHITE);
            EndShaderMode();
            DrawRectangleLinesEx(dst, 2.0f, WHITE);
        }
        if (!preview)
        {
            const char *names[3] = { "hard (1 tap)", "PCF 3x3", "PCF 5x5" };
            DrawText("Drag: orbit   Wheel: zoom   Left/Right: move the sun   Space: sun on/off", 12, 10, 20, DARKBLUE);
            DrawText(TextFormat("1-3: shadow filter = %s   D: depth map (top right)", names[pcf]), 12, 34, 20, DARKBLUE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: shadow mapping");

    camera.target = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 40.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    shadowMap = LoadShadowMap(MAP_SIZE);
    litShader = LoadShader("lit.vs.glsl", "lit.fs.glsl");
    depthShader = LoadShader(NULL, "depthview.fs.glsl");
    litShader.locs[SHADER_LOC_VECTOR_VIEW] = GetShaderLocation(litShader, "viewPos");
    // DrawMesh binds each material map to its own texture slot, so the shadow map rides in the emission map
    litShader.locs[SHADER_LOC_MAP_EMISSION] = GetShaderLocation(litShader, "shadowMap");
    lightVPLoc = GetShaderLocation(litShader, "lightVP");
    lightDirLoc = GetShaderLocation(litShader, "lightDir");
    pcfLoc = GetShaderLocation(litShader, "pcfRadius");
    texelLoc = GetShaderLocation(litShader, "texel");
    checkerLoc = GetShaderLocation(litShader, "checker");
    float texel = 1.0f/MAP_SIZE;
    SetShaderValue(litShader, texelLoc, &texel, SHADER_UNIFORM_FLOAT);
    shadowPass = LoadMaterialDefault();

    const Color tints[OBJECT_COUNT] = { { 230, 90, 80, 255 }, { 90, 150, 240, 255 }, { 240, 200, 80, 255 }, { 120, 210, 130, 255 },
                                        { 200, 120, 230, 255 }, { 250, 160, 90, 255 }, { 235, 235, 240, 255 }, { 255, 255, 255, 255 } };
    objects[0] = MakeObject(GenMeshCube(2.0f, 3.0f, 2.0f), -4.0f, 1.5f, -2.0f, 0.3f, 1.0f, 0);
    objects[1] = MakeObject(GenMeshCylinder(0.8f, 6.0f, 24), 3.5f, 0.0f, -3.0f, 0.0f, 1.0f, 0);
    objects[2] = MakeObject(GenMeshKnot(0.45f, 1.5f, 20, 80), 0.0f, 2.8f, 1.0f, 0.6f, 1.0f, 1);
    objects[3] = MakeObject(GenMeshSphere(1.0f, 24, 24), 4.0f, 1.0f, 3.5f, 0.0f, 0.9f, 2);
    objects[4] = MakeObject(GenMeshCone(1.4f, 3.5f, 20), -4.5f, 0.0f, 4.0f, 0.0f, 1.0f, 0);
    objects[5] = MakeObject(GenMeshTorus(0.5f, 1.8f, 20, 40), -1.0f, 1.6f, -5.0f, 0.0f, 1.0f, 0);
    objects[6] = MakeObject(GenMeshCube(1.2f, 1.2f, 1.2f), 1.0f, 0.6f, 5.0f, 0.8f, 1.0f, 0);
    objects[7] = MakeObject(GenMeshPlane(40.0f, 40.0f, 1, 1), 0.0f, 0.0f, 0.0f, 0.0f, 1.0f, 0);
    for (int i = 0; i < OBJECT_COUNT; i++)
    {
        objects[i].material = LoadMaterialDefault();
        objects[i].material.shader = litShader;
        objects[i].material.maps[MATERIAL_MAP_DIFFUSE].color = tints[i];
        objects[i].material.maps[MATERIAL_MAP_EMISSION].texture = shadowMap.depth;
    }
    if (shadowMap.id == 0) TraceLog(LOG_ERROR, "SHADOWMAP: no depth framebuffer on this device");

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < OBJECT_COUNT; i++) UnloadMesh(objects[i].mesh);
    UnloadShadowMap(shadowMap);
    UnloadShader(litShader);
    UnloadShader(depthShader);
    CloseWindow();
    return 0;
}
