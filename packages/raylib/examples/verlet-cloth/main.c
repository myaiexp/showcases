// Verlet cloth: a banner of point masses and distance constraints; grab it, slash it, blow wind through it
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define COLS 42
#define ROWS 24
#define SPACING 12.5f
#define ITERATIONS 7
#define STEP (1.0f/60.0f)
#define TEAR_STRETCH 3.0f

typedef struct Point {
    Vector2 position;
    Vector2 previous;       // Verlet keeps no velocity: it is position minus previous
    bool pinned;
} Point;

static Point points[ROWS][COLS];
static bool rightAlive[ROWS][COLS - 1];     // The link from (r,c) to (r,c+1)
static bool downAlive[ROWS - 1][COLS];      // The link from (r,c) to (r+1,c)
static bool preview = false;
static float wind = 1.0f;
static float accumulator = 0;
static int grabRow = -1, grabCol = -1;
static Vector2 cursor, lastCursor;
static bool grabbing = false, slashing = false, moved = false;
static bool draggingSlider = false;

static void ResetCloth(void)
{
    Vector2 origin = { (SCREEN_WIDTH - (COLS - 1)*SPACING)/2.0f, 44 };
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++)
        {
            Vector2 p = { origin.x + c*SPACING, origin.y + r*SPACING };
            points[r][c] = (Point){ p, p, (r == 0) && (c%5 == 0 || c == COLS - 1) };
        }
    for (int r = 0; r < ROWS; r++) for (int c = 0; c < COLS - 1; c++) rightAlive[r][c] = true;
    for (int r = 0; r < ROWS - 1; r++) for (int c = 0; c < COLS; c++) downAlive[r][c] = true;
    grabRow = -1;
}

// Pulls two points back to the rest distance; a link stretched too far tears
static bool Satisfy(Point *a, Point *b, bool grabbedA, bool grabbedB)
{
    Vector2 delta = Vector2Subtract(b->position, a->position);
    float distance = Vector2Length(delta);
    if (distance < 0.0001f) return true;
    if (distance > SPACING*TEAR_STRETCH) return false;
    Vector2 correction = Vector2Scale(delta, (distance - SPACING)/distance);
    float wa = (a->pinned || grabbedA)? 0.0f : 1.0f, wb = (b->pinned || grabbedB)? 0.0f : 1.0f;
    if (wa + wb == 0.0f) return true;
    a->position = Vector2Add(a->position, Vector2Scale(correction, wa/(wa + wb)));
    b->position = Vector2Subtract(b->position, Vector2Scale(correction, wb/(wa + wb)));
    return true;
}

static void Step(float time)
{
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++)
        {
            Point *p = &points[r][c];
            if (p->pinned) continue;
            // Gusty wind that varies across the cloth, plus gravity
            float gust = 0.55f + 0.45f*sinf(time*2.1f + p->position.y*0.025f + p->position.x*0.012f);
            Vector2 accel = { wind*gust*620.0f, 900.0f + wind*gust*60.0f*sinf(time*3.0f + (float)c) };
            Vector2 velocity = Vector2Scale(Vector2Subtract(p->position, p->previous), 0.992f);
            p->previous = p->position;
            p->position = Vector2Add(Vector2Add(p->position, velocity), Vector2Scale(accel, STEP*STEP));
        }

    for (int it = 0; it < ITERATIONS; it++)
    {
        if (grabRow >= 0) points[grabRow][grabCol].position = cursor;
        for (int r = 0; r < ROWS; r++)
            for (int c = 0; c < COLS; c++)
            {
                bool gHere = (r == grabRow) && (c == grabCol);
                if ((c < COLS - 1) && rightAlive[r][c])
                    rightAlive[r][c] = Satisfy(&points[r][c], &points[r][c + 1], gHere, (r == grabRow) && (c + 1 == grabCol));
                if ((r < ROWS - 1) && downAlive[r][c])
                    downAlive[r][c] = Satisfy(&points[r][c], &points[r + 1][c], gHere, (r + 1 == grabRow) && (c == grabCol));
            }
    }
    for (int r = 0; r < ROWS; r++)      // The floor of the window
        for (int c = 0; c < COLS; c++)
            if (points[r][c].position.y > SCREEN_HEIGHT - 4) points[r][c].position.y = SCREEN_HEIGHT - 4;
}

// Slash: cut every link whose middle the cursor swept across
static void Slash(Vector2 from, Vector2 to)
{
    for (int r = 0; r < ROWS; r++)
        for (int c = 0; c < COLS; c++)
        {
            if ((c < COLS - 1) && rightAlive[r][c] && CheckCollisionPointLine(Vector2Lerp(points[r][c].position, points[r][c + 1].position, 0.5f), from, to, 9)) rightAlive[r][c] = false;
            if ((r < ROWS - 1) && downAlive[r][c] && CheckCollisionPointLine(Vector2Lerp(points[r][c].position, points[r + 1][c].position, 0.5f), from, to, 9)) downAlive[r][c] = false;
        }
}

static void DrawCloth(void)
{
    for (int r = 0; r < ROWS - 1; r++)
        for (int c = 0; c < COLS - 1; c++)
        {
            if (!(rightAlive[r][c] && rightAlive[r + 1][c] && downAlive[r][c] && downAlive[r][c + 1])) continue;
            Vector2 a = points[r][c].position, b = points[r][c + 1].position, d = points[r + 1][c].position, e = points[r + 1][c + 1].position;
            // Crumpled cells are darker: area against rest area, from a cross product
            float area = fabsf(Vector2CrossProduct(Vector2Subtract(b, a), Vector2Subtract(d, a)))/(SPACING*SPACING);
            float fold = Clamp(Vector2DotProduct(Vector2Normalize(Vector2Subtract(b, a)), Vector2Normalize(Vector2Subtract(e, d))), 0, 1);
            float light = Clamp(0.35f + 0.55f*area*fold + 0.12f*Vector2Normalize(Vector2Subtract(d, a)).x, 0.25f, 1.1f);
            // A banner: three bands with a sun in the middle
            float band = (float)r/(ROWS - 1);
            Color base = (band < 0.33f)? (Color){ 224, 86, 74, 255 } : (band < 0.66f)? (Color){ 245, 214, 120, 255 } : (Color){ 70, 150, 200, 255 };
            if (Vector2Distance((Vector2){ (float)c, (float)r*1.0f }, (Vector2){ COLS/2.0f, ROWS/2.0f }) < 5.0f) base = (Color){ 250, 250, 240, 255 };
            Color color = (Color){ (unsigned char)fminf(base.r*light, 255), (unsigned char)fminf(base.g*light, 255), (unsigned char)fminf(base.b*light, 255), 255 };
            DrawTriangle(a, d, b, color);  DrawTriangle(a, b, d, color);
            DrawTriangle(b, d, e, color);  DrawTriangle(b, e, d, color);
        }
}

static void UpdateDrawFrame(void)
{
    float time = (float)GetTime();
    lastCursor = cursor;

    if (preview)
    {
        // Scripted visitor: tug the middle, then slash across, then start over
        static float lastPhase = 0;
        float phase = fmodf(time, 16.0f);
        if (phase < lastPhase) ResetCloth();
        grabbing = (phase > 4.0f) && (phase < 7.0f);
        slashing = (phase > 9.0f) && (phase < 12.0f);
        if (phase < 8.0f) cursor = (Vector2){ 400.0f + 140.0f*sinf((phase - 4.0f)*2.0f), 190.0f + 60.0f*sinf((phase - 4.0f)*3.0f) };
        else cursor = Vector2Lerp((Vector2){ 130, 110 }, (Vector2){ 680, 330 }, (phase - 9.0f)/3.0f);
        if (phase < 4.2f) cursor = (Vector2){ 400, 190 };
        if (phase > 9.0f && phase < 9.1f) lastCursor = cursor;
        lastPhase = phase;
        wind = 1.2f + 0.8f*sinf(time*0.8f);
    }
    else
    {
        Vector2 mouse = GetMousePosition();
        if (!moved && (mouse.x != 0 || mouse.y != 0)) moved = true;
        if (moved) cursor = mouse;
        grabbing = IsMouseButtonDown(MOUSE_BUTTON_LEFT) && !draggingSlider;
        slashing = IsMouseButtonDown(MOUSE_BUTTON_RIGHT);
        Rectangle track = { 640, 424, 130, 8 };
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(mouse, (Rectangle){ track.x - 10, track.y - 12, track.width + 20, 32 })) draggingSlider = true;
        if (draggingSlider) { wind = Clamp((mouse.x - track.x)/track.width, 0, 1)*2.5f; if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) draggingSlider = false; }
        if (IsKeyPressed(KEY_R)) ResetCloth();
    }

    // Pick the nearest point when a grab starts, let go when it ends
    static bool wasGrabbing = false;
    if (grabbing && !wasGrabbing)
    {
        float best = 40.0f;
        for (int r = 0; r < ROWS; r++)
            for (int c = 0; c < COLS; c++)
            {
                float d = Vector2Distance(points[r][c].position, cursor);
                if ((d < best) && !points[r][c].pinned) { best = d; grabRow = r; grabCol = c; }
            }
    }
    if (!grabbing) grabRow = -1;
    wasGrabbing = grabbing;
    if (slashing) Slash(lastCursor, cursor);

    accumulator += fminf(GetFrameTime(), 0.05f);
    while (accumulator >= STEP) { Step(time); accumulator -= STEP; }

    BeginDrawing();
        ClearBackground((Color){ 24, 26, 38, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 24, 26, 38, 255 }, (Color){ 44, 40, 58, 255 });
        DrawCloth();
        DrawLineEx((Vector2){ points[0][0].position.x - 14, 44 }, (Vector2){ points[0][COLS - 1].position.x + 14, 44 }, 6, (Color){ 150, 110, 70, 255 });
        for (int c = 0; c < COLS; c++) if (points[0][c].pinned) DrawCircleV(points[0][c].position, 4, GOLD);

        if (grabRow >= 0) DrawCircleLinesV(cursor, 12, RAYWHITE);
        if (slashing) DrawLineEx(lastCursor, cursor, 3, Fade(WHITE, 0.8f));
        if (!preview)
        {
            DrawText("Left drag: grab   Right drag: slash   R: new banner", 12, 12, 20, LIGHTGRAY);
            DrawText(TextFormat("wind %.1f", wind), 640, 400, 16, LIGHTGRAY);
            DrawRectangle(640, 424, 130, 8, Fade(GRAY, 0.5f));
            DrawRectangle(640, 424, (int)(130*wind/2.5f), 8, SKYBLUE);
            DrawCircleV((Vector2){ 640 + 130*wind/2.5f, 428 }, 9, RAYWHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: verlet cloth");
    ResetCloth();
    cursor = (Vector2){ 400, 200 };
    if (preview) wind = 1.5f;

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
