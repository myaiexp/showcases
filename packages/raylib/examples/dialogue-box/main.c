// Dialogue box: an RPG conversation with typewriter text, wrapped with MeasureTextEx, and chosen replies
#include "raylib.h"
#include "story.h"
#include <math.h>
#include <string.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_LINES 7
#define WRAP_WIDTH 700.0f

static bool preview = false;
static Font font;
static int current = 0;             // Index into story
static float typed = 0;             // Characters revealed so far
static char wrapped[MAX_LINES][160];
static int wrapCount = 0;
static int totalChars = 0;
static int choice = 0;
static float idle = 0;              // Seconds since the line finished (autopilot waits on it)
static float textSize = 22;

// Split a line's text into rows no wider than WRAP_WIDTH, measuring each candidate row with the font
static void Wrap(const char *text)
{
    wrapCount = 0;
    totalChars = 0;
    wrapped[0][0] = 0;
    char word[64];
    const char *p = text;
    while (*p)
    {
        int n = 0;
        while (*p && (*p != ' ') && (n < 63)) word[n++] = *p++;
        word[n] = 0;
        while (*p == ' ') p++;

        char candidate[200];
        if (wrapped[wrapCount][0]) TextCopy(candidate, TextFormat("%s %s", wrapped[wrapCount], word));
        else TextCopy(candidate, word);

        if ((MeasureTextEx(font, candidate, textSize, 2).x > WRAP_WIDTH) && wrapped[wrapCount][0] && (wrapCount < MAX_LINES - 1))
        {
            wrapCount++;
            TextCopy(wrapped[wrapCount], word);
        }
        else TextCopy(wrapped[wrapCount], candidate);
    }
    wrapCount++;
    for (int i = 0; i < wrapCount; i++) totalChars += (int)TextLength(wrapped[i]);
}

static void Goto(int line)
{
    current = line;
    typed = 0;
    idle = 0;
    choice = 0;
    Wrap(story[line].text);
}

// A bust made of shapes: head, hat, beard, eyes that blink, and a mouth that flaps while talking
static void DrawPortrait(Vector2 c, float scale, bool keeper, bool talking, float t, Color coat)
{
    float s = scale;
    DrawRectangleRounded((Rectangle){ c.x - 62*s, c.y + 38*s, 124*s, 80*s }, 0.5f, 8, coat);
    DrawCircleV(c, 44*s, keeper? (Color){ 232, 190, 150, 255 } : (Color){ 190, 140, 110, 255 });
    if (keeper)
    {
        DrawRectangleRounded((Rectangle){ c.x - 36*s, c.y + 6*s, 72*s, 62*s }, 0.7f, 8, (Color){ 220, 220, 225, 255 });     // Beard
        DrawRectangle((int)(c.x - 56*s), (int)(c.y - 28*s), (int)(112*s), (int)(10*s), (Color){ 30, 40, 70, 255 });          // Hat brim
        DrawRectangleRounded((Rectangle){ c.x - 38*s, c.y - 64*s, 76*s, 42*s }, 0.4f, 8, (Color){ 30, 40, 70, 255 });
    }
    else
    {
        DrawCircleSector(c, 48*s, 180, 360, 24, (Color){ 120, 50, 40, 255 });                                                   // Hair
    }
    bool blink = fmodf(t + (keeper? 0.0f : 1.3f), 3.2f) < 0.12f;
    float eyeH = blink? 2 : 9*s;
    DrawRectangle((int)(c.x - 22*s), (int)(c.y - 8*s), (int)(8*s), (int)eyeH, (Color){ 30, 30, 40, 255 });
    DrawRectangle((int)(c.x + 14*s), (int)(c.y - 8*s), (int)(8*s), (int)eyeH, (Color){ 30, 30, 40, 255 });
    float open = talking? (0.5f + 0.5f*sinf(t*22)) : 0;
    DrawRectangle((int)(c.x - 8*s), (int)(c.y + 16*s), (int)(16*s), (int)((3 + 10*open)*s), keeper? (Color){ 90, 40, 40, 255 } : (Color){ 110, 40, 40, 255 });
}

static void DrawScene(float t)
{
    DrawRectangleGradientV(0, 0, SCREEN_WIDTH, 270, (Color){ 10, 14, 40, 255 }, (Color){ 60, 70, 110, 255 });
    for (int i = 0; i < 40; i++)
        DrawCircle((i*173)%SCREEN_WIDTH, (i*61)%150, 1.4f + 0.8f*sinf(t*2 + i), (Color){ 255, 255, 255, 160 });
    DrawCircle(640, 70, 28, (Color){ 240, 236, 210, 255 });
    DrawRectangle(0, 210, SCREEN_WIDTH, 60, (Color){ 18, 28, 56, 255 });
    for (int i = 0; i < 9; i++)
        DrawRectangle((int)(fmodf(i*110 + t*14, 900) - 60), 222 + (i%3)*14, 60, 3, (Color){ 70, 90, 140, 255 });
    // The lighthouse in the middle, its beam sweeping
    DrawTriangle((Vector2){ 372, 220 }, (Vector2){ 428, 220 }, (Vector2){ 400, 70 }, (Color){ 230, 230, 235, 255 });
    DrawRectangle(386, 56, 28, 18, (Color){ 255, 220, 120, 255 });
    float sweep = sinf(t*0.9f);
    DrawTriangle((Vector2){ 400, 65 }, (Vector2){ 400 + 360*sweep, 40 }, (Vector2){ 400 + 360*sweep, 100 }, (Color){ 255, 230, 140, 50 });
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();
    const Line *l = &story[current];
    int replies = 0;
    while ((replies < 3) && l->reply[replies]) replies++;
    bool done = typed >= totalChars;

    typed += dt*(preview? 34.0f : 42.0f);
    if (done) idle += dt;

    if (!preview)
    {
        bool confirm = IsKeyPressed(KEY_SPACE) || IsKeyPressed(KEY_ENTER);
        if (!done) { if (confirm || IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) typed = (float)totalChars; }
        else
        {
            if (IsKeyPressed(KEY_DOWN) || IsKeyPressed(KEY_S)) choice = (choice + 1)%replies;
            if (IsKeyPressed(KEY_UP) || IsKeyPressed(KEY_W)) choice = (choice + replies - 1)%replies;
            for (int i = 0; i < replies; i++)
            {
                if (IsKeyPressed(KEY_ONE + i)) { Goto(l->next[i]); return; }
                Rectangle r = { 240, 100.0f + i*46, 330, 40 };
                if (CheckCollisionPointRec(GetMousePosition(), r))
                {
                    if (GetMouseDelta().x != 0 || GetMouseDelta().y != 0) choice = i;
                    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) { Goto(l->next[i]); return; }
                }
            }
            if (confirm) { Goto(l->next[choice]); return; }
        }
    }
    else if (done)
    {
        choice = (idle > 0.9f)? (current*2 + 1)%replies : 0;    // The autopilot picks a different reply per line
        if (idle > 2.6f) { Goto(l->next[choice]); return; }
    }

    BeginDrawing();
        ClearBackground(BLACK);
        DrawScene(t);
        bool talking = !done;
        DrawPortrait((Vector2){ 130, 160 }, preview? 1.1f : 1.0f, true, talking, t, (Color){ 40, 90, 120, 255 });
        DrawPortrait((Vector2){ 690, 170 }, 0.9f, false, false, t, (Color){ 150, 90, 40, 255 });

        // The replies float over the sea once the keeper has finished
        if (done)
            for (int i = 0; i < replies; i++)
            {
                Rectangle r = { 240, 100.0f + i*46, 330, 40 };
                if (preview) r = (Rectangle){ 215, 90.0f + i*56, 370, 48 };
                bool on = (i == choice);
                DrawRectangleRounded(r, 0.4f, 8, on? (Color){ 255, 214, 90, 255 } : (Color){ 20, 26, 60, 230 });
                DrawRectangleRoundedLinesEx(r, 0.4f, 8, 2, on? WHITE : (Color){ 120, 130, 190, 255 });
                if (!preview) DrawTextEx(font, TextFormat("%d", i + 1), (Vector2){ r.x + 10, r.y + 10 }, 20, 2, on? (Color){ 60, 40, 0, 255 } : GRAY);
                DrawTextEx(font, l->reply[i], (Vector2){ r.x + (preview? 16 : 34), r.y + (preview? 10.0f : 10.0f) }, preview? 24.0f : 20.0f, 2, on? (Color){ 40, 24, 0, 255 } : RAYWHITE);
            }

        // The dialogue panel
        Rectangle panel = { 30, 284, 740, 150 };
        DrawRectangleRounded(panel, 0.12f, 8, (Color){ 14, 18, 44, 245 });
        DrawRectangleRoundedLinesEx(panel, 0.12f, 8, 3, (Color){ 150, 170, 255, 255 });
        DrawRectangleRounded((Rectangle){ 50, 270, 180, 32 }, 0.5f, 8, (Color){ 255, 214, 90, 255 });
        DrawTextEx(font, "KEEPER MARA", (Vector2){ 62, 277 }, 20, 2, (Color){ 40, 24, 0, 255 });

        int left = (int)typed;
        float y = 312;
        for (int i = 0; i < wrapCount && left > 0; i++)
        {
            int n = (int)TextLength(wrapped[i]);
            DrawTextEx(font, TextSubtext(wrapped[i], 0, left < n? left : n), (Vector2){ 50, y }, textSize, 2, RAYWHITE);
            left -= n;
            y += textSize + 8;
        }
        if (done && (fmodf(t, 0.9f) < 0.55f) && (replies > 0) && !preview)
            DrawText("v", 740, 410, 20, (Color){ 255, 214, 90, 255 });
        if (!preview) DrawText("Space/click: skip typing    1-3, arrows + Enter or click: reply", 20, 12, 16, LIGHTGRAY);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: dialogue box");
    font = GetFontDefault();
    textSize = preview? 26.0f : 22.0f;
    Goto(0);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
