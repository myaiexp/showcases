// Immediate-mode ribbons: glowing 3D ribbons trailing moving emitters, every triangle submitted with rlBegin/rlVertex3f
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_EMITTERS 8
#define SEGMENT_TIME 0.05f      // Seconds of path between two ribbon cross-sections

static bool preview = false;
static Camera3D camera = { 0 };
static float yaw = 0.6f, pitch = 0.35f, distance = 11.0f;
static int emitters = 5, segments = 110;
static bool flat = false;       // false: ribbons always face the camera, true: real twisting 3D strips
static float timeNow = 0;

// Where emitter e was at time t: a different knot-like path per emitter, so trails are a pure function of time
static Vector3 Path(int e, float t)
{
    float k = 1.0f + 0.17f*e, p = e*0.9f;
    return (Vector3){ 3.6f*sinf(0.5f*k*t + p) + 1.3f*sinf(1.7f*k*t + 2*p),
                      1.7f*sinf(0.7f*t + 1.4f*p) + 0.7f*cosf(2.9f*t + p),
                      3.6f*cosf(0.43f*k*t + 0.6f*p) + 1.2f*cosf(1.3f*t - p) };
}

// One ribbon: a strip of quads (two triangles each) from the emitter back along its past path
static void DrawRibbon(int e, float width, float alphaScale)
{
    Color head = ColorFromHSV(fmodf(e*47.0f + timeNow*18.0f, 360.0f), 0.8f, 1.0f);
    Vector3 now = Path(e, timeNow);
    Vector3 prevLeft = { 0 }, prevRight = { 0 };
    float prevAlpha = 0;

    rlBegin(RL_TRIANGLES);
    for (int i = 0; i <= segments; i++)
    {
        float age = (float)i/segments;
        Vector3 p = Path(e, timeNow - i*SEGMENT_TIME);
        Vector3 ahead = Path(e, timeNow - (i - 1)*SEGMENT_TIME);
        Vector3 tangent = Vector3Normalize(Vector3Subtract(ahead, p));
        // Camera-facing: widen along tangent x view. Flat: widen along tangent x a slowly swinging axis
        Vector3 axis = flat? (Vector3){ sinf(timeNow*0.5f - i*0.07f), cosf(timeNow*0.5f - i*0.07f), 0.3f } : Vector3Subtract(camera.position, p);
        Vector3 side = Vector3Scale(Vector3Normalize(Vector3CrossProduct(tangent, axis)), width*(1.0f - age)*(0.55f + 0.45f*sinf(i*0.35f - timeNow*6.0f)*sinf(i*0.35f - timeNow*6.0f)));
        Vector3 left = Vector3Add(p, side), right = Vector3Subtract(p, side);
        float alpha = powf(1.0f - age, 1.6f)*alphaScale;

        if (i > 0)
        {
            rlColor4ub(head.r, head.g, head.b, (unsigned char)(prevAlpha*255));
            rlVertex3f(prevLeft.x, prevLeft.y, prevLeft.z);
            rlVertex3f(prevRight.x, prevRight.y, prevRight.z);
            rlColor4ub(head.r, head.g, head.b, (unsigned char)(alpha*255));
            rlVertex3f(right.x, right.y, right.z);

            rlColor4ub(head.r, head.g, head.b, (unsigned char)(prevAlpha*255));
            rlVertex3f(prevLeft.x, prevLeft.y, prevLeft.z);
            rlColor4ub(head.r, head.g, head.b, (unsigned char)(alpha*255));
            rlVertex3f(right.x, right.y, right.z);
            rlVertex3f(left.x, left.y, left.z);
        }
        prevLeft = left; prevRight = right; prevAlpha = alpha;
    }
    rlEnd();

    if (alphaScale < 1.0f) return;      // Only the bright pass carries the emitter
    // The emitter: a camera-facing diamond made of two triangles
    Vector3 toCam = Vector3Normalize(Vector3Subtract(camera.position, now));
    Vector3 sx = Vector3Scale(Vector3Normalize(Vector3CrossProduct(toCam, camera.up)), width*0.9f);
    Vector3 sy = Vector3Scale(Vector3Normalize(Vector3CrossProduct(sx, toCam)), width*0.9f);
    rlBegin(RL_TRIANGLES);
        rlColor4ub(head.r, head.g, head.b, (unsigned char)(255*alphaScale));
        rlVertex3f(now.x + sx.x, now.y + sx.y, now.z + sx.z);
        rlVertex3f(now.x - sy.x, now.y - sy.y, now.z - sy.z);
        rlVertex3f(now.x - sx.x, now.y - sx.y, now.z - sx.z);
        rlVertex3f(now.x + sx.x, now.y + sx.y, now.z + sx.z);
        rlVertex3f(now.x - sx.x, now.y - sx.y, now.z - sx.z);
        rlVertex3f(now.x + sy.x, now.y + sy.y, now.z + sy.z);
    rlEnd();
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    timeNow += dt;
    if (preview) { yaw += dt*0.25f; pitch = 0.3f + 0.15f*sinf(timeNow*0.3f); }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT))
        {
            Vector2 d = GetMouseDelta();
            yaw -= d.x*0.006f; pitch = Clamp(pitch + d.y*0.006f, -1.2f, 1.2f);
        }
        else yaw += dt*0.08f;
        distance = Clamp(distance - GetMouseWheelMove()*0.8f, 5.0f, 20.0f);
        if (IsKeyPressed(KEY_SPACE)) flat = !flat;
        if (IsKeyPressed(KEY_UP)) emitters = (emitters < MAX_EMITTERS)? emitters + 1 : emitters;
        if (IsKeyPressed(KEY_DOWN)) emitters = (emitters > 1)? emitters - 1 : emitters;
        if (IsKeyDown(KEY_RIGHT)) segments = (segments < 200)? segments + 1 : segments;
        if (IsKeyDown(KEY_LEFT)) segments = (segments > 10)? segments - 1 : segments;
    }
    camera.position = (Vector3){ distance*cosf(pitch)*sinf(yaw), distance*sinf(pitch) + 0.5f, distance*cosf(pitch)*cosf(yaw) };

    BeginDrawing();
        ClearBackground((Color){ 6, 6, 14, 255 });
        BeginMode3D(camera);
            DrawGrid(24, 0.8f);
            BeginBlendMode(BLEND_ADDITIVE);
                rlDisableDepthMask();       // Overlapping glow adds up instead of hiding itself
                rlDisableBackfaceCulling(); // Ribbons are seen from both sides
                for (int e = 0; e < emitters; e++)
                {
                    DrawRibbon(e, preview? 0.75f : 0.4f, 0.3f);        // Wide faint halo
                    DrawRibbon(e, preview? 0.32f : 0.15f, 1.0f);        // Bright core
                }
                rlEnableBackfaceCulling();
                rlEnableDepthMask();
            EndBlendMode();
        EndMode3D();

        if (!preview)
        {
            DrawText("Drag: orbit  |  Wheel: zoom  |  Space: ribbon style  |  Up/Down: emitters  |  Left/Right: trail", 12, 12, 18, LIGHTGRAY);
            DrawText(TextFormat("%s ribbons, %d emitters, %d segments, %d triangles", flat? "Flat" : "Camera-facing", emitters, segments, emitters*2*(segments*2 + 2)), 12, SCREEN_HEIGHT - 28, 18, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: immediate-mode ribbons");
    camera.target = (Vector3){ 0, 0.2f, 0 };
    camera.up = (Vector3){ 0, 1, 0 };
    camera.fovy = 50.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    if (preview) { emitters = 4; segments = 100; distance = 9.0f; }
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
