// Syntax highlighter: a C snippet tokenised with text functions, drawn on a monospace grid with scrolling
#include "raylib.h"
#include "tokens.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450

static const char *snippet[] = {
    "// Count bounces of a ball",
    "#include \"raylib.h\"",
    "#define MAX_HITS 99",
    "",
    "typedef struct Ball {",
    "    Vector2 pos, vel;",
    "    float radius;",
    "} Ball;",
    "",
    "static int hits = 0;",
    "",
    "static void Step(Ball *b, float dt)",
    "{",
    "    b->pos.x += b->vel.x*dt;",
    "    b->pos.y += b->vel.y*dt;",
    "",
    "    /* bounce off the side walls */",
    "    if (b->pos.x < b->radius ||",
    "        b->pos.x > 800 - b->radius)",
    "    {",
    "        b->vel.x = -b->vel.x;",
    "        if (hits < MAX_HITS) hits++;",
    "    }",
    "}",
    "",
    "int main(void)",
    "{",
    "    InitWindow(800, 450, \"bounce\");",
    "    Ball ball = { { 400, 225 }, { 180, 140 }, 16.0f };",
    "    unsigned mask = 0xFF;",
    "    char tag = 'x';",
    "",
    "    while (!done)",
    "    {",
    "        Step(&ball, GetFrameTime());",
    "        BeginDrawing();",
    "            ClearBackground(RAYWHITE);",
    "            DrawText(TextFormat(\"%d\", hits),",
    "                     10, 10, 20, DARKGRAY);",
    "        EndDrawing();",
    "    }",
    "    CloseWindow();",
    "    return 0;",
    "}",
};
#define LINE_COUNT (int)(sizeof(snippet)/sizeof(snippet[0]))

static const Color palettes[2][T_COUNT] = {
    {   // Midnight
        { 220, 224, 240, 255 }, { 255, 120, 150, 255 }, { 120, 220, 230, 255 }, { 225, 228, 245, 255 }, { 130, 180, 255, 255 }, { 255, 190, 110, 255 },
        { 255, 160, 100, 255 }, { 150, 230, 140, 255 }, { 110, 120, 150, 255 }, { 200, 150, 255, 255 }, { 160, 170, 200, 255 } },
    {   // Paper
        { 40, 40, 50, 255 }, { 190, 30, 90, 255 }, { 0, 120, 140, 255 }, { 40, 40, 60, 255 }, { 20, 80, 200, 255 }, { 190, 100, 0, 255 },
        { 200, 90, 0, 255 }, { 30, 130, 40, 255 }, { 130, 135, 150, 255 }, { 120, 60, 200, 255 }, { 90, 95, 115, 255 } },
};
static const Color backgrounds[2] = { { 18, 20, 32, 255 }, { 246, 244, 236, 255 } };

static bool preview = false;
static Font font;
static char code[2400];
static Tok toks[MAX_TOKS];
static int tokCount = 0;
static int counts[T_COUNT];
static int theme = 0;
static float scroll = 0, scrollTarget = 0;
static float scanPos = 0;
static float fs, pitch, lineH;
static float glyphW[128];
static float codeX, top, viewH;

static void DrawToken(const Tok *t, Color tint, int cursor)
{
    int line = t->line, col = t->col;
    for (int k = 0; k < t->len; k++)
    {
        char ch = code[t->start + k];
        if (ch == '\n') { line++; col = 0; continue; }
        float y = top + line*lineH - scroll;
        if ((y > top - lineH) && (y < top + viewH))
        {
            // Characters the scan cursor has not reached yet stay grey
            Color c = (t->start + k <= cursor)? tint : ColorAlpha(palettes[theme][T_COMMENT], 0.5f);
            DrawTextCodepoint(font, ch, (Vector2){ codeX + col*pitch + (pitch - glyphW[(int)ch & 127])/2, y }, fs, c);
        }
        col++;
    }
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();
    float maxScroll = fmaxf(0, LINE_COUNT*lineH - viewH + 6);
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        float cycle = fmodf(t, 18.0f);
        scanPos = cycle*180.0f;
        scrollTarget = (0.5f - 0.5f*cosf(t*0.3f))*maxScroll;
    }
    else
    {
        scanPos += dt*1500;
        scrollTarget -= GetMouseWheelMove()*lineH*3;
        if (IsKeyPressed(KEY_DOWN) || IsKeyDown(KEY_J)) scrollTarget += lineH*(IsKeyDown(KEY_J)? 0.3f : 1);
        if (IsKeyPressed(KEY_UP) || IsKeyDown(KEY_K)) scrollTarget -= lineH*(IsKeyDown(KEY_K)? 0.3f : 1);
        if (IsKeyPressed(KEY_PAGE_DOWN)) scrollTarget += viewH - lineH;
        if (IsKeyPressed(KEY_PAGE_UP)) scrollTarget -= viewH - lineH;
        if (IsKeyPressed(KEY_T)) theme = 1 - theme;
        if (IsKeyPressed(KEY_R)) scanPos = 0;
    }
    scrollTarget = Clamp(scrollTarget, 0, maxScroll);
    scroll += (scrollTarget - scroll)*fminf(1, dt*10);
    int cursor = (int)scanPos;

    // The token under the mouse, and its first-line extent
    int hover = -1;
    if (!preview)
        for (int i = 0; i < tokCount; i++)
        {
            Rectangle r = { codeX + toks[i].col*pitch, top + toks[i].line*lineH - scroll, toks[i].len*pitch, lineH };
            if (toks[i].type != T_COMMENT && CheckCollisionPointRec(mouse, r) && mouse.y > top && mouse.y < top + viewH) hover = i;
        }
    int hoverLine = (!preview && mouse.y > top && mouse.y < top + viewH)? (int)((mouse.y - top + scroll)/lineH) : -1;

    BeginDrawing();
        ClearBackground(backgrounds[theme]);
        Color gutter = ColorAlpha(palettes[theme][T_COMMENT], 0.9f);
        DrawRectangle(0, (int)top, (int)codeX - 10, (int)viewH, ColorAlpha(palettes[theme][T_COMMENT], 0.12f));

        if (hoverLine >= 0 && hoverLine < LINE_COUNT)
            DrawRectangle(0, (int)(top + hoverLine*lineH - scroll), SCREEN_WIDTH, (int)lineH, ColorAlpha(palettes[theme][T_COMMENT], 0.13f));
        for (int i = 0; i < tokCount; i++)      // Same name as the hovered one: a soft box behind each
            if ((hover >= 0) && (toks[i].type == toks[hover].type) && (toks[i].type != T_PUNCT) && TextIsEqual(toks[i].text, toks[hover].text))
                DrawRectangleRounded((Rectangle){ codeX + toks[i].col*pitch - 2, top + toks[i].line*lineH - scroll, toks[i].len*pitch + 4, lineH - 2 }, 0.3f, 4, ColorAlpha(palettes[theme][toks[i].type], 0.28f));

        BeginScissorMode(0, (int)top, SCREEN_WIDTH, (int)viewH);
            for (int l = 0; l < LINE_COUNT; l++)
            {
                float y = top + l*lineH - scroll;
                if (y < top - lineH || y > top + viewH) continue;
                const char *num = TextFormat("%2d", l + 1);
                DrawTextEx(font, num, (Vector2){ 10, y }, fs, 1, (l == hoverLine)? palettes[theme][T_PLAIN] : gutter);
            }
            for (int i = 0; i < tokCount; i++) DrawToken(&toks[i], palettes[theme][toks[i].type], cursor);
            // The scan cursor: a bar at the character the tokeniser is on
            for (int i = 0; i < tokCount && cursor < toks[tokCount - 1].start + toks[tokCount - 1].len; i++)
                if ((toks[i].start <= cursor) && (cursor < toks[i].start + toks[i].len) && toks[i].type != T_COMMENT)
                    DrawRectangleRec((Rectangle){ codeX + (toks[i].col + cursor - toks[i].start)*pitch, top + toks[i].line*lineH - scroll, 3, lineH }, (Color){ 255, 214, 90, 255 });
        EndScissorMode();

        // Scrollbar
        float barH = viewH*viewH/(LINE_COUNT*lineH);
        DrawRectangleRounded((Rectangle){ SCREEN_WIDTH - 10, top + (maxScroll > 0? scroll/maxScroll*(viewH - barH) : 0), 6, barH }, 1.0f, 4, ColorAlpha(palettes[theme][T_COMMENT], 0.7f));

        if (!preview)
        {
            DrawRectangle(0, 0, SCREEN_WIDTH, 34, ColorAlpha(BLACK, 0.8f));
            DrawText("Wheel/Up/Down/J/K/PgUp: scroll   Hover: same names   T: theme   R: re-scan", 12, 9, 16, LIGHTGRAY);
            float x = 12;
            DrawRectangle(0, 414, SCREEN_WIDTH, 36, ColorAlpha(BLACK, 0.8f));
            for (int k = 1; k < T_COUNT; k++)
            {
                const char *label = TextFormat("%s %d", typeNames[k], counts[k]);
                DrawCircle((int)x + 4, 432, 4, palettes[0][k]);
                DrawText(label, (int)x + 14, 426, 14, LIGHTGRAY);
                x += MeasureText(label, 14) + 28;
            }
        }
        else DrawRectangle(0, SCREEN_HEIGHT - 8, (int)(SCREEN_WIDTH*fminf(1, scanPos/(float)TextLength(code))), 8, (Color){ 255, 214, 90, 255 });
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: syntax highlighter");
    font = GetFontDefault();

    int pos = 0;
    code[0] = 0;
    for (int i = 0; i < LINE_COUNT; i++) { TextAppend(code, snippet[i], &pos); TextAppend(code, "\n", &pos); }
    tokCount = Tokenise(code, toks, counts);

    fs = preview? 30.0f : 20.0f;
    pitch = preview? 17.0f : 11.5f;
    lineH = preview? 36.0f : 24.0f;
    codeX = preview? 58.0f : 48.0f;
    top = preview? 6.0f : 40.0f;
    viewH = preview? 430.0f : 370.0f;
    for (int c = 32; c < 127; c++) glyphW[c] = MeasureTextEx(font, TextFormat("%c", c), fs, 0).x;

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
