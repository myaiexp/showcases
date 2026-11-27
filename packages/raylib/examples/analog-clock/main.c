// Analog clock: ring-and-sector face with a sweeping second hand, local time from time.h, plus a stopwatch
#include "raylib.h"
#include "raymath.h"
#include <time.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_LAPS 5

static const Vector2 centre = { 230, 225 };
static const Vector2 swCentre = { 600, 170 };
static float watch = 0;                 // Stopwatch seconds
static bool running = false;
static float laps[MAX_LAPS];
static int lapCount = 0;
static int lastSec = -1;
static double secChangedAt = 0;
static float lapTimer = 0;
static bool preview = false;

// Angle in degrees for a fraction of a full turn, 0 at twelve o'clock (raylib's 0 degrees is three o'clock)
static float Turn(float fraction) { return fraction*360.0f - 90.0f; }

static Vector2 OnCircle(Vector2 c, float radius, float fraction)
{
    float a = Turn(fraction)*DEG2RAD;
    return (Vector2){ c.x + cosf(a)*radius, c.y + sinf(a)*radius };
}

static void DrawHand(Vector2 c, float fraction, float length, float tail, float thick, Color color)
{
    DrawLineEx(OnCircle(c, -tail, fraction), OnCircle(c, length, fraction), thick, color);
}

static void WatchButton(Rectangle r, const char *label, bool *clicked)
{
    bool over = !preview && CheckCollisionPointRec(GetMousePosition(), r);
    DrawRectangleRounded(r, 0.4f, 6, over? (Color){ 70, 76, 100, 255 } : (Color){ 44, 48, 66, 255 });
    DrawRectangleRoundedLinesEx(r, 0.4f, 6, 2, (Color){ 100, 110, 150, 255 });
    DrawText(label, (int)(r.x + r.width/2 - MeasureText(label, 20)/2), (int)r.y + 9, 20, RAYWHITE);
    *clicked = over && IsMouseButtonPressed(MOUSE_BUTTON_LEFT);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    time_t raw = time(NULL);
    struct tm *local = localtime(&raw);
    if (local->tm_sec != lastSec) { lastSec = local->tm_sec; secChangedAt = GetTime(); }
    float frac = (float)fminf((float)(GetTime() - secChangedAt), 0.999f);
    float seconds = local->tm_sec + frac;
    float minutes = local->tm_min + seconds/60.0f;
    float hours = (local->tm_hour%12) + minutes/60.0f;

    bool startStop = false, lap = false, reset = false;
    if (preview)
    {
        running = true; lapTimer += dt;
        if (lapTimer > 4.0f) { lapTimer = 0; lap = true; }
        if (watch > 22.0f) reset = true;
    }
    else
    {
        startStop = IsKeyPressed(KEY_SPACE); lap = IsKeyPressed(KEY_L); reset = IsKeyPressed(KEY_R);
    }
    if (running) watch += dt;

    BeginDrawing();
        ClearBackground((Color){ 18, 20, 30, 255 });
        DrawRectangleGradientH(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 26, 30, 46, 255 }, (Color){ 14, 15, 24, 255 });

        // Face: bezel ring, dial disc, progress rings for seconds and minutes
        DrawCircleV(centre, 200, Fade(BLACK, 0.4f));
        DrawRing(centre, 184, 196, 0, 360, 72, (Color){ 120, 126, 150, 255 });
        DrawRing(centre, 178, 184, 0, 360, 72, (Color){ 60, 64, 84, 255 });
        DrawCircleV(centre, 178, (Color){ 22, 24, 36, 255 });
        DrawRing(centre, 166, 172, Turn(0), Turn(minutes/60.0f), 60, (Color){ 90, 160, 255, 255 });
        DrawRing(centre, 156, 162, Turn(0), Turn(seconds/60.0f), 60, (Color){ 255, 120, 90, 255 });
        DrawRingLines(centre, 156, 172, 0, 360, 72, Fade(WHITE, 0.08f));
        DrawCircleSector(centre, 150, Turn(seconds/60.0f) - 50, Turn(seconds/60.0f), 20, Fade((Color){ 255, 90, 70, 255 }, 0.18f));  // Comet tail behind the second hand

        for (int i = 0; i < 60; i++)
        {
            bool hour = (i%5 == 0);
            DrawLineEx(OnCircle(centre, hour? 128 : 140, i/60.0f), OnCircle(centre, 150, i/60.0f), hour? 4 : 2, hour? RAYWHITE : GRAY);
        }
        for (int h = 1; h <= 12; h++)
        {
            Vector2 p = OnCircle(centre, 106, h/12.0f);
            const char *t = TextFormat("%d", h);
            DrawText(t, (int)(p.x - MeasureText(t, 26)/2), (int)(p.y - 13), 26, (Color){ 220, 224, 240, 255 });
        }

        DrawHand(centre, hours/12.0f, 70, 12, 9, RAYWHITE);
        DrawHand(centre, minutes/60.0f, 108, 14, 6, (Color){ 190, 215, 255, 255 });
        DrawHand(centre, seconds/60.0f, 138, 28, 3, (Color){ 255, 90, 70, 255 });
        DrawCircleV(centre, 9, (Color){ 255, 90, 70, 255 });
        DrawCircleV(centre, 4, (Color){ 22, 24, 36, 255 });

        // Digital readout
        DrawText(TextFormat("%02d:%02d:%02d", local->tm_hour, local->tm_min, local->tm_sec), 490, 28, preview? 44 : 48, RAYWHITE);
        if (!preview) DrawText(TextFormat("%04d-%02d-%02d  (local time from time.h)", local->tm_year + 1900, local->tm_mon + 1, local->tm_mday), 492, 80, 16, GRAY);

        // Stopwatch: a ring that fills once a minute, a sector for the current second
        DrawRing(swCentre, 62, 72, 0, 360, 60, (Color){ 40, 44, 62, 255 });
        DrawRing(swCentre, 62, 72, Turn(0), Turn(fmodf(watch, 60.0f)/60.0f), 60, (Color){ 120, 230, 160, 255 });
        DrawCircleSector(swCentre, 52, Turn(0), Turn(fmodf(watch, 1.0f)), 30, Fade((Color){ 120, 230, 160, 255 }, 0.25f));
        const char *wt = TextFormat("%02d:%02d.%02d", (int)watch/60, (int)watch%60, (int)(fmodf(watch, 1.0f)*100));
        DrawText(wt, (int)swCentre.x - MeasureText(wt, 22)/2, (int)swCentre.y - 11, 22, RAYWHITE);

        if (!preview)
        {
            bool b1, b2, b3;
            WatchButton((Rectangle){ 490, 262, 90, 36 }, running? "Stop" : "Start", &b1);
            WatchButton((Rectangle){ 590, 262, 90, 36 }, "Lap", &b2);
            WatchButton((Rectangle){ 690, 262, 90, 36 }, "Reset", &b3);
            startStop |= b1; lap |= b2; reset |= b3;
            DrawText("Space: start/stop   L: lap   R: reset", 490, 308, 16, LIGHTGRAY);
        }
        else DrawText("stopwatch", 560, 255, 20, GRAY);
        if (!preview)
            for (int i = 0; i < lapCount; i++)
                DrawText(TextFormat("lap %d   %02d:%05.2f", i + 1, (int)laps[i]/60, fmodf(laps[i], 60.0f)), 490, 340 + i*20, 16, GRAY);
    EndDrawing();

    if (startStop) running = !running;
    if (lap && running) { if (lapCount == MAX_LAPS) { for (int i = 1; i < MAX_LAPS; i++) laps[i - 1] = laps[i]; lapCount--; } laps[lapCount++] = watch; }
    if (reset) { watch = 0; running = preview; lapCount = 0; }
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: analog clock");
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
