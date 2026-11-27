// Polygon morph: one ring of 120 vertices eased between star, gear, circle, flower and squircle
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define VERTS 120
#define SHAPE_COUNT 5
#define MORPH_TIME 1.3f
#define HOLD_TIME 1.5f

typedef struct Shape { const char *name; Color color; int features; } Shape;
typedef enum { EASE_SMOOTH, EASE_ELASTIC, EASE_BACK, EASES } Ease;

static const Shape shapes[SHAPE_COUNT] = {
    { "Star", { 255, 205, 80, 255 }, 5 }, { "Gear", { 110, 175, 255, 255 }, 12 }, { "Circle", { 110, 230, 160, 255 }, 48 },
    { "Flower", { 255, 120, 180, 255 }, 6 }, { "Squircle", { 190, 140, 255, 255 }, 4 } };
static const char *easeNames[EASES] = { "smooth", "elastic", "back" };

static float radii[SHAPE_COUNT][VERTS];     // Radius of every shape at every vertex angle
static int from = 0, to = 1;
static float phase = 0;                     // Seconds into the hold + morph cycle
static Ease ease = EASE_ELASTIC;
static Vector2 centre = { 400, 225 }, centreVel;
static bool preview = false;

static float Frac(float x) { return x - floorf(x); }

static float Radius(int shape, float a)
{
    switch (shape)
    {
        case 0: return 58 + 112*(1.0f - fabsf(Frac(5*a/(2*PI))*2 - 1));                        // Star: triangle wave, five peaks
        case 1: { float t = fabsf(Frac(12*a/(2*PI)) - 0.5f)*2; return 112 + 36*Clamp((0.55f - t)*6, 0, 1); }   // Gear: trapezoid teeth
        case 2: return 130;
        case 3: return 62 + 92*fabsf(cosf(3*a));                                               // Flower: six lobes
        default: { float c = fabsf(cosf(a)), s = fabsf(sinf(a)); return 140/powf(powf(c, 6) + powf(s, 6), 1.0f/6); }
    }
}

static float Eased(float t, Ease e)
{
    t = Clamp(t, 0, 1);
    switch (e)
    {
        case EASE_ELASTIC: return (t >= 1)? 1 : 1 - powf(2, -9*t)*cosf(t*PI*3.5f);              // Overshoots and rings
        case EASE_BACK: { float c = 1.9f, u = t - 1; return 1 + (c + 1)*u*u*u + c*u*u; }
        default: return t*t*(3 - 2*t);
    }
}

static void Advance(int step)
{
    from = to; to = (to + step + SHAPE_COUNT)%SHAPE_COUNT; phase = 0;
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), now = (float)GetTime();
    phase += dt;
    if (preview) { if (phase > HOLD_TIME + MORPH_TIME) Advance(1); ease = (Ease)(((int)(now/8))%EASES); }
    else
    {
        if (IsKeyPressed(KEY_RIGHT) || IsKeyPressed(KEY_SPACE) || IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) Advance(1);
        if (IsKeyPressed(KEY_LEFT)) Advance(-1);
        if (IsKeyPressed(KEY_ONE)) ease = EASE_SMOOTH;
        if (IsKeyPressed(KEY_TWO)) ease = EASE_ELASTIC;
        if (IsKeyPressed(KEY_THREE)) ease = EASE_BACK;
        if (phase > HOLD_TIME + MORPH_TIME + 2.0f) Advance(1);
        // The shape trails the cursor on a spring
        static bool touched = false;
        if (GetMouseDelta().x != 0 || GetMouseDelta().y != 0) touched = true;
        Vector2 goal = touched? GetMousePosition() : (Vector2){ 400, 225 };
        Vector2 pull = Vector2Scale(Vector2Subtract(goal, centre), 40.0f);
        centreVel = Vector2Scale(Vector2Add(centreVel, Vector2Scale(pull, dt)), 1.0f - 6.0f*dt);
        centre = Vector2Add(centre, Vector2Scale(centreVel, dt));
    }
    float t = Eased(phase/MORPH_TIME, ease);
    float spin = now*0.35f;

    // Blend the two radius rings into one set of vertices
    Vector2 ring[VERTS + 2];
    ring[0] = centre;
    for (int i = 0; i < VERTS; i++)
    {
        float a = i*2*PI/VERTS;
        float r = Lerp(radii[from][i], radii[to][i], t);
        float ang = -(a + spin);                // Negative: DrawTriangleFan wants counter-clockwise points
        ring[i + 1] = (Vector2){ centre.x + cosf(ang)*r, centre.y + sinf(ang)*r };
    }
    ring[VERTS + 1] = ring[1];
    Color col = ColorLerp(shapes[from].color, shapes[to].color, Clamp(phase/MORPH_TIME, 0, 1));

    BeginDrawing();
        ClearBackground((Color){ 14, 14, 24, 255 });
        DrawCircleGradient(centre, 330, Fade(col, 0.22f), Fade(col, 0));

        // Guide polygons: regular shapes with as many sides as the target has features
        int sides = (phase/MORPH_TIME < 0.5f)? shapes[from].features : shapes[to].features;
        if (sides < 3) sides = 3;
        DrawPolyLinesEx(centre, sides, 200, now*12, 2, Fade(WHITE, 0.12f));
        DrawPolyLinesEx(centre, sides, 215, -now*9, 1, Fade(WHITE, 0.08f));
        for (int k = 0; k < 4; k++)
            DrawPoly(Vector2Add(centre, (Vector2){ cosf(now*0.8f + k*PI/2)*250, sinf(now*0.8f + k*PI/2)*250 }), 3 + k, 9, now*60 + k*30, Fade(col, 0.5f));

        // Echoes, then the body: a bright fan with a darker core fan above it
        for (int e = 4; e >= 1; e--)
            for (int i = 1; i <= VERTS; i++)
            {
                Vector2 a = Vector2Add(centre, Vector2Scale(Vector2Subtract(ring[i], centre), 1.0f + e*0.08f));
                Vector2 b = Vector2Add(centre, Vector2Scale(Vector2Subtract(ring[i + 1], centre), 1.0f + e*0.08f));
                DrawLineEx(a, b, 2, Fade(col, 0.14f/e));
            }
        DrawTriangleFan(ring, VERTS + 2, Fade(col, 0.85f));
        Vector2 core[VERTS + 2];
        for (int i = 0; i < VERTS + 2; i++) core[i] = Vector2Add(centre, Vector2Scale(Vector2Subtract(ring[i], centre), 0.55f));
        DrawTriangleFan(core, VERTS + 2, Fade(BLACK, 0.3f));
        for (int i = 1; i <= VERTS; i++) DrawLineEx(ring[i], ring[i + 1], 3, WHITE);
        if (!preview) for (int i = 1; i <= VERTS; i += 5) DrawCircleV(ring[i], 2, Fade(BLACK, 0.7f));

        const char *name = TextFormat("%s", shapes[(phase/MORPH_TIME < 0.5f)? from : to].name);
        DrawText(name, 400 - MeasureText(name, preview? 40 : 32)/2, SCREEN_HEIGHT - (preview? 56 : 48), preview? 40 : 32, Fade(WHITE, 0.9f));
        if (!preview)
        {
            DrawText("Click, Space or arrows: next shape  |  1 2 3: easing  |  the shape follows the mouse", 12, 10, 18, LIGHTGRAY);
            DrawText(TextFormat("easing: %s   %d vertices", easeNames[ease], VERTS), 12, 34, 18, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: polygon morph");
    for (int s = 0; s < SHAPE_COUNT; s++)
        for (int i = 0; i < VERTS; i++) radii[s][i] = Radius(s, i*2*PI/VERTS);
    phase = HOLD_TIME;
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
