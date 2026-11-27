// Parametric surface: a mesh filled by hand, uploaded dynamic and rewritten every frame with UpdateMeshBuffer
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"
#include "shapes.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define N 56                         // quads per side
#define VERTS ((N + 1)*(N + 1))

static bool preview = false;
static Camera3D camera = { 0 };
static Shader shader = { 0 };
static Model model = { 0 };
static int from = 1, to = 2;
static float morph = 0.0f, hold = 0.0f;       // blend 0..1 and the time spent resting on a shape
static bool morphing = false, grid = true;
static int palette = 0;
static float yaw = 0.6f, pitch = 0.45f, distance = 9.5f;

static Vector3 Point(float u, float v, float t) { return SurfacePoint(from, to, morph, u, v, t); }

// Rewrite every vertex, its normal (from two nearby samples) and its colour
static void FillMesh(float t)
{
    Mesh *m = &model.meshes[0];
    const float e = 0.004f;
    for (int j = 0; j <= N; j++)
    {
        for (int i = 0; i <= N; i++)
        {
            int k = j*(N + 1) + i;
            float u = (float)i/N, v = (float)j/N;
            Vector3 p = Point(u, v, t);
            Vector3 du = Vector3Subtract(Point(u + e, v, t), Point(u - e, v, t)), dv = Vector3Subtract(Point(u, v + e, t), Point(u, v - e, t));
            Vector3 n = Vector3Normalize(Vector3CrossProduct(du, dv));
            if (Vector3Length(Vector3CrossProduct(du, dv)) < 1e-6f) n = (Vector3){ 0, 1, 0 };
            m->vertices[k*3] = p.x; m->vertices[k*3 + 1] = p.y; m->vertices[k*3 + 2] = p.z;
            m->normals[k*3] = n.x; m->normals[k*3 + 1] = n.y; m->normals[k*3 + 2] = n.z;
            float hue = (palette == 0) ? 180.0f + 300.0f*u + 40.0f*sinf(t*0.5f) : (palette == 1) ? 20.0f + 50.0f*v + 30.0f*p.y*0.3f : 280.0f - 120.0f*fabsf(p.y)*0.5f;
            Color c = ColorFromHSV(fmodf(hue + 360.0f, 360.0f), 0.8f, 0.95f);
            m->colors[k*4] = c.r; m->colors[k*4 + 1] = c.g; m->colors[k*4 + 2] = c.b; m->colors[k*4 + 3] = 255;
        }
    }
    UpdateMeshBuffer(*m, 0, m->vertices, VERTS*3*sizeof(float), 0);    // buffer 0: positions
    UpdateMeshBuffer(*m, 2, m->normals, VERTS*3*sizeof(float), 0);     // buffer 2: normals
    UpdateMeshBuffer(*m, 3, m->colors, VERTS*4, 0);                    // buffer 3: colours
}

static void MorphTo(int next)
{
    if (next == to && !morphing) return;
    if (morphing && morph > 0.5f) from = to;
    to = next; morph = 0.0f; morphing = true; hold = 0.0f;
}

static void BuildMesh(void)
{
    Mesh mesh = { 0 };
    mesh.vertexCount = VERTS;
    mesh.triangleCount = N*N*2;
    mesh.vertices = MemAlloc(VERTS*3*sizeof(float));
    mesh.normals = MemAlloc(VERTS*3*sizeof(float));
    mesh.texcoords = MemAlloc(VERTS*2*sizeof(float));
    mesh.colors = MemAlloc(VERTS*4);
    mesh.indices = MemAlloc(N*N*6*sizeof(unsigned short));
    for (int j = 0; j <= N; j++) for (int i = 0; i <= N; i++)
    {
        mesh.texcoords[(j*(N + 1) + i)*2] = (float)i/N; mesh.texcoords[(j*(N + 1) + i)*2 + 1] = (float)j/N;
    }
    int q = 0;
    for (int j = 0; j < N; j++) for (int i = 0; i < N; i++)
    {
        unsigned short a = (unsigned short)(j*(N + 1) + i), b = (unsigned short)(a + 1), c = (unsigned short)(a + N + 1), d = (unsigned short)(c + 1);
        mesh.indices[q++] = a; mesh.indices[q++] = c; mesh.indices[q++] = b;
        mesh.indices[q++] = b; mesh.indices[q++] = c; mesh.indices[q++] = d;
    }
    UploadMesh(&mesh, true);                       // dynamic: its buffers will be rewritten
    model = LoadModelFromMesh(mesh);
    model.materials[0].shader = shader;
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), t = (float)GetTime();

    if (!preview)
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { Vector2 d = GetMouseDelta(); yaw -= d.x*0.008f; pitch = Clamp(pitch + d.y*0.008f, -1.3f, 1.4f); }
        else yaw += dt*0.1f;
        distance = Clamp(distance - GetMouseWheelMove()*0.6f, 6.0f, 20.0f);
        for (int k = 0; k < SHAPE_COUNT; k++) if (IsKeyPressed(KEY_ONE + k)) MorphTo(k);
        if (IsKeyPressed(KEY_RIGHT)) MorphTo((to + 1)%SHAPE_COUNT);
        if (IsKeyPressed(KEY_LEFT)) MorphTo((to + SHAPE_COUNT - 1)%SHAPE_COUNT);
        if (IsKeyPressed(KEY_C)) palette = (palette + 1)%3;
        if (IsKeyPressed(KEY_G)) grid = !grid;
    }
    else yaw += dt*0.3f;
    if (morphing) { morph += dt*0.45f; if (morph >= 1.0f) { morph = 1.0f; morphing = false; from = to; morph = 0.0f; } }
    else { hold += dt; if (hold > (preview ? 3.0f : 7.0f)) MorphTo((to + 1)%SHAPE_COUNT); }
    float eased = morph*morph*(3.0f - 2.0f*morph);
    float keep = morph; morph = eased;
    FillMesh(t);
    morph = keep;

    camera.position = (Vector3){ distance*cosf(pitch)*sinf(yaw), distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) };
    SetShaderValue(shader, shader.locs[SHADER_LOC_VECTOR_VIEW], &camera.position, SHADER_UNIFORM_VEC3);

    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 10, 12, 24, 255 }, (Color){ 26, 22, 48, 255 });
        BeginMode3D(camera);
            rlDisableBackfaceCulling();
            DrawModel(model, Vector3Zero(), 1.0f, WHITE);
            rlEnableBackfaceCulling();
            if (grid)      // every 8th row and column of the grid as lines
            {
                const float *v = model.meshes[0].vertices;
                for (int a = 0; a <= N; a += 8)
                    for (int s = 0; s < N; s++)
                    {
                        int r0 = a*(N + 1) + s, r1 = r0 + 1, c0 = s*(N + 1) + a, c1 = c0 + N + 1;
                        DrawLine3D((Vector3){ v[r0*3], v[r0*3 + 1], v[r0*3 + 2] }, (Vector3){ v[r1*3], v[r1*3 + 1], v[r1*3 + 2] }, Fade(WHITE, 0.35f));
                        DrawLine3D((Vector3){ v[c0*3], v[c0*3 + 1], v[c0*3 + 2] }, (Vector3){ v[c1*3], v[c1*3 + 1], v[c1*3 + 2] }, Fade(WHITE, 0.35f));
                    }
            }
            for (int i = 1; i <= 4; i++) DrawCircle3D((Vector3){ 0, -3.2f, 0 }, i*1.6f, (Vector3){ 1, 0, 0 }, 90.0f, Fade(SKYBLUE, 0.25f));
        EndMode3D();
        if (!preview)
        {
            DrawText("Drag orbit | wheel zoom | 1-5 or arrows shape", 12, 10, 20, LIGHTGRAY);
            DrawText(TextFormat("C colours | G grid | %s", shapeNames[morphing ? to : from]), 12, 34, 20, LIGHTGRAY);
        }
        else DrawText(shapeNames[morphing && morph > 0.5f ? to : from], 12, SCREEN_HEIGHT - 34, 24, WHITE);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: parametric surface");

    camera.target = (Vector3){ 0.0f, 0.0f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 45.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    shader = LoadShader("surf.vs.glsl", "surf.fs.glsl");
    shader.locs[SHADER_LOC_VECTOR_VIEW] = GetShaderLocation(shader, "viewPos");
    BuildMesh();
    from = 1; to = 2;

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadModel(model);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
