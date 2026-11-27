// Text on a path: glyphs placed along a closed spline and rotated to its tangent with DrawTextPro
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define NP 6
#define SAMPLES 28
#define POLY_N (NP*SAMPLES + 1)
#define MAX_GLYPHS 64

static const char *message = "TEXT CAN FOLLOW ANY CURVE  *  ";

static bool preview = false;
static Font font;
static Vector2 anchor[NP];              // Where each control point rests (dragging moves these)
static Vector2 pts[NP];                 // The breathing positions actually used
static Vector2 poly[POLY_N];            // The spline, sampled
static float cum[POLY_N];               // Arc length up to each sample
static float totalLen = 1;
static int cps[MAX_GLYPHS];
static float widths[MAX_GLYPHS];
static int glyphCount = 0;
static float textLen = 1;
static float fontSize = 40;
static float offset = 0, speed = 90;
static bool basis = false;
static bool showPath = true;
static int dragging = -1;

static void MeasureMessage(void)
{
    glyphCount = 0;
    textLen = 0;
    for (int i = 0; message[i] && glyphCount < MAX_GLYPHS;)
    {
        int n = 0;
        cps[glyphCount] = GetCodepointNext(message + i, &n);
        i += n;
        const char *s = CodepointToUTF8(cps[glyphCount], &n);
        widths[glyphCount] = MeasureTextEx(font, s, fontSize, 0).x + 2;
        textLen += widths[glyphCount++];
    }
}

static void BuildPath(void)
{
    int k = 0;
    for (int i = 0; i < NP; i++)
    {
        Vector2 a = pts[(i + NP - 1)%NP], b = pts[i], c = pts[(i + 1)%NP], d = pts[(i + 2)%NP];
        for (int s = 0; s < SAMPLES; s++)
        {
            float t = (float)s/SAMPLES;
            poly[k++] = basis? GetSplinePointBasis(a, b, c, d, t) : GetSplinePointCatmullRom(a, b, c, d, t);
        }
    }
    poly[k] = poly[0];
    cum[0] = 0;
    for (int i = 1; i < POLY_N; i++) cum[i] = cum[i - 1] + Vector2Distance(poly[i - 1], poly[i]);
    totalLen = cum[POLY_N - 1];
}

// The point at arc length s along the loop
static Vector2 PointAt(float s)
{
    s = fmodf(s, totalLen);
    if (s < 0) s += totalLen;
    int lo = 0, hi = POLY_N - 1;
    while (hi - lo > 1) { int mid = (lo + hi)/2; if (cum[mid] <= s) lo = mid; else hi = mid; }
    float seg = cum[lo + 1] - cum[lo];
    return Vector2Lerp(poly[lo], poly[lo + 1], seg > 0? (s - cum[lo])/seg : 0);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();
    Vector2 mouse = GetMousePosition();

    if (!preview)
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        {
            dragging = -1;
            float best = 30;
            for (int i = 0; i < NP; i++) if (Vector2Distance(mouse, pts[i]) < best) { best = Vector2Distance(mouse, pts[i]); dragging = i; }
        }
        if (dragging >= 0 && IsMouseButtonDown(MOUSE_BUTTON_LEFT)) anchor[dragging] = mouse;
        else dragging = -1;
        if (IsKeyPressed(KEY_S)) basis = !basis;
        if (IsKeyPressed(KEY_P)) showPath = !showPath;
        if (IsKeyPressed(KEY_LEFT)) speed -= 30;
        if (IsKeyPressed(KEY_RIGHT)) speed += 30;
        if (IsKeyPressed(KEY_UP) && fontSize < 70) { fontSize += 10; MeasureMessage(); }
        if (IsKeyPressed(KEY_DOWN) && fontSize > 20) { fontSize -= 10; MeasureMessage(); }
    }
    for (int i = 0; i < NP; i++)        // Breathing keeps the loop alive; a point being dragged holds still
        pts[i] = (dragging == i)? anchor[i] : (Vector2){ anchor[i].x + cosf(t*0.7f + i*1.9f)*28, anchor[i].y + sinf(t*0.9f + i*2.4f)*22 };
    BuildPath();
    offset += speed*dt;

    // Whole copies of the message must fit the loop: spread the leftover as extra spacing
    int reps = (int)fmaxf(1, roundf(totalLen/textLen));
    float extra = (totalLen - reps*textLen)/(reps*glyphCount);

    BeginDrawing();
        ClearBackground((Color){ 16, 18, 34, 255 });
        for (int i = 0; i < 20; i++)
            DrawCircleV((Vector2){ (float)((i*211)%SCREEN_WIDTH), (float)((i*97)%SCREEN_HEIGHT) }, 30 + (i%5)*14, ColorAlpha(ColorFromHSV(i*22.0f + 200, 0.5f, 0.5f), 0.05f));

        if (showPath || dragging >= 0)
            for (int i = 0; i < POLY_N - 1; i++) DrawLineEx(poly[i], poly[i + 1], preview? 3 : 2, ColorAlpha(WHITE, 0.18f));

        float s = offset;
        for (int r = 0; r < reps; r++)
            for (int g = 0; g < glyphCount; g++)
            {
                float w = widths[g] + extra;
                if (cps[g] != ' ')
                {
                    // Position at the glyph's middle, angle from the curve just before and after it
                    Vector2 a = PointAt(s + w*0.15f), b = PointAt(s + w*0.85f), mid = Vector2Lerp(a, b, 0.5f);
                    float angle = atan2f(b.y - a.y, b.x - a.x)*RAD2DEG;
                    int n = 0;
                    const char *str = CodepointToUTF8(cps[g], &n);
                    Vector2 origin = { widths[g]/2 - 1, fontSize*0.85f };
                    Color col = ColorFromHSV(fmodf(s*0.25f + t*40, 360.0f), 0.65f, 1.0f);
                    DrawTextPro(font, str, Vector2Add(mid, (Vector2){ 3, 3 }), origin, angle, fontSize, 0, ColorAlpha(BLACK, 0.4f));
                    DrawTextPro(font, str, mid, origin, angle, fontSize, 0, col);
                }
                s += w;
            }

        if (!preview)
        {
            for (int i = 0; i < NP; i++)
            {
                bool near = Vector2Distance(mouse, pts[i]) < 30;
                DrawCircleV(pts[i], (near || dragging == i)? 11 : 8, (dragging == i)? GOLD : ColorAlpha(WHITE, 0.8f));
                DrawCircleLinesV(pts[i], 13, ColorAlpha(WHITE, 0.3f));
            }
            DrawText("Drag the points   S: spline type   P: path   Left/Right: speed   Up/Down: size", 12, 12, 16, LIGHTGRAY);
            DrawText(TextFormat("%s   loop %.0f px   %d glyphs x %d", basis? "B-spline" : "Catmull-Rom", totalLen, glyphCount, reps), 12, 422, 20, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: text on a path");
    font = GetFontDefault();
    SetTextureFilter(font.texture, TEXTURE_FILTER_BILINEAR);
    fontSize = preview? 50.0f : 40.0f;
    MeasureMessage();

    for (int i = 0; i < NP; i++)        // A loose ring, wider than tall
    {
        float a = i*2*PI/NP - PI/2;
        anchor[i] = (Vector2){ SCREEN_WIDTH/2.0f + cosf(a)*(i%2? 270 : 330), SCREEN_HEIGHT/2.0f + sinf(a)*(i%2? 140 : 170) };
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
