// 3D picking: a mouse ray against boxes, spheres and meshes, with hover lift and drag across the ground
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <float.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_THINGS 9
#define MESH_KINDS 3

typedef enum { BOX, SPHERE, MESHY } Kind;
typedef struct { Kind kind; const char *name; float x, z, restY, size, spin, lift; int mesh; Color color; } Thing;

static bool preview = false;            // Gallery card: a fake cursor does the picking
static Thing things[MAX_THINGS];
static Model models[MESH_KINDS];
static Matrix transforms[MAX_THINGS];   // Each mesh's model matrix, shared by drawing and the ray test
static Camera3D camera = { 0 };
static float yaw = 0.5f;
static int hover = -1, grabbed = -1;
static Vector3 grabOffset = { 0 };
static RayCollision lastHit = { 0 };
static bool demoDown = false;

static float Y(const Thing *t) { return t->restY + t->lift; }

static Matrix MeshMatrix(const Thing *t)
{
    return MatrixMultiply(MatrixMultiply(MatrixScale(t->size, t->size, t->size), MatrixRotateY(t->spin)), MatrixTranslate(t->x, Y(t), t->z));
}

static BoundingBox BoxOf(const Thing *t)
{
    Vector3 c = { t->x, Y(t), t->z }, h = { t->size/2.0f, t->size/2.0f, t->size/2.0f };
    return (BoundingBox){ Vector3Subtract(c, h), Vector3Add(c, h) };
}

static void AddThing(Kind kind, const char *name, float x, float z, float size, int mesh, float hue)
{
    static int n = 0;
    Thing t = { kind, name, x, z, size/2.0f, size, 0.3f*n, 0.0f, mesh, ColorFromHSV(hue, 0.55f, 0.95f) };
    if (kind == MESHY) { BoundingBox bb = GetMeshBoundingBox(models[mesh].meshes[0]); t.restY = -bb.min.y*size; }
    things[n++] = t;
}

// The nearest thing the ray touches, found with whichever test fits its shape
static int Pick(Ray ray, RayCollision *best)
{
    int found = -1; best->hit = false; best->distance = FLT_MAX;
    for (int i = 0; i < MAX_THINGS; i++)
    {
        Thing *t = &things[i]; RayCollision hit;
        if (t->kind == BOX) hit = GetRayCollisionBox(ray, BoxOf(t));
        else if (t->kind == SPHERE) hit = GetRayCollisionSphere(ray, (Vector3){ t->x, Y(t), t->z }, t->size/2.0f);
        else hit = GetRayCollisionMesh(ray, models[t->mesh].meshes[0], transforms[i]);
        if (hit.hit && hit.distance < best->distance) { *best = hit; found = i; }
    }
    return found;
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.1f);
    double time = GetTime();
    if (!preview) { if (IsKeyDown(KEY_LEFT)) yaw -= dt; if (IsKeyDown(KEY_RIGHT)) yaw += dt; }
    camera.position = (Vector3){ sinf(yaw)*13.0f, 9.0f, cosf(yaw)*13.0f };

    // The pointer: the mouse, or a fake one wandering over the scene (it presses for a few seconds of every cycle)
    Vector2 cursor = GetMousePosition();
    bool pressed = IsMouseButtonPressed(MOUSE_BUTTON_LEFT), down = IsMouseButtonDown(MOUSE_BUTTON_LEFT);
    if (preview)
    {
        float t = (float)time, cycle = fmodf(t, 9.0f);
        cursor = (Vector2){ 400.0f + 250.0f*sinf(t*0.7f), 270.0f + 110.0f*sinf(t*1.1f + 1.0f) };
        bool want = (cycle > 2.5f && cycle < 5.0f) || (cycle > 6.0f && cycle < 8.0f);
        pressed = want && !demoDown; down = want; demoDown = want;
    }
    for (int i = 0; i < MAX_THINGS; i++) { things[i].spin += dt*(i == hover? 1.6f : 0.25f); transforms[i] = MeshMatrix(&things[i]); }

    Ray ray = GetScreenToWorldRay(cursor, camera);
    if (grabbed < 0) { hover = Pick(ray, &lastHit); if (hover < 0) lastHit.hit = false; }
    if (pressed && hover >= 0)
    {
        grabbed = hover;
        grabOffset = (Vector3){ things[grabbed].x - lastHit.point.x, lastHit.point.y, things[grabbed].z - lastHit.point.z };
    }
    if (!down) grabbed = -1;
    if (grabbed >= 0)
    {
        // Slide along the horizontal plane through the grab point: a big quad, tested as a ray collision
        float h = grabOffset.y; const float e = 40.0f;
        RayCollision p = GetRayCollisionQuad(ray, (Vector3){ -e, h, -e }, (Vector3){ -e, h, e }, (Vector3){ e, h, e }, (Vector3){ e, h, -e });
        if (p.hit) { things[grabbed].x = Clamp(p.point.x + grabOffset.x, -8.0f, 8.0f); things[grabbed].z = Clamp(p.point.z + grabOffset.z, -6.0f, 6.0f); }
    }
    for (int i = 0; i < MAX_THINGS; i++)
    {
        float want = (i == grabbed)? 0.9f : (i == hover? 0.3f : 0.0f);
        things[i].lift += (want - things[i].lift)*(1.0f - expf(-12.0f*dt));
    }

    BeginDrawing();
        ClearBackground((Color){ 18, 20, 32, 255 });
        BeginMode3D(camera);
            DrawGrid(20, 1.0f);
            for (int i = 0; i < MAX_THINGS; i++)
            {
                Thing *t = &things[i];
                bool lit = (i == hover) || (i == grabbed);
                Color c = lit? ColorBrightness(t->color, 0.3f) : t->color;
                float shadow = t->size*0.5f*(1.0f - 0.2f*t->lift);
                DrawCylinder((Vector3){ t->x, 0.01f, t->z }, shadow, shadow, 0.01f, 20, Fade(BLACK, 0.5f));
                if (t->kind == BOX) { DrawCubeV((Vector3){ t->x, Y(t), t->z }, (Vector3){ t->size, t->size, t->size }, c); DrawBoundingBox(BoxOf(t), Fade(BLACK, 0.5f)); }
                else if (t->kind == SPHERE) { DrawSphereEx((Vector3){ t->x, Y(t), t->z }, t->size/2.0f, 16, 24, c); DrawSphereWires((Vector3){ t->x, Y(t), t->z }, t->size/2.0f, 8, 12, Fade(BLACK, 0.25f)); }
                else
                {
                    Vector3 at = { t->x, Y(t), t->z }, sc = { t->size, t->size, t->size };
                    DrawModelEx(models[t->mesh], at, (Vector3){ 0, 1, 0 }, t->spin*RAD2DEG, sc, c);
                    DrawModelWiresEx(models[t->mesh], at, (Vector3){ 0, 1, 0 }, t->spin*RAD2DEG, sc, Fade(BLACK, 0.4f));
                }
                if (lit) DrawBoundingBox((BoundingBox){ (Vector3){ t->x - t->size*0.6f, Y(t) - t->size*0.6f, t->z - t->size*0.6f }, (Vector3){ t->x + t->size*0.6f, Y(t) + t->size*0.6f, t->z + t->size*0.6f } }, GOLD);
            }
            if (lastHit.hit && grabbed < 0)
            {
                DrawSphere(lastHit.point, 0.1f, RED);
                DrawLine3D(lastHit.point, Vector3Add(lastHit.point, Vector3Scale(lastHit.normal, 0.8f)), RED);
            }
        EndMode3D();

        if (preview)
        {
            DrawCircleV(cursor, 8.0f, Fade(WHITE, 0.9f));
            DrawCircleLinesV(cursor, down? 18.0f : 12.0f, down? GOLD : WHITE);
            if (hover >= 0) DrawText(things[hover].name, (int)cursor.x + 24, (int)cursor.y - 10, 24, GOLD);
        }
        else
        {
            DrawText("Hover to pick, drag to move across the ground   Left/Right: turn the view", 20, 20, 20, LIGHTGRAY);
            if (hover >= 0) DrawText(TextFormat("%s   hit at %.1f m   normal (%.0f, %.0f, %.0f)", things[hover].name, lastHit.distance, lastHit.normal.x, lastHit.normal.y, lastHit.normal.z), 20, SCREEN_HEIGHT - 34, 20, GOLD);
            else DrawText("Nothing under the ray", 20, SCREEN_HEIGHT - 34, 20, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: 3D picking");
    camera.target = (Vector3){ 0, 0.5f, 0 };
    camera.up = (Vector3){ 0, 1, 0 };
    camera.fovy = 45.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    models[0] = LoadModelFromMesh(GenMeshTorus(0.25f, 1.0f, 16, 24));
    models[1] = LoadModelFromMesh(GenMeshCone(0.6f, 1.6f, 16));
    models[2] = LoadModelFromMesh(GenMeshCylinder(0.5f, 1.4f, 16));
    AddThing(BOX, "Crate", -5.0f, -2.5f, 1.8f, 0, 20.0f);
    AddThing(BOX, "Cube", 4.5f, 3.0f, 1.4f, 0, 200.0f);
    AddThing(BOX, "Slab", 0.5f, 4.0f, 1.2f, 0, 280.0f);
    AddThing(SPHERE, "Ball", -2.0f, 1.0f, 1.8f, 0, 350.0f);
    AddThing(SPHERE, "Marble", 3.0f, -3.5f, 1.2f, 0, 160.0f);
    AddThing(SPHERE, "Pearl", -5.5f, 3.5f, 1.0f, 0, 50.0f);
    AddThing(MESHY, "Ring (mesh)", 1.0f, -1.0f, 1.8f, 0, 190.0f);
    AddThing(MESHY, "Cone (mesh)", 6.0f, 0.0f, 1.5f, 1, 310.0f);
    AddThing(MESHY, "Pillar (mesh)", -3.0f, -4.5f, 1.5f, 2, 90.0f);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < MESH_KINDS; i++) UnloadModel(models[i]);
    CloseWindow();
    return 0;
}
