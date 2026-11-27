// Bitmap font from code: a 5x7 font in C arrays, packed with key-colour separators and loaded as a Font
#include "raylib.h"
#include "glyphs.h"
#include <ctype.h>
#include <string.h>
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define PER_ROW 16
#define SHEET_W (1 + PER_ROW*(GLYPH_W + 1))
#define SHEET_H (1 + (GLYPH_COUNT/PER_ROW)*(GLYPH_H + 1))
#define SHEET_SCALE 5
#define MAX_MSG 80

static const Color KEY = { 255, 0, 255, 255 };
static bool preview = false;
static Font font;
static Texture2D sheetTex;
static char msg[MAX_MSG + 1] = "HELLO FROM A FONT MADE OF C ARRAYS - TYPE TO CHANGE THIS MESSAGE   ";
static float scroll = 0;
static float speed = 90;
static int hovered = 'A';

// The sheet: key colour everywhere, then each glyph's 5x7 cell (transparent, with white lit pixels)
static Image BuildSheet(void)
{
    Color *px = MemAlloc(SHEET_W*SHEET_H*sizeof(Color));
    for (int i = 0; i < SHEET_W*SHEET_H; i++) px[i] = KEY;
    for (int g = 0; g < GLYPH_COUNT; g++)
    {
        int cx = 1 + (g%PER_ROW)*(GLYPH_W + 1), cy = 1 + (g/PER_ROW)*(GLYPH_H + 1);
        for (int y = 0; y < GLYPH_H; y++)
            for (int x = 0; x < GLYPH_W; x++)
                px[(cy + y)*SHEET_W + cx + x] = (glyphRows[g][y] >> (GLYPH_W - 1 - x)) & 1? WHITE : (Color){ 0, 0, 0, 0 };
    }
    return (Image){ px, SHEET_W, SHEET_H, 1, PIXELFORMAT_UNCOMPRESSED_R8G8B8A8 };
}

// Draw text one glyph at a time so each can take its own colour (a rainbow that slides along)
static void DrawRainbow(const char *text, Vector2 pos, float size, float spacing, float phase)
{
    char one[2] = { 0, 0 };
    for (int i = 0; text[i]; i++)
    {
        one[0] = text[i];
        DrawTextEx(font, one, pos, size, spacing, ColorFromHSV(fmodf(phase + i*14.0f, 360.0f), 0.7f, 1.0f));
        pos.x += MeasureTextEx(font, one, size, spacing).x + spacing;
    }
}

static void DrawBigGlyph(int cp, int x, int y, int px)
{
    int g = cp - GLYPH_FIRST;
    DrawRectangle(x - 4, y - 4, GLYPH_W*px + 8, GLYPH_H*px + 8, (Color){ 14, 16, 30, 255 });
    for (int r = 0; r < GLYPH_H; r++)
        for (int c = 0; c < GLYPH_W; c++)
        {
            bool on = (glyphRows[g][r] >> (GLYPH_W - 1 - c)) & 1;
            DrawRectangle(x + c*px, y + r*px, px - 1, px - 1, on? GOLD : (Color){ 30, 34, 56, 255 });
        }
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();
    Vector2 sheetPos = { 20, 86 };

    // Typing edits the marquee message; arrows change its speed
    if (!preview)
    {
        int ch;
        while ((ch = GetCharPressed()) > 0)
        {
            ch = toupper(ch);
            int len = (int)strlen(msg);
            if ((ch >= GLYPH_FIRST) && (ch < GLYPH_FIRST + GLYPH_COUNT) && (len < MAX_MSG)) { msg[len] = (char)ch; msg[len + 1] = 0; }
        }
        if (IsKeyPressed(KEY_BACKSPACE) && (strlen(msg) > 0)) msg[strlen(msg) - 1] = 0;
        if (IsKeyPressed(KEY_RIGHT)) speed += 30;
        if (IsKeyPressed(KEY_LEFT)) speed -= 30;
        if (IsKeyPressed(KEY_ENTER)) strcpy(msg, "HELLO FROM A FONT MADE OF C ARRAYS - TYPE TO CHANGE THIS MESSAGE   ");

        // The glyph under the mouse on the sheet
        Vector2 m = GetMousePosition();
        int gx = (int)((m.x - sheetPos.x)/(SHEET_SCALE*(GLYPH_W + 1)));
        int gy = (int)((m.y - sheetPos.y - SHEET_SCALE)/(SHEET_SCALE*(GLYPH_H + 1)));
        if ((m.x > sheetPos.x) && (gx >= 0) && (gx < PER_ROW) && (m.y > sheetPos.y) && (gy >= 0) && (gy < GLYPH_COUNT/PER_ROW))
            hovered = GLYPH_FIRST + gy*PER_ROW + gx;
    }
    else hovered = GLYPH_FIRST + 33 + ((int)(t*2.2f))%26;       // Preview: tour through A-Z

    scroll += speed*dt;
    int marqueeSize = preview? 56 : 42;
    float marqueeW = MeasureTextEx(font, msg, (float)marqueeSize, marqueeSize/7.0f).x + 3*marqueeSize;
    if (marqueeW < 1) marqueeW = 1;
    if (scroll > marqueeW) scroll -= marqueeW;
    if (scroll < 0) scroll += marqueeW;

    BeginDrawing();
        ClearBackground((Color){ 20, 22, 40, 255 });

        if (!preview)
        {
            DrawTextEx(font, "BITMAP FONT FROM CODE", (Vector2){ 20, 12 }, 28, 4, GOLD);
            DrawText("Type to change the marquee, Left/Right speed, Enter reset, hover the sheet", 20, 48, 16, LIGHTGRAY);

            // The sheet as LoadFontFromImage saw it (magenta separators) and the hovered glyph
            Rectangle sheetRec = { sheetPos.x, sheetPos.y, SHEET_W*SHEET_SCALE, SHEET_H*SHEET_SCALE };
            DrawRectangleRec(sheetRec, KEY);
            for (int g = 0; g < GLYPH_COUNT; g++)       // Cells are transparent: put a dark card behind each
            {
                Rectangle r = GetGlyphAtlasRec(font, GLYPH_FIRST + g);
                DrawRectangle((int)(sheetPos.x + r.x*SHEET_SCALE), (int)(sheetPos.y + r.y*SHEET_SCALE), (int)(r.width*SHEET_SCALE), (int)(r.height*SHEET_SCALE), (Color){ 30, 34, 70, 255 });
            }
            DrawTexturePro(sheetTex, (Rectangle){ 0, 0, SHEET_W, SHEET_H }, sheetRec, (Vector2){ 0, 0 }, 0, WHITE);
            Rectangle hr = GetGlyphAtlasRec(font, hovered);
            DrawRectangleLinesEx((Rectangle){ sheetPos.x + hr.x*SHEET_SCALE - 2, sheetPos.y + hr.y*SHEET_SCALE - 2, hr.width*SHEET_SCALE + 4, hr.height*SHEET_SCALE + 4 }, 2, LIME);
            DrawBigGlyph(hovered, 540, 90, 14);
            DrawTextEx(font, TextFormat("CODEPOINT %d", hovered), (Vector2){ 630, 100 }, 14, 2, WHITE);
            DrawTextEx(font, TextFormat("RECT %d,%d %dX%d", (int)hr.x, (int)hr.y, (int)hr.width, (int)hr.height), (Vector2){ 630, 124 }, 14, 2, SKYBLUE);
            DrawTextEx(font, TextFormat("ADVANCE %d", GetGlyphInfo(font, hovered).advanceX), (Vector2){ 630, 148 }, 14, 2, SKYBLUE);

            const char *sample = "PACK MY BOX WITH FIVE DOZEN LIQUOR JUGS";
            float y = 262;
            for (int s = 1; s <= 3; s++)
            {
                DrawTextEx(font, sample, (Vector2){ 20, y }, 7.0f*s, (float)s, s == 1? LIGHTGRAY : (s == 2? SKYBLUE : PINK));
                y += 7*s + 8;
            }
        }
        else
        {
            DrawTextEx(font, "BITMAP FONT", (Vector2){ 22, 18 }, 56, 8, GOLD);
            DrawBigGlyph(hovered, 520, 110, 22);
            DrawTextEx(font, "FROM C ARRAYS", (Vector2){ 22, 110 }, 42, 6, SKYBLUE);
            DrawTextEx(font, "5X7 PIXELS", (Vector2){ 22, 185 }, 42, 6, PINK);
        }

        // Marquee
        DrawRectangle(0, 340, SCREEN_WIDTH, preview? 100 : 80, (Color){ 8, 9, 20, 255 });
        for (int copy = 0; copy < 3; copy++)
            DrawRainbow(msg, (Vector2){ 20 - scroll + copy*marqueeW, preview? 362.0f : 358.0f }, (float)marqueeSize, marqueeSize/7.0f, t*120);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: bitmap font from code");

    Image sheet = BuildSheet();
    sheetTex = LoadTextureFromImage(sheet);
    font = LoadFontFromImage(sheet, KEY, GLYPH_FIRST);      // Reads the cell sizes from the key-colour lines
    SetTextureFilter(font.texture, TEXTURE_FILTER_POINT);
    UnloadImage(sheet);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadFont(font);
    UnloadTexture(sheetTex);
    CloseWindow();
    return 0;
}
