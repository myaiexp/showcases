// Quaternion slerp: one plane turns between four keyframes, by QuaternionSlerp and by Euler angles
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"
#include <stdio.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define KEYS 4
#define SEGMENT_TIME 2.4f       // Seconds spent between two keyframes
#define PATH_SAMPLES 40
#define SPHERE_R 1.55f

static bool preview = false;
static Camera3D camera = { 0 };
static Quaternion keys[KEYS];
static float clockTime = 0.0f;  // 0..KEYS*SEGMENT_TIME, loops
static bool playing = true;
static int selected = 0;        // The keyframe a drag edits
static bool dragging = false;

static const Vector3 slerpPos = { -2.5f, 0.0f, 0.0f };
static const Vector3 eulerPos = { 2.5f, 0.0f, 0.0f };

// Interpolates two orientations both ways: u in 0..1
static Quaternion BySlerp(Quaternion a, Quaternion b, float u) { return QuaternionSlerp(a, b, u); }

static Quaternion ByEuler(Quaternion a, Quaternion b, float u)
{
    Vector3 ea = QuaternionToEuler(a), eb = QuaternionToEuler(b);   // Three angles, each lerped on its own
    Vector3 e = Vector3Lerp(ea, eb, u);
    return QuaternionFromEuler(e.x, e.y, e.z);
}

static void DrawJet(Vector3 pos, Quaternion q, float alpha)
{
    Matrix m = MatrixMultiply(QuaternionToMatrix(q), MatrixTranslate(pos.x, pos.y, pos.z));
    rlPushMatrix();
    rlMultMatrixf(MatrixToFloat(m));
        DrawCubeV((Vector3){ 0, 0, 0 }, (Vector3){ 1.7f, 0.28f, 0.34f }, Fade(SKYBLUE, alpha));
        DrawCubeV((Vector3){ -0.1f, 0, 0 }, (Vector3){ 0.5f, 0.06f, 2.0f }, Fade(RAYWHITE, alpha));
        DrawCubeV((Vector3){ -0.75f, 0.28f, 0 }, (Vector3){ 0.32f, 0.5f, 0.06f }, Fade(ORANGE, alpha));
        DrawCubeV((Vector3){ 0.95f, 0, 0 }, (Vector3){ 0.3f, 0.2f, 0.2f }, Fade(RED, alpha));
        DrawCubeWiresV((Vector3){ -0.1f, 0, 0 }, (Vector3){ 0.5f, 0.06f, 2.0f }, Fade(DARKGRAY, alpha));
        DrawCubeWiresV((Vector3){ 0, 0, 0 }, (Vector3){ 1.7f, 0.28f, 0.34f }, Fade(DARKBLUE, alpha));
        DrawLine3D((Vector3){ 0, 0, 0 }, (Vector3){ 1.3f, 0, 0 }, RED);          // The gizmo axes ride along
        DrawLine3D((Vector3){ 0, 0, 0 }, (Vector3){ 0, 1.1f, 0 }, GREEN);
        DrawLine3D((Vector3){ 0, 0, 0 }, (Vector3){ 0, 0, 1.3f }, BLUE);
    rlPopMatrix();
}

// The path the nose takes through the current segment, as a polyline on the sphere
static void DrawNosePath(Vector3 pos, Quaternion (*method)(Quaternion, Quaternion, float), Quaternion a, Quaternion b, Color color)
{
    Vector3 nose = { SPHERE_R, 0, 0 };
    Vector3 last = Vector3Add(pos, Vector3RotateByQuaternion(nose, a));
    for (int i = 1; i <= PATH_SAMPLES; i++)
    {
        Vector3 p = Vector3Add(pos, Vector3RotateByQuaternion(nose, method(a, b, (float)i/PATH_SAMPLES)));
        DrawLine3D(last, p, color);
        last = p;
    }
}

// How far the orientation turns per step along the segment: flat for slerp, uneven for Euler
static void DrawSpeedGraph(Rectangle r, Quaternion (*method)(Quaternion, Quaternion, float), Quaternion a, Quaternion b, float u, Color color)
{
    DrawRectangleRec(r, Fade(BLACK, 0.45f));
    DrawRectangleLinesEx(r, 1, GRAY);
    Vector2 last = { 0 };
    Quaternion prev = a;
    for (int i = 1; i <= 40; i++)
    {
        Quaternion q = method(a, b, (float)i/40);
        float step = 2.0f*acosf(Clamp(fabsf(prev.x*q.x + prev.y*q.y + prev.z*q.z + prev.w*q.w), 0, 1));
        Vector2 p = { r.x + r.width*i/40, r.y + r.height - Clamp(step*450.0f, 0, r.height - 2) };
        if (i > 1) DrawLineEx(last, p, 2, color);
        last = p;
        prev = q;
    }
    DrawLineEx((Vector2){ r.x + r.width*u, r.y }, (Vector2){ r.x + r.width*u, r.y + r.height }, 1, RAYWHITE);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    Vector2 mouse = GetMousePosition();

    if (!preview)
    {
        for (int i = 0; i < KEYS; i++)
        {
            Rectangle chip = { 290.0f + i*58, 394, 52, 28 };
            if (IsKeyPressed(KEY_ONE + i) || (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(mouse, chip))) { selected = i; clockTime = i*SEGMENT_TIME; }
        }
        if (IsKeyPressed(KEY_SPACE)) playing = !playing;
        dragging = IsMouseButtonDown(MOUSE_BUTTON_LEFT) && (mouse.y < 390);
        if (dragging)
        {
            Vector2 d = GetMouseDelta();
            // World-frame turns: the surface under the cursor follows it
            keys[selected] = QuaternionMultiply(QuaternionFromAxisAngle((Vector3){ 0, 1, 0 }, d.x*0.012f), keys[selected]);
            keys[selected] = QuaternionMultiply(QuaternionFromAxisAngle((Vector3){ 1, 0, 0 }, d.y*0.012f), keys[selected]);
            keys[selected] = QuaternionNormalize(keys[selected]);
            clockTime = selected*SEGMENT_TIME;
        }
        if (IsMouseButtonDown(MOUSE_BUTTON_RIGHT) && (mouse.y < 390)) { keys[selected] = QuaternionNormalize(QuaternionMultiply(QuaternionFromAxisAngle((Vector3){ 0, 0, 1 }, GetMouseDelta().x*0.012f), keys[selected])); clockTime = selected*SEGMENT_TIME; dragging = true; }
    }
    if ((playing || preview) && !dragging) clockTime = fmodf(clockTime + dt, KEYS*SEGMENT_TIME);

    int from = (int)(clockTime/SEGMENT_TIME)%KEYS, to = (from + 1)%KEYS;
    float linear = fmodf(clockTime, SEGMENT_TIME)/SEGMENT_TIME;
    float u = Clamp(linear*1.25f - 0.125f, 0, 1);       // A short rest at each keyframe
    float t = (float)GetTime();
    camera.position = (Vector3){ 1.5f*sinf(t*0.3f), 2.2f, 7.4f };

    Quaternion qs = BySlerp(keys[from], keys[to], u), qe = ByEuler(keys[from], keys[to], u);

    BeginDrawing();
        ClearBackground((Color){ 14, 16, 26, 255 });
        BeginMode3D(camera);
            for (int s = 0; s < 2; s++)
            {
                Vector3 c = s? eulerPos : slerpPos;
                DrawCircle3D(c, SPHERE_R, (Vector3){ 1, 0, 0 }, 90, Fade(GRAY, 0.5f));
                DrawCircle3D(c, SPHERE_R, (Vector3){ 0, 1, 0 }, 90, Fade(GRAY, 0.5f));
                DrawCircle3D(c, SPHERE_R, (Vector3){ 0, 0, 1 }, 90, Fade(GRAY, 0.5f));
            }
            DrawNosePath(slerpPos, BySlerp, keys[from], keys[to], LIME);
            DrawNosePath(eulerPos, ByEuler, keys[from], keys[to], ORANGE);
            DrawJet(slerpPos, qs, 1.0f);
            DrawJet(eulerPos, qe, 1.0f);
            DrawJet(slerpPos, keys[to], 0.18f);
            DrawJet(eulerPos, keys[to], 0.18f);
        EndMode3D();

        DrawText("QuaternionSlerp", preview? 60 : 100, preview? 14 : 24, preview? 40 : 26, LIME);
        DrawText("Euler lerp", preview? 520 : 535, preview? 14 : 24, preview? 40 : 26, ORANGE);
        char text[96];
        for (int i = 0; i < KEYS; i++)
        {
            Rectangle chip = { 290.0f + i*58, 394, 52, 28 };
            bool lit = (i == from) || (i == to && u > 0.5f);
            if (!preview) DrawRectangleRounded(chip, 0.3f, 6, (i == selected)? DARKBLUE : Fade(GRAY, 0.4f));
            if (!preview) DrawText(TextFormat("K%d", i + 1), (int)chip.x + 14, (int)chip.y + 4, 20, lit? YELLOW : LIGHTGRAY);
        }
        if (!preview)
        {
            Rectangle gs = { 70, 330, 220, 50 }, ge = { 510, 330, 220, 50 };
            DrawSpeedGraph(gs, BySlerp, keys[from], keys[to], u, LIME);
            DrawSpeedGraph(ge, ByEuler, keys[from], keys[to], u, ORANGE);
            DrawText("turn rate along the move", 70, 384, 14, GRAY);
            DrawText("turn rate along the move", 510, 384, 14, GRAY);
            snprintf(text, sizeof(text), "q = %.2f %.2f %.2f %.2f", qs.x, qs.y, qs.z, qs.w);
            DrawText(text, 70, 58, 14, LIGHTGRAY);
            snprintf(text, sizeof(text), "q = %.2f %.2f %.2f %.2f", qe.x, qe.y, qe.z, qe.w);
            DrawText(text, 510, 58, 14, LIGHTGRAY);
            DrawText("Drag: turn keyframe (right button: roll)  1-4: pick key  Space: pause", 12, 430, 14, LIGHTGRAY);
            DrawText(TextFormat("editing K%d", selected + 1), 12, 398, 20, YELLOW);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: quaternion slerp");

    camera.target = (Vector3){ 0, 0, 0 };
    camera.up = (Vector3){ 0, 1, 0 };
    camera.fovy = 40.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    // Keyframes built from axis-angle turns that carry the Euler angles across a wrap
    keys[0] = QuaternionIdentity();
    keys[1] = QuaternionFromAxisAngle(Vector3Normalize((Vector3){ 0.3f, 1.0f, 0.2f }), 2.5f);
    keys[2] = QuaternionMultiply(QuaternionFromAxisAngle((Vector3){ 1, 0, 0 }, 2.9f), QuaternionFromAxisAngle((Vector3){ 0, 0, 1 }, -0.9f));
    keys[3] = QuaternionFromAxisAngle(Vector3Normalize((Vector3){ -0.4f, 0.2f, 1.0f }), -2.2f);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
