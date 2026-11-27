// Typing trainer: a timed test with live WPM and accuracy; the card is typed by a fallible autopilot
#include "raylib.h"
#include <math.h>
#include <string.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_CHARS 400
#define MAX_LINES 40
#define MAX_HISTORY 64

typedef enum { READY, RUNNING, DONE } Phase;

static const char *words[] = { "light", "brave", "stone", "river", "quick", "maple", "ember", "glass", "north", "cloud", "paper", "swift", "grain",
    "tower", "lunar", "field", "storm", "salt", "wind", "gold", "echo", "dust", "iron", "moss", "reed", "fern", "bell", "lamp", "harbor",
    "orbit", "pixel", "frame", "raven", "cedar", "ocean", "silver", "garden", "window", "forest", "bridge", "signal", "copper", "winter" };
#define WORD_COUNT (int)(sizeof(words)/sizeof(words[0]))

static bool preview = false;
static Font font;
static char target[MAX_CHARS];
static int length = 0;
static unsigned char mark[MAX_CHARS];       // 0 untyped, 1 right, 2 wrong
static float charX[MAX_CHARS];
static int charLine[MAX_CHARS];
static int pos = 0;                         // How many characters have been typed
static Phase phase = READY;
static float elapsed = 0, duration = 30;
static int keystrokes = 0, mistakes = 0;
static float history[MAX_HISTORY];
static int historyCount = 0;
static float lineScroll = 0;
static float fs, pitch, lineH;
static float glyphW[128];
static Rectangle panel;
static float doneTimer = 0;
// Autopilot state
static float nextKey = 1.0f;
static int fixIn = -1;                      // Keystrokes left before the typist notices a slip (-1: none)
static int backspaces = 0;
static int slipExtra = 0;

static void NewPassage(void)
{
    int cols = (int)((panel.width - 40)/pitch);
    length = 0;
    int col = 0, line = 0;
    while (true)
    {
        const char *w = words[GetRandomValue(0, WORD_COUNT - 1)];
        int n = (int)TextLength(w);
        if (length + n + 1 >= MAX_CHARS - 2 || line >= MAX_LINES - 2) break;
        if (col + n > cols) { col = 0; line++; if (line >= (preview? 5 : 7)) break; }
        for (int i = 0; i < n; i++) { target[length] = w[i]; charX[length] = col*pitch; charLine[length] = line; length++; col++; }
        if (col < cols) { target[length] = ' '; charX[length] = col*pitch; charLine[length] = line; length++; col++; }
    }
    if (length > 0 && target[length - 1] == ' ') length--;
    target[length] = 0;
    memset(mark, 0, sizeof mark);
    pos = 0; elapsed = 0; keystrokes = 0; mistakes = 0; historyCount = 0; phase = READY; lineScroll = 0;
    fixIn = -1; backspaces = 0; doneTimer = 0;
}

static float Wpm(void)
{
    int right = 0;
    for (int i = 0; i < pos; i++) if (mark[i] == 1) right++;
    return elapsed > 0.5f? (right/5.0f)/(elapsed/60.0f) : 0;
}
static float Accuracy(void) { return keystrokes > 0? 100.0f*(keystrokes - mistakes)/keystrokes : 100.0f; }

static void TypeChar(int ch)
{
    if (phase == DONE || pos >= length) return;
    if (phase == READY) phase = RUNNING;
    bool right = (ch == target[pos]);
    mark[pos++] = right? 1 : 2;
    keystrokes++;
    if (!right) mistakes++;
    if (pos >= length) { phase = DONE; }
}

static void Backspace(void) { if (phase == RUNNING && pos > 0) { pos--; mark[pos] = 0; } }

// The card's typist: about 60 WPM with uneven rhythm, and a slip now and then that it fixes after a beat
static void Autopilot(float dt)
{
    if (phase == DONE) return;
    nextKey -= dt;
    if (nextKey > 0) return;
    nextKey = 0.07f + 0.0022f*GetRandomValue(0, 60);
    if (backspaces > 0) { Backspace(); backspaces--; nextKey += 0.05f; if (backspaces == 0) nextKey += 0.25f; return; }
    if (fixIn == 0) { backspaces = slipExtra + 1; slipExtra = 0; fixIn = -1; nextKey += 0.35f; return; }
    if (fixIn > 0) { TypeChar(target[pos]); slipExtra++; fixIn--; return; }
    if (GetRandomValue(0, 99) < 9 && pos < length - 4)
    {
        TypeChar(target[pos] == 'e'? 'r' : 'e');            // A slip: a wrong letter
        fixIn = GetRandomValue(0, 2);
        slipExtra = 0;
        return;
    }
    TypeChar(target[pos]);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (preview) Autopilot(dt);
    else
    {
        int ch;
        while ((ch = GetCharPressed()) > 0) if (ch >= 32 && ch < 127) TypeChar(ch);
        static float hold = 0;
        if (IsKeyPressed(KEY_BACKSPACE)) { Backspace(); hold = -0.4f; }
        else if (IsKeyDown(KEY_BACKSPACE)) { hold += dt; while (hold > 0.04f) { Backspace(); hold -= 0.04f; } }
        if (IsKeyPressed(KEY_TAB) || IsKeyPressed(KEY_ENTER)) NewPassage();
    }
    if (phase == RUNNING)
    {
        elapsed += dt;
        if (historyCount < MAX_HISTORY && elapsed >= historyCount + 1) history[historyCount++] = Wpm();
        if (elapsed >= duration) phase = DONE;
    }
    if (phase == DONE && preview) { doneTimer += dt; if (doneTimer > 4.5f) NewPassage(); }

    int curLine = charLine[pos < length? pos : length - 1];
    float wantScroll = fmaxf(0, curLine - 1.0f);
    lineScroll += (wantScroll - lineScroll)*fminf(1, dt*8);
    float t = (float)GetTime();

    BeginDrawing();
        ClearBackground((Color){ 17, 19, 30, 255 });

        // Stats
        float sy = preview? 16.0f : 44.0f;
        const char *labels[3] = { "WPM", "ACCURACY", "TIME" };
        const char *values[3] = { TextFormat("%.0f", Wpm()), TextFormat("%.0f%%", Accuracy()), TextFormat("%.0f", fmaxf(0, duration - elapsed)) };
        Color tints[3] = { (Color){ 255, 214, 90, 255 }, (Color){ 110, 220, 140, 255 }, (Color){ 120, 180, 255, 255 } };
        for (int i = 0; i < 3; i++)
        {
            Rectangle r = { 30 + i*250.0f, sy, 230, preview? 76.0f : 60.0f };
            DrawRectangleRounded(r, 0.2f, 6, (Color){ 26, 30, 48, 255 });
            if (!preview) DrawText(labels[i], (int)r.x + 14, (int)r.y + 8, 16, GRAY);
            DrawText(values[i], (int)r.x + 14, (int)r.y + (preview? 10 : 26), preview? 56 : 30, tints[i]);
        }

        // The passage
        DrawRectangleRounded(panel, 0.05f, 8, (Color){ 22, 25, 40, 255 });
        BeginScissorMode((int)panel.x, (int)panel.y, (int)panel.width, (int)panel.height);
        for (int i = 0; i < length; i++)
        {
            Vector2 p = { panel.x + 20 + charX[i], panel.y + 14 + (charLine[i] - lineScroll)*lineH };
            if (p.y < panel.y - lineH || p.y > panel.y + panel.height) continue;
            Color c = (Color){ 120, 128, 160, 255 };
            if (mark[i] == 1) c = (Color){ 110, 220, 140, 255 };
            if (mark[i] == 2)
            {
                DrawRectangleRounded((Rectangle){ p.x - 1, p.y - 2, pitch, lineH - 6 }, 0.2f, 4, (Color){ 120, 30, 40, 255 });
                c = (Color){ 255, 130, 130, 255 };
            }
            if (i == pos && phase != DONE)
            {
                bool on = fmodf(t, 1.0f) < 0.65f || phase == RUNNING;
                if (on) DrawRectangle((int)p.x, (int)(p.y + fs + 2), (int)pitch - 2, 3, (Color){ 255, 214, 90, 255 });
                c = RAYWHITE;
            }
            DrawTextCodepoint(font, target[i], (Vector2){ p.x + (pitch - glyphW[(int)target[i]])/2, p.y }, fs, c);
        }
        EndScissorMode();

        // Progress
        DrawRectangle(30, (int)(panel.y + panel.height + 14), 740, preview? 12 : 8, (Color){ 30, 34, 54, 255 });
        DrawRectangle(30, (int)(panel.y + panel.height + 14), (int)(740.0f*pos/(length > 0? length : 1)), preview? 12 : 8, (Color){ 110, 220, 140, 255 });
        if (!preview)
        {
            DrawText("Type the words. Backspace fixes (hold to repeat). Tab or Enter: new passage", 12, 12, 16, LIGHTGRAY);
            if (phase == READY) DrawText("The clock starts with your first key", 30, 400, 20, GRAY);
            else DrawText(TextFormat("%d keystrokes, %d mistakes", keystrokes, mistakes), 30, 400, 20, GRAY);
        }

        if (phase == DONE)
        {
            DrawRectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, ColorAlpha(BLACK, 0.7f));
            Rectangle box = { 100, 40, 600, 370 };
            DrawRectangleRounded(box, 0.06f, 8, (Color){ 28, 32, 54, 255 });
            DrawRectangleRoundedLinesEx(box, 0.06f, 8, 3, (Color){ 255, 214, 90, 255 });
            DrawText("Results", 130, 58, preview? 40 : 30, RAYWHITE);
            DrawText(TextFormat("%.0f WPM", Wpm()), 130, 110, 60, (Color){ 255, 214, 90, 255 });
            DrawText(TextFormat("%.0f%% accurate", Accuracy()), 400, 118, preview? 40 : 30, (Color){ 110, 220, 140, 255 });
            DrawText(TextFormat("%d mistakes", mistakes), 400, 160, preview? 34 : 24, (Color){ 255, 130, 130, 255 });
            // WPM per second as a line graph
            Rectangle g = { 130, 220, 540, 150 };
            DrawRectangleRec(g, (Color){ 20, 23, 38, 255 });
            float top = 20;
            for (int i = 0; i < historyCount; i++) if (history[i] > top) top = history[i];
            for (int i = 1; i < historyCount; i++)
            {
                Vector2 a = { g.x + (i - 1)*g.width/(historyCount > 1? historyCount - 1 : 1), g.y + g.height - history[i - 1]/top*g.height*0.9f };
                Vector2 b = { g.x + i*g.width/(historyCount - 1), g.y + g.height - history[i]/top*g.height*0.9f };
                DrawLineEx(a, b, 4, (Color){ 255, 214, 90, 255 });
                DrawCircleV(b, 4, WHITE);
            }
            if (!preview) { DrawText("words per minute, each second", 136, 224, 16, GRAY); DrawText("Tab or Enter: try again", 130, 380, 20, LIGHTGRAY); }
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: typing trainer");
    font = GetFontDefault();
    fs = preview? 40.0f : 30.0f;
    pitch = preview? 24.0f : 17.0f;
    lineH = preview? 56.0f : 44.0f;
    duration = preview? 14.0f : 30.0f;
    panel = preview? (Rectangle){ 30, 108, 740, 170 } : (Rectangle){ 30, 124, 740, 160 };
    for (int c = 32; c < 127; c++) glyphW[c] = MeasureTextEx(font, TextFormat("%c", c), fs, 0).x;
    panel.height = 3*lineH + 18;
    NewPassage();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
