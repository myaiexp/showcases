// Text field: single and multi-line inputs with caret, selection, key repeat and counts; the card types itself
#include "raylib.h"
#include "field.h"
#include <math.h>
#include <string.h>
#include <stdlib.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450

static bool preview = false;
static Font font;
static float fs = 22, sp = 1, lineH = 28;
static Field fields[2];             // 0: name (single line), 1: message (multi-line)
static int focus = 1;
static double lastEdit = 0;         // The caret is solid right after any edit, then blinks
static bool dragging = false;

// What the card types: \t moves to the next field, \b is Backspace, \x11 is Shift+Left
static const char *script = "Ada Lovelace\tHello, raylib!\nTypign\b\bing works\x11\x11\x11\x11\x11types\nA caret that blinks and text that wraps.";
static int scriptPos = 0;
static float scriptWait = 1.0f;

static void ResetFields(void)
{
    for (int i = 0; i < 2; i++) { fields[i].len = 0; fields[i].caret = fields[i].anchor = 0; fields[i].text[0] = 0; }
    focus = 0;
    scriptPos = 0;
}

static void Autopilot(float dt)
{
    scriptWait -= dt;
    if (scriptWait > 0) return;
    char c = script[scriptPos];
    if (c == 0) { if (scriptWait < -3.0f) { ResetFields(); scriptWait = 0.8f; } return; }
    scriptPos++;
    if (c == '\t') focus = 1;
    else if (c == '\b') FieldKey(&fields[focus], KEY_BACKSPACE, false, false);
    else if (c == '\x11') FieldKey(&fields[focus], KEY_LEFT, true, false);
    else if (c == '\n') FieldKey(&fields[focus], KEY_ENTER, false, false);
    else FieldInsert(&fields[focus], c);
    lastEdit = GetTime();
    scriptWait = (c == '\b' || c == '\x11')? 0.22f : 0.05f + 0.001f*GetRandomValue(0, 70);
    if (script[scriptPos] == '\b' && c != '\b') scriptWait = 0.6f;       // A beat before noticing the typo
}

static const int repeatKeys[] = { KEY_BACKSPACE, KEY_DELETE, KEY_LEFT, KEY_RIGHT, KEY_UP, KEY_DOWN };
static float hold[6];

static void RealInput(float dt)
{
    Field *f = &fields[focus];
    bool shift = IsKeyDown(KEY_LEFT_SHIFT) || IsKeyDown(KEY_RIGHT_SHIFT);
    bool ctrl = IsKeyDown(KEY_LEFT_CONTROL) || IsKeyDown(KEY_RIGHT_CONTROL);
    int ch;
    while ((ch = GetCharPressed()) > 0) if (!ctrl) { FieldInsert(f, ch); lastEdit = GetTime(); }

    // Key repeat by hand: fire on press, wait 0.4 s, then fire every 35 ms while held
    for (int i = 0; i < 6; i++)
    {
        if (IsKeyPressed(repeatKeys[i])) { FieldKey(f, repeatKeys[i], shift, ctrl); hold[i] = -0.4f; lastEdit = GetTime(); }
        else if (IsKeyDown(repeatKeys[i]))
        {
            hold[i] += dt;
            while (hold[i] > 0.035f) { FieldKey(f, repeatKeys[i], shift, ctrl); hold[i] -= 0.035f; lastEdit = GetTime(); }
        }
    }
    int once[] = { KEY_ENTER, KEY_HOME, KEY_END, KEY_A };
    for (int i = 0; i < 4; i++) if (IsKeyPressed(once[i])) { FieldKey(f, once[i], shift, ctrl); lastEdit = GetTime(); }
    if (IsKeyPressed(KEY_TAB)) { focus = 1 - focus; lastEdit = GetTime(); }

    // Mouse: click focuses and places the caret, dragging extends the selection
    Vector2 m = GetMousePosition();
    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        for (int i = 0; i < 2; i++) if (CheckCollisionPointRec(m, fields[i].box)) { focus = i; dragging = true; f = &fields[i]; f->anchor = -1; }
    if (dragging && IsMouseButtonDown(MOUSE_BUTTON_LEFT))
    {
        f = &fields[focus];
        VLine rows[MAX_VLINES];
        int count = FieldLayout(f, rows);
        int row = (int)((m.y - f->box.y - (f->multi? 10 : 0))/lineH);
        if (!f->multi) row = 0;
        if (row < 0) row = 0;
        if (row >= count) row = count - 1;
        f->caret = FieldOffsetAt(f, rows, row, m.x - f->box.x - 14);
        if (f->anchor < 0) f->anchor = f->caret;
        lastEdit = GetTime();
    }
    else dragging = false;
}

static void DrawField(int index, const char *label)
{
    Field *f = &fields[index];
    bool active = (index == focus);
    VLine rows[MAX_VLINES];
    int count = FieldLayout(f, rows);
    float top = f->box.y + (f->multi? 10 : (f->box.height - fs)/2);
    float left = f->box.x + 14;

    DrawRectangleRounded(f->box, 0.08f, 8, (Color){ 22, 26, 42, 255 });
    DrawRectangleRoundedLinesEx(f->box, 0.08f, 8, 2, active? (Color){ 90, 160, 255, 255 } : (Color){ 70, 76, 100, 255 });
    if (!preview) DrawText(label, (int)f->box.x + 4, (int)f->box.y - 22, 18, active? SKYBLUE : GRAY);

    int a = f->caret < f->anchor? f->caret : f->anchor, b = f->caret < f->anchor? f->anchor : f->caret;
    for (int r = 0; r < count; r++)
    {
        float y = top + r*lineH;
        int lo = a > rows[r].start? a : rows[r].start, hi = b < rows[r].end? b : rows[r].end;
        if (lo < hi)        // The selection highlight for this row
        {
            float x0 = left + FieldTextWidth(f->text, rows[r].start, lo), x1 = left + FieldTextWidth(f->text, rows[r].start, hi);
            if ((f->text[rows[r].end - 1] == '\n') && (b >= rows[r].end)) x1 += 8;
            DrawRectangle((int)x0, (int)y - 2, (int)(x1 - x0), (int)lineH - 2, (Color){ 50, 100, 210, 255 });
        }
        char buf[FIELD_MAX];
        int n = rows[r].end - rows[r].start;
        if ((n > 0) && (f->text[rows[r].end - 1] == '\n')) n--;
        memcpy(buf, f->text + rows[r].start, n);
        buf[n] = 0;
        DrawTextEx(font, buf, (Vector2){ left, y }, fs, sp, RAYWHITE);
    }
    if (f->len == 0 && !active) DrawTextEx(font, "...", (Vector2){ left, top }, fs, sp, DARKGRAY);

    if (active && fmod(GetTime() - lastEdit, 1.0) < 0.6)
    {
        int row = FieldRowOf(rows, count, f->caret);
        DrawRectangle((int)(left + FieldCaretX(f, rows, row, f->caret)), (int)(top + row*lineH - 2), 2, (int)lineH - 2, (Color){ 255, 214, 90, 255 });
    }
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (preview) Autopilot(dt); else RealInput(dt);

    int words, lines;
    FieldCounts(&fields[1], &words, &lines);

    int selected = abs(fields[focus].caret - fields[focus].anchor);

    BeginDrawing();
        ClearBackground((Color){ 14, 16, 28, 255 });
        DrawField(0, "Name");
        DrawField(1, "Message");
        const char *stats = preview? TextFormat("%d chars   %d words", fields[1].len, words)
                                   : TextFormat("Message: %d chars   %d words   %d lines   %d selected", fields[1].len, words, lines, selected);
        DrawTextEx(font, stats, (Vector2){ 30, preview? 368.0f : 392.0f }, preview? 36.0f : 20.0f, 1, preview? GOLD : SKYBLUE);
        if (!preview)
        {
            DrawText("Type. Tab: switch field. Shift+arrows or drag: select. Ctrl+A: all. Hold Backspace to repeat", 20, 12, 16, LIGHTGRAY);
            DrawText("Ctrl+Left/Right and Ctrl+Backspace jump by words; Home/End; Up/Down follow the wrapped rows", 20, 424, 16, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: text field");
    font = GetFontDefault();
    fs = preview? 38.0f : 22.0f;
    sp = preview? 2.0f : 1.0f;
    lineH = preview? 46.0f : 28.0f;
    FieldSetup(font, fs, sp);
    fields[0].box = preview? (Rectangle){ 30, 16, 740, 64 } : (Rectangle){ 60, 80, 680, 40 };
    fields[0].maxRows = 1;
    fields[1].multi = true;
    fields[1].box = preview? (Rectangle){ 30, 94, 740, 256 } : (Rectangle){ 60, 160, 680, 200 };
    fields[1].maxRows = preview? 5 : 6;
    ResetFields();
    if (!preview)
    {
        const char *hello = "Hello, raylib!";
        for (int i = 0; hello[i]; i++) FieldInsert(&fields[1], hello[i]);
        focus = 1;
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
