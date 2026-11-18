// Collision lab: drag shapes and watch raylib's 2D collision checks light up on the right
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define FIELD_W 600
#define STAR_POINTS 10

enum { R1, R2, C1, C2, TRI, STAR, S1, S2, PROBE, SHAPES };

static Vector2 pos[SHAPES];     // Centre of each shape
static float rot[SHAPES];       // Degrees, used by the triangle, star and segments
static Vector2 tri[3], star[STAR_POINTS], seg[2][2], hit;
static Rectangle overlap;
static bool result[8], involved[SHAPES];
static int grabbed = -1;
static Vector2 grabOffset;
static bool preview = false;

static const char *testNames[8] = {
    "CheckCollisionRecs", "CheckCollisionCircles", "CheckCollisionCircleRec", "CheckCollisionCircleLine",
    "CheckCollisionLines", "CheckCollisionPointTriangle", "CheckCollisionPointPoly", "GetCollisionRec" };

static Rectangle RectOf(int s) { Vector2 half = (s == R1)? (Vector2){ 55, 35 } : (Vector2){ 35, 48 }; return (Rectangle){ pos[s].x - half.x, pos[s].y - half.y, half.x*2, half.y*2 }; }
static float RadiusOf(int s) { return (s == C1)? 42.0f : 30.0f; }

static Vector2 Place(int s, Vector2 local) { return Vector2Add(pos[s], Vector2Rotate(local, rot[s]*DEG2RAD)); }

// Rebuilds the world-space vertices of the rotating shapes from their centre and angle
static void Rebuild(void)
{
    tri[0] = Place(TRI, (Vector2){ 0, -50 }); tri[1] = Place(TRI, (Vector2){ -46, 36 }); tri[2] = Place(TRI, (Vector2){ 46, 36 });
    for (int i = 0; i < STAR_POINTS; i++)
    {
        float a = i*2*PI/STAR_POINTS - PI/2, r = (i%2)? 28.0f : 62.0f;
        star[i] = Place(STAR, (Vector2){ cosf(a)*r, sinf(a)*r });
    }
    for (int k = 0; k < 2; k++)
    {
        seg[k][0] = Place(S1 + k, (Vector2){ -70, 0 }); seg[k][1] = Place(S1 + k, (Vector2){ 70, 0 });
    }
}

static bool Under(int s, Vector2 m)
{
    switch (s)
    {
        case R1: case R2: return CheckCollisionPointRec(m, RectOf(s));
        case C1: case C2: return CheckCollisionPointCircle(m, pos[s], RadiusOf(s));
        case TRI: return CheckCollisionPointTriangle(m, tri[0], tri[1], tri[2]);
        case STAR: return CheckCollisionPointPoly(m, star, STAR_POINTS);
        case PROBE: return CheckCollisionPointCircle(m, pos[s], 14);
        default: return CheckCollisionPointLine(m, seg[s - S1][0], seg[s - S1][1], 10);
    }
}

static void RunTests(void)
{
    for (int i = 0; i < SHAPES; i++) involved[i] = false;
    result[0] = CheckCollisionRecs(RectOf(R1), RectOf(R2));
    result[1] = CheckCollisionCircles(pos[C1], RadiusOf(C1), pos[C2], RadiusOf(C2));
    result[2] = CheckCollisionCircleRec(pos[C1], RadiusOf(C1), RectOf(R1));
    result[3] = CheckCollisionCircleLine(pos[C2], RadiusOf(C2), seg[0][0], seg[0][1]);
    result[4] = CheckCollisionLines(seg[0][0], seg[0][1], seg[1][0], seg[1][1], &hit);
    result[5] = CheckCollisionPointTriangle(pos[PROBE], tri[0], tri[1], tri[2]);
    result[6] = CheckCollisionPointPoly(pos[PROBE], star, STAR_POINTS);
    overlap = GetCollisionRec(RectOf(R1), RectOf(R2));
    result[7] = result[0];
    int a[7][2] = { { R1, R2 }, { C1, C2 }, { C1, R1 }, { C2, S1 }, { S1, S2 }, { PROBE, TRI }, { PROBE, STAR } };
    for (int t = 0; t < 7; t++) if (result[t]) { involved[a[t][0]] = true; involved[a[t][1]] = true; }
}

static void UpdateDrawFrame(void)
{
    float now = (float)GetTime();
    Vector2 mouse = GetMousePosition();
    if (preview)
    {
        // Each shape sweeps a slow Lissajous path, so the checks keep flipping on their own
        for (int i = 0; i < SHAPES; i++)
        {
            pos[i].x = 300 + sinf(now*(0.3f + i*0.07f) + i*1.9f)*(220 - i*4);
            pos[i].y = 225 + sinf(now*(0.41f + i*0.05f) + i*0.8f)*(150 - i*4);
            rot[i] = now*(18 + i*5);
        }
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        {
            grabbed = -1;
            for (int s = SHAPES - 1; s >= 0 && grabbed < 0; s--) if (Under(s, mouse)) { grabbed = s; grabOffset = Vector2Subtract(pos[s], mouse); }
        }
        if (!IsMouseButtonDown(MOUSE_BUTTON_LEFT)) grabbed = -1;
        if (grabbed >= 0) pos[grabbed] = Vector2Clamp(Vector2Add(mouse, grabOffset), (Vector2){ 20, 20 }, (Vector2){ FIELD_W - 20, SCREEN_HEIGHT - 20 });
        int target = grabbed;
        for (int s = 0; s < SHAPES && target < 0; s++) if ((mouse.x < FIELD_W) && Under(s, mouse)) target = s;
        if ((target >= 0) && (target != R1) && (target != R2)) rot[target] += GetMouseWheelMove()*15.0f;
    }
    Rebuild();
    RunTests();

    BeginDrawing();
        ClearBackground((Color){ 20, 22, 30, 255 });
        for (int x = 0; x < FIELD_W; x += 40) DrawLine(x, 0, x, SCREEN_HEIGHT, (Color){ 30, 33, 44, 255 });
        for (int y = 0; y < SCREEN_HEIGHT; y += 40) DrawLine(0, y, FIELD_W, y, (Color){ 30, 33, 44, 255 });

        Color cold = (Color){ 90, 130, 200, 255 }, warm = (Color){ 255, 120, 90, 255 };
        #define TINT(s) (involved[s]? warm : cold)
        DrawRectangleRec(RectOf(R1), Fade(TINT(R1), 0.35f)); DrawRectangleLinesEx(RectOf(R1), 3, TINT(R1));
        DrawRectangleRec(RectOf(R2), Fade(TINT(R2), 0.35f)); DrawRectangleLinesEx(RectOf(R2), 3, TINT(R2));
        if (result[0]) DrawRectangleRec(overlap, Fade(YELLOW, 0.8f));
        DrawCircleV(pos[C1], RadiusOf(C1), Fade(TINT(C1), 0.35f)); DrawCircleLinesV(pos[C1], RadiusOf(C1), TINT(C1));
        DrawCircleV(pos[C2], RadiusOf(C2), Fade(TINT(C2), 0.35f)); DrawCircleLinesV(pos[C2], RadiusOf(C2), TINT(C2));
        DrawTriangle(tri[0], tri[1], tri[2], Fade(TINT(TRI), 0.35f));
        DrawTriangleLinesEx(tri[0], tri[1], tri[2], 3, TINT(TRI));
        Vector2 fan[STAR_POINTS + 2] = { pos[STAR] };       // Fans must wind counter-clockwise: walk the star backwards
        for (int i = 0; i <= STAR_POINTS; i++) fan[i + 1] = star[(STAR_POINTS - i)%STAR_POINTS];
        DrawTriangleFan(fan, STAR_POINTS + 2, Fade(TINT(STAR), 0.3f));
        for (int i = 0; i < STAR_POINTS; i++) DrawLineEx(star[i], star[(i + 1)%STAR_POINTS], 3, TINT(STAR));
        for (int k = 0; k < 2; k++) DrawLineEx(seg[k][0], seg[k][1], 4, TINT(S1 + k));
        if (result[4]) { DrawCircleV(hit, 7, YELLOW); DrawCircleLinesV(hit, 11, WHITE); }
        DrawCircleV(pos[PROBE], 7, involved[PROBE]? YELLOW : RAYWHITE);
        DrawCircleLinesV(pos[PROBE], 12, Fade(WHITE, 0.6f));
        DrawRectangle(FIELD_W, 0, 200, SCREEN_HEIGHT, (Color){ 12, 13, 20, 255 });

        // Test panel: one light per check
        for (int t = 0; t < 8; t++)
        {
            int y = 24 + t*34;
            DrawCircle(FIELD_W + 18, y + 9, 8, result[t]? (Color){ 90, 230, 130, 255 } : (Color){ 50, 54, 70, 255 });
            const char *name = testNames[t];
            DrawText(name + (name[0] == 'G'? 0 : 14), FIELD_W + 34, y, preview? 20 : 14, result[t]? WHITE : GRAY);
            if (!preview && t == 7) DrawText(TextFormat("%.0f x %.0f", overlap.width, overlap.height), FIELD_W + 34, y + 16, 12, result[t]? YELLOW : DARKGRAY);
        }
        if (!preview)
        {
            DrawText("Drag shapes and the white probe dot.", 12, 10, 18, LIGHTGRAY);
            DrawText("Wheel rotates triangle, star and lines.", 12, 32, 18, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: collision lab");
    pos[R1] = (Vector2){ 110, 140 };  pos[R2] = (Vector2){ 160, 190 };
    pos[C1] = (Vector2){ 300, 110 };  pos[C2] = (Vector2){ 350, 150 };
    pos[TRI] = (Vector2){ 110, 340 }; pos[STAR] = (Vector2){ 300, 340 };
    pos[S1] = (Vector2){ 480, 260 };  pos[S2] = (Vector2){ 480, 330 }; rot[S2] = 70;
    pos[PROBE] = (Vector2){ 200, 290 };
    Rebuild();
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
