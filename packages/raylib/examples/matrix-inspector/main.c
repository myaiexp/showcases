// Matrix inspector: a letter F moved by translate, rotate and scale matrices composed in an order you pick
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"
#include <stdio.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450

static const char orders[6][4] = { "SRT", "STR", "RST", "RTS", "TSR", "TRS" };     // First op applied is leftmost
static const char *names[3] = { "translate", "rotate", "scale" };

static bool preview = false;
static Camera3D camera = { 0 };
static float yaw = 0.7f, pitch = 0.45f;
static int order = 0;
static float angle = 40.0f;         // Degrees, about the Z axis
static float scaleX = 1.7f;
static float moveX = 2.2f;
static bool animate = true;
static int activeSlider = -1;
static float orderClock = 0;

static int OpIndex(char letter) { return (letter == 'T')? 0 : (letter == 'R')? 1 : 2; }

static void DrawF(Matrix m, bool ghost)
{
    Vector3 parts[3][2] = { { { 0, 0, 0 }, { 0.4f, 1.6f, 0.4f } }, { { 0.55f, 0.6f, 0 }, { 0.9f, 0.4f, 0.4f } }, { { 0.4f, 0.0f, 0 }, { 0.6f, 0.35f, 0.4f } } };
    Color colors[3] = { ORANGE, SKYBLUE, LIME };
    rlPushMatrix();
    rlMultMatrixf(MatrixToFloat(m));
        for (int i = 0; i < 3; i++)
        {
            if (!ghost) DrawCubeV(parts[i][0], parts[i][1], colors[i]);
            DrawCubeWiresV(parts[i][0], parts[i][1], ghost? Fade(GRAY, 0.6f) : BLACK);
        }
    rlPopMatrix();
}

static void DrawArrow(Vector3 from, Vector3 to, Color color)
{
    Vector3 dir = Vector3Subtract(to, from);
    float len = Vector3Length(dir);
    if (len < 0.01f) return;
    Vector3 neck = Vector3Add(from, Vector3Scale(dir, fmaxf(0.0f, 1.0f - 0.22f/len)));
    DrawCylinderEx(from, neck, 0.035f, 0.035f, 6, color);
    DrawCylinderEx(neck, to, 0.1f, 0.0f, 8, color);
}

static void Slider(int id, const char *label, float y, float *value, float min, float max)
{
    Rectangle track = { 120, y + 6, 170, 8 };
    Vector2 mouse = GetMousePosition();
    Rectangle hit = { track.x - 8, track.y - 10, track.width + 16, 28 };
    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(mouse, hit)) { activeSlider = id; animate = false; }
    if (activeSlider == id) *value = min + Clamp((mouse.x - track.x)/track.width, 0, 1)*(max - min);
    float f = (*value - min)/(max - min);
    DrawText(TextFormat("%s %.1f", label, *value), 12, (int)y, 16, LIGHTGRAY);
    DrawRectangleRec(track, Fade(GRAY, 0.5f));
    DrawRectangle((int)track.x, (int)track.y, (int)(track.width*f), 8, SKYBLUE);
    DrawCircleV((Vector2){ track.x + track.width*f, track.y + 4 }, 8, RAYWHITE);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        orderClock += dt;
        if (orderClock > 3.4f) { orderClock = 0; order = (order + 1)%6; }
        yaw += dt*0.12f;
    }
    else
    {
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) activeSlider = -1;
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT) && (activeSlider < 0) && (mouse.x < 560) && (mouse.y < 330))
        {
            Vector2 d = GetMouseDelta();
            yaw -= d.x*0.008f;
            pitch = Clamp(pitch + d.y*0.008f, -1.2f, 1.4f);
        }
        if (IsKeyPressed(KEY_SPACE)) animate = !animate;
        for (int i = 0; i < 6; i++)
        {
            Rectangle chip = { 12.0f + i*66, 416, 60, 26 };
            if (IsKeyPressed(KEY_ONE + i) || (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(mouse, chip))) order = i;
        }
    }
    if (animate) angle = Wrap(angle + dt*35.0f, -180.0f, 180.0f);

    // The three matrices, then composed in the chosen order: the first one named acts first
    Matrix parts[3] = { MatrixTranslate(moveX, 0.5f, 0.0f), MatrixRotate((Vector3){ 0, 0, 1 }, angle*DEG2RAD), MatrixScale(scaleX, 0.8f, 0.8f) };
    Matrix m = MatrixIdentity();
    for (int i = 0; i < 3; i++)
    {
        m = MatrixMultiply(m, parts[OpIndex(orders[order][i])]);
    }

    Vector3 translation, scale;
    Quaternion rotation;
    MatrixDecompose(m, &translation, &rotation, &scale);

    camera.target = (Vector3){ preview? 3.0f : 2.6f, 0.5f, 0.0f };
    float distance = preview? 8.5f : 11.0f;
    camera.position = (Vector3){ camera.target.x + distance*cosf(pitch)*sinf(yaw), 1.0f + distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) };

    float16 flat = MatrixToFloatV(m);        // Column-major: element (row r, column c) is flat.v[c*4 + r]
    const float *f = flat.v;
    Vector3 origin = { f[12], f[13], f[14] };
    Vector3 cols[3] = { { f[0], f[1], f[2] }, { f[4], f[5], f[6] }, { f[8], f[9], f[10] } };
    Color colColors[4] = { RED, GREEN, (Color){ 90, 140, 255, 255 }, GOLD };

    BeginDrawing();
        ClearBackground((Color){ 16, 18, 28, 255 });
        BeginMode3D(camera);
            for (int i = -6; i <= 6; i++)
            {
                DrawLine3D((Vector3){ (float)i, 0, -6 }, (Vector3){ (float)i, 0, 6 }, (Color){ 60, 66, 90, 255 });
                DrawLine3D((Vector3){ -6, 0, (float)i }, (Vector3){ 6, 0, (float)i }, (Color){ 60, 66, 90, 255 });
            }
            DrawLine3D(Vector3Zero(), (Vector3){ 2, 0, 0 }, Fade(RED, 0.4f));
            DrawLine3D(Vector3Zero(), (Vector3){ 0, 2, 0 }, Fade(GREEN, 0.4f));
            DrawLine3D(Vector3Zero(), (Vector3){ 0, 0, 2 }, Fade(BLUE, 0.4f));
            DrawF(MatrixIdentity(), true);                      // The F before any matrix touches it
            DrawF(m, false);
            DrawLine3D(Vector3Zero(), origin, Fade(GOLD, 0.8f));
            for (int c = 0; c < 3; c++) DrawArrow(origin, Vector3Add(origin, cols[c]), colColors[c]);
            DrawSphere(origin, 0.07f, GOLD);
        EndMode3D();

        // The matrix, as the maths writes it: columns are the basis vectors and the translation
        float size = preview? 22.0f : 16.0f, cell = preview? 84.0f : 62.0f;
        float px = preview? 452.0f : 548.0f, py = preview? 120.0f : 112.0f;
        DrawRectangle((int)px - 10, (int)py - 10, SCREEN_WIDTH - (int)px + 10, (int)(size*4.5f) + 14, Fade(BLACK, 0.6f));
        for (int r = 0; r < 4; r++)
            for (int c = 0; c < 4; c++)
                DrawText(TextFormat("%5.2f", f[c*4 + r]), (int)(px + c*cell), (int)(py + r*size*1.15f), (int)size, (r == 3)? GRAY : colColors[c]);

        char code[96];
        snprintf(code, sizeof(code), "Order: %s, %s, %s", names[OpIndex(orders[order][0])],
                 names[OpIndex(orders[order][1])], names[OpIndex(orders[order][2])]);
        DrawText(code, preview? 14 : 12, preview? 14 : 12, preview? 34 : 20, preview? RAYWHITE : LIGHTGRAY);
        DrawText(TextFormat("%c then %c then %c", orders[order][0], orders[order][1], orders[order][2]), (int)px - 10, preview? 70 : 62, preview? 36 : 20, GOLD);

        if (!preview)
        {
            DrawText(TextFormat("det %.2f   trace %.2f", MatrixDeterminant(m), MatrixTrace(m)), (int)px, 192, 16, LIGHTGRAY);
            DrawText(TextFormat("decompose: scale %.1f %.1f %.1f", scale.x, scale.y, scale.z), (int)px, 214, 14, LIGHTGRAY);
            DrawText("columns: X red, Y green, Z blue, move gold", (int)px, 236, 14, GRAY);
            DrawText("Drag: orbit   Space: spin   1-6: order", 12, 36, 16, LIGHTGRAY);
            Slider(0, "angle", 340, &angle, -180, 180);
            Slider(1, "scale x", 364, &scaleX, 0.3f, 2.5f);
            Slider(2, "move x", 388, &moveX, -3, 3);
            for (int i = 0; i < 6; i++)
            {
                Rectangle chip = { 12.0f + i*66, 416, 60, 26 };
                DrawRectangleRounded(chip, 0.3f, 6, (i == order)? DARKBLUE : Fade(GRAY, 0.35f));
                DrawText(orders[i], (int)chip.x + 12, (int)chip.y + 4, 20, (i == order)? YELLOW : LIGHTGRAY);
            }
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: matrix inspector");

    camera.up = (Vector3){ 0, 1, 0 };
    camera.fovy = 42.0f;
    camera.projection = CAMERA_PERSPECTIVE;

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
