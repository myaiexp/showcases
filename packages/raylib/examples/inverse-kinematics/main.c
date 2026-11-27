// Inverse kinematics: five tentacles solved with FABRIK (Vector2 maths only) reach for the cursor
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define TENTACLES 5
#define SEGMENTS 16
#define ITERATIONS 4

typedef struct Tentacle {
    Vector2 joints[SEGMENTS + 1];       // joints[0] is the root, fixed to the floor
    Vector2 backward[SEGMENTS + 1];     // The chain after the last backward pass, for the debug view
    float length;                       // Length of one segment
    float reach;                        // Total length: the farthest the tip can go
    Vector2 goal;                       // Where this tentacle's tip is heading
    float hue;
} Tentacle;

static Tentacle tentacles[TENTACLES];
static bool preview = false;
static bool showPasses = false;
static bool moved = false;
static Vector2 cursor = { 400, 150 };

// FABRIK: reach back from the target to the root, then forward again from the root
static void SolveFabrik(Tentacle *t, Vector2 target)
{
    Vector2 *j = t->joints;
    Vector2 root = j[0];

    if (Vector2Distance(root, target) >= t->reach)
    {
        // Out of reach: stretch the chain straight at the target
        for (int i = 0; i < SEGMENTS; i++)
        {
            Vector2 dir = Vector2Normalize(Vector2Subtract(target, j[i]));
            j[i + 1] = Vector2Add(j[i], Vector2Scale(dir, t->length));
        }
        for (int i = 0; i <= SEGMENTS; i++) t->backward[i] = j[i];
        return;
    }

    for (int it = 0; it < ITERATIONS; it++)
    {
        j[SEGMENTS] = target;                                           // Backward: tip onto the target
        for (int i = SEGMENTS - 1; i >= 0; i--)
        {
            Vector2 dir = Vector2Normalize(Vector2Subtract(j[i], j[i + 1]));
            j[i] = Vector2Add(j[i + 1], Vector2Scale(dir, t->length));
        }
        for (int i = 0; i <= SEGMENTS; i++) t->backward[i] = j[i];

        j[0] = root;                                                    // Forward: root back to the floor
        for (int i = 0; i < SEGMENTS; i++)
        {
            Vector2 dir = Vector2Normalize(Vector2Subtract(j[i + 1], j[i]));
            j[i + 1] = Vector2Add(j[i], Vector2Scale(dir, t->length));
        }
    }
}

static void DrawTentacle(const Tentacle *t)
{
    for (int i = 0; i < SEGMENTS; i++)
    {
        float f = (float)i/SEGMENTS;
        float width = Lerp(30.0f, 5.0f, f);
        Color color = ColorFromHSV(t->hue + f*40.0f, 0.65f, Lerp(0.55f, 1.0f, f));
        Vector2 a = t->joints[i], b = t->joints[i + 1];
        DrawLineEx(a, b, width, color);
        DrawCircleV(b, width*0.5f, color);
        // Suckers on the underside of the lower half, offset sideways with a rotated direction
        Vector2 side = Vector2Rotate(Vector2Normalize(Vector2Subtract(b, a)), PI/2);
        if (i > 1) DrawCircleV(Vector2Add(Vector2Lerp(a, b, 0.5f), Vector2Scale(side, width*0.25f)), width*0.14f, Fade(WHITE, 0.55f));
    }
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float time = (float)GetTime();

    if (preview)
        cursor = (Vector2){ 400.0f + 330.0f*sinf(time*0.9f), 190.0f + 110.0f*sinf(time*1.7f) + 40.0f*sinf(time*0.5f) };
    else
    {
        if (!moved && !Vector2Equals(GetMouseDelta(), Vector2Zero())) moved = true;
        if (moved) cursor = GetMousePosition();
        else cursor = (Vector2){ 400.0f + 250.0f*sinf(time), 170.0f + 80.0f*sinf(time*1.6f) };
        if (IsKeyPressed(KEY_G)) showPasses = !showPasses;
    }

    for (int k = 0; k < TENTACLES; k++)
    {
        Tentacle *t = &tentacles[k];
        // Each tip lags and wobbles around the cursor, so the five do not move as one
        Vector2 wobble = Vector2Rotate((Vector2){ 26.0f, 0 }, time*1.4f + k*1.9f);
        Vector2 want = Vector2Add(cursor, wobble);
        t->goal = Vector2MoveTowards(t->goal, want, (350.0f + 140.0f*k)*dt + 1.0f);
        SolveFabrik(t, t->goal);
    }

    BeginDrawing();
        ClearBackground((Color){ 10, 22, 34, 255 });
        for (int i = 0; i < 12; i++)        // Soft light shafts from above
            DrawRectangleGradientV(i*70 - 20, 0, 40, 300, Fade((Color){ 80, 160, 200, 255 }, 0.06f), BLANK);

        if (showPasses)
            for (int k = 0; k < TENTACLES; k++) DrawCircleLinesV(tentacles[k].joints[0], tentacles[k].reach, Fade(WHITE, 0.2f));

        for (int k = 0; k < TENTACLES; k++) DrawTentacle(&tentacles[k]);

        if (showPasses)
            for (int k = 0; k < TENTACLES; k++)
            {
                DrawLineStrip(tentacles[k].backward, SEGMENTS + 1, MAGENTA);
                for (int i = 0; i <= SEGMENTS; i++) DrawCircleV(tentacles[k].joints[i], 3, YELLOW);
            }

        // The prize every tentacle is after
        DrawCircleGradient(cursor, 34, Fade(GOLD, 0.7f), Fade(GOLD, 0.0f));
        DrawCircleV(cursor, 9, GOLD);

        if (!preview)
        {
            DrawText("Move the mouse: five arms reach for it with FABRIK. G: show the solver", 12, 12, 20, LIGHTGRAY);
            DrawText(showPasses? "magenta: backward pass   yellow: joints   rings: reach" : "", 12, 38, 16, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: inverse kinematics");

    float reaches[TENTACLES] = { 330, 430, 520, 430, 330 };
    for (int k = 0; k < TENTACLES; k++)
    {
        Tentacle *t = &tentacles[k];
        t->reach = reaches[k];
        t->length = t->reach/SEGMENTS;
        t->hue = 150.0f + k*38.0f;
        t->goal = (Vector2){ 400, 200 };
        Vector2 root = { 90.0f + k*155.0f, SCREEN_HEIGHT + 8.0f };
        for (int i = 0; i <= SEGMENTS; i++) t->joints[i] = (Vector2){ root.x, root.y - i*t->length };
    }

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
