// Spline track: drag the control points of a closed race track and a car follows the curve
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define N 8                     // Control points
#define PER 24                  // Samples per segment
#define SAMPLES (N*PER)
#define TRAIL 90

typedef enum { LINEAR, CATMULL, BEZIER, BASIS, MODES } Mode;
static const char *modeNames[MODES] = { "Linear", "Catmull-Rom", "Cubic Bezier", "B-Spline" };

static Vector2 base[N];         // Where the user left the points
static Vector2 pts[N];          // Where they are drawn (wobbling in cards)
static Vector2 ext[N + 3];      // Wrapped copy for Catmull-Rom and B-Spline
static Vector2 lin[N + 1];
static Vector2 bez[3*N + 1];    // Anchors plus handles derived from neighbours
static Vector2 path[SAMPLES + 1];
static float along[SAMPLES + 1];
static Vector2 trail[TRAIL];
static int trailHead = 0;
static Mode mode = CATMULL;
static int dragging = -1;
static float dist = 0, speed = 220;
static bool preview = false;

static void BuildArrays(void)
{
    for (int i = 0; i < N; i++) ext[i + 1] = pts[i];
    ext[0] = pts[N - 1]; ext[N + 1] = pts[0]; ext[N + 2] = pts[1];
    for (int i = 0; i <= N; i++) lin[i] = pts[i % N];
    for (int i = 0; i < N; i++)
    {
        Vector2 prev = pts[(i + N - 1)%N], cur = pts[i], next = pts[(i + 1)%N], after = pts[(i + 2)%N];
        bez[3*i] = cur;
        bez[3*i + 1] = Vector2Add(cur, Vector2Scale(Vector2Subtract(next, prev), 1.0f/6));
        bez[3*i + 2] = Vector2Subtract(next, Vector2Scale(Vector2Subtract(after, cur), 1.0f/6));
    }
    bez[3*N] = pts[0];
}

static Vector2 Evaluate(int i, float t)
{
    switch (mode)
    {
        case LINEAR: return GetSplinePointLinear(pts[i], pts[(i + 1)%N], t);
        case CATMULL: return GetSplinePointCatmullRom(ext[i], ext[i + 1], ext[i + 2], ext[i + 3], t);
        case BASIS: return GetSplinePointBasis(ext[i], ext[i + 1], ext[i + 2], ext[i + 3], t);
        default: return GetSplinePointBezierCubic(bez[3*i], bez[3*i + 1], bez[3*i + 2], bez[3*i + 3], t);
    }
}

// Samples the whole loop once per frame, with the distance along it, so the car moves at a steady speed
static void BuildPath(void)
{
    for (int k = 0; k < SAMPLES; k++) path[k] = Evaluate(k/PER, (k%PER)/(float)PER);
    path[SAMPLES] = path[0];
    along[0] = 0;
    for (int k = 1; k <= SAMPLES; k++) along[k] = along[k - 1] + Vector2Distance(path[k - 1], path[k]);
}

static Vector2 PointAt(float d, Vector2 *dir)
{
    float total = along[SAMPLES];
    d = fmodf(d, total);
    int k = 0;
    while (k < SAMPLES - 1 && along[k + 1] < d) k++;
    float f = (d - along[k])/fmaxf(along[k + 1] - along[k], 0.001f);
    *dir = Vector2Normalize(Vector2Subtract(path[k + 1], path[k]));
    return Vector2Lerp(path[k], path[k + 1], f);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), now = (float)GetTime();
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        mode = (Mode)((int)(now/3.5f)%MODES);
        for (int i = 0; i < N; i++)
            pts[i] = (Vector2){ base[i].x + 22*sinf(now*0.9f + i*1.7f), base[i].y + 18*cosf(now*0.7f + i*2.3f) };
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
            for (int i = 0; i < N; i++) if (CheckCollisionPointCircle(mouse, base[i], 16)) dragging = i;
        if (!IsMouseButtonDown(MOUSE_BUTTON_LEFT)) dragging = -1;
        if (dragging >= 0) base[dragging] = Vector2Clamp(mouse, (Vector2){ 20, 70 }, (Vector2){ 780, 430 });
        for (int i = 0; i < N; i++) pts[i] = base[i];
        int key = GetKeyPressed();
        if ((key >= KEY_ONE) && (key < KEY_ONE + MODES)) mode = (Mode)(key - KEY_ONE);
        if (IsKeyPressed(KEY_SPACE)) mode = (Mode)((mode + 1)%MODES);
        if (IsKeyDown(KEY_UP)) speed = fminf(speed + 150*dt, 500);
        if (IsKeyDown(KEY_DOWN)) speed = fmaxf(speed - 150*dt, 60);
    }
    BuildArrays();
    BuildPath();

    dist += speed*dt;
    Vector2 dir, car = PointAt(dist, &dir);
    trail[trailHead] = car; trailHead = (trailHead + 1)%TRAIL;
    float rotation = atan2f(dir.y, dir.x)*RAD2DEG;

    BeginDrawing();
        ClearBackground((Color){ 34, 52, 38, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 40, 64, 44, 255 }, (Color){ 26, 40, 30, 255 });

        // Road: kerb, tarmac, dashed centre line, all along the sampled path
        DrawSplineLinear(path, SAMPLES + 1, 34, (Color){ 220, 220, 220, 255 });
        DrawSplineLinear(path, SAMPLES + 1, 28, (Color){ 52, 54, 62, 255 });
        for (int k = 0; k < SAMPLES; k += 2) DrawLineEx(path[k], path[k + 1], 2, Fade(RAYWHITE, 0.6f));

        // The curve itself, drawn by the matching DrawSpline function
        Color line = (Color){ 255, 190, 60, 255 };
        switch (mode)
        {
            case LINEAR: DrawSplineLinear(lin, N + 1, 3, line); break;
            case CATMULL: DrawSplineCatmullRom(ext, N + 3, 3, line); break;
            case BASIS: DrawSplineBasis(ext, N + 3, 3, line); break;
            default: DrawSplineBezierCubic(bez, 3*N + 1, 3, line); break;
        }
        if (mode == BEZIER)
            for (int i = 0; i < N; i++)
            {
                DrawLineV(bez[3*i], bez[3*i + 1], Fade(WHITE, 0.4f));
                DrawLineV(bez[3*i + 3], bez[3*i + 2], Fade(WHITE, 0.4f));
            }
        else DrawSplineLinear(lin, N + 1, 1, Fade(WHITE, 0.25f));

        for (int i = 0; i < TRAIL; i++)
        {
            int idx = (trailHead + i)%TRAIL;
            DrawCircleV(trail[idx], 1 + i*0.04f, Fade(WHITE, i/(float)TRAIL*0.35f));
        }
        // Car: body, cabin and wheels, rotated about its centre
        Rectangle body = { car.x, car.y, 30, 15 };
        DrawRectanglePro((Rectangle){ car.x, car.y, 8, 20 }, (Vector2){ -3, 10 }, rotation, BLACK);     // Rear axle tyres
        DrawRectanglePro((Rectangle){ car.x, car.y, 8, 20 }, (Vector2){ 11, 10 }, rotation, BLACK);     // Front axle tyres
        DrawRectanglePro(body, (Vector2){ 15, 7.5f }, rotation, (Color){ 230, 60, 70, 255 });
        DrawRectanglePro((Rectangle){ car.x, car.y, 11, 11 }, (Vector2){ 7, 5.5f }, rotation, (Color){ 250, 200, 200, 255 });

        for (int i = 0; i < N; i++)
        {
            Color c = (i == dragging)? WHITE : (Color){ 120, 200, 255, 255 };
            DrawCircleV(pts[i], 8, Fade(BLACK, 0.5f));
            DrawCircleLinesV(pts[i], 8, c);
            DrawCircleV(pts[i], 3, c);
        }

        if (preview) DrawText(modeNames[mode], 14, 12, 30, WHITE);
        else
        {
            DrawText(TextFormat("%s spline", modeNames[mode]), 14, 12, 28, WHITE);
            DrawText("Drag the points  |  1-4 or Space: spline type  |  Up/Down: car speed", 14, 44, 18, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: spline track");
    for (int i = 0; i < N; i++)
    {
        float a = i*2*PI/N;
        float r = (i%2)? 0.78f : 1.0f;
        base[i] = (Vector2){ 400 + cosf(a)*r*300, 260 + sinf(a)*r*140 };
    }
    base[1].y -= 20; base[5].x -= 30;
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
