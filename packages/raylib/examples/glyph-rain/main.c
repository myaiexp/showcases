// Glyph rain: falling columns of codepoints with fading trails; a word rendered to a mask glows through it
#include "raylib.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_COLS 40
#define MAX_ROWS 20

typedef struct Stream { float head; float speed; int len; } Stream;

static bool preview = false;
static Font font;
static int cols, rows, cellW, cellH, fontSize;
static Stream streams[MAX_COLS];
static int glyph[MAX_ROWS][MAX_COLS];       // The codepoint shown in each cell
static float glow[MAX_ROWS][MAX_COLS];      // Cells of the hidden word light up when a head passes
static bool mask[MAX_ROWS][MAX_COLS];
static float speedScale = 1.0f;
static int density = 7;                     // Out of 10: how soon a finished stream is replaced
static int theme = 0;
static bool paused = false;
static const float hues[4] = { 130, 185, 40, 300 };
static const char *themeNames[4] = { "green", "cyan", "amber", "magenta" };

// Printable ASCII plus Latin-1 symbols and letters, all present in the default font
static int RandomGlyph(void)
{
    int v = GetRandomValue(0, 130);
    return (v < 94)? 33 + v : 161 + (v - 94)*2;
}

static void Respawn(Stream *s, bool initial)
{
    s->len = GetRandomValue(7, 16);
    s->speed = (float)GetRandomValue(60, 160)/10.0f;
    bool soon = GetRandomValue(0, 9) < density;
    s->head = initial? -(float)GetRandomValue(0, rows + 8) : -(float)(soon? GetRandomValue(0, 8) : GetRandomValue(14, 50));
}

// Render the word into a small image with the default font and read it back as a cell mask
static void BuildMask(const char *word)
{
    Image img = GenImageColor(cols, rows, BLACK);
    int w = MeasureText(word, 10);
    ImageDrawText(&img, word, (cols - w)/2, (rows - 10)/2, 10, WHITE);
    Color *px = LoadImageColors(img);
    for (int y = 0; y < rows; y++) for (int x = 0; x < cols; x++) mask[y][x] = px[y*cols + x].r > 110;
    UnloadImageColors(px);
    UnloadImage(img);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (!preview)
    {
        if (IsKeyPressed(KEY_UP)) speedScale = fminf(speedScale*1.3f, 4.0f);
        if (IsKeyPressed(KEY_DOWN)) speedScale = fmaxf(speedScale/1.3f, 0.2f);
        if (IsKeyPressed(KEY_RIGHT) && density < 10) density++;
        if (IsKeyPressed(KEY_LEFT) && density > 1) density--;
        if (IsKeyPressed(KEY_C) || IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) theme = (theme + 1)%4;
        if (IsKeyPressed(KEY_SPACE)) paused = !paused;
    }
    if (paused) dt = 0;

    for (int c = 0; c < cols; c++)
    {
        Stream *s = &streams[c];
        int before = (int)floorf(s->head);
        s->head += s->speed*speedScale*dt;
        int row = (int)floorf(s->head);
        if (row != before && row >= 0 && row < rows)       // A new row under the head: fresh glyph, and the word lights up
        {
            glyph[row][c] = RandomGlyph();
            if (mask[row][c]) glow[row][c] = 1.0f;
        }
        if (s->head - s->len > rows) Respawn(s, false);
    }
    for (int i = 0; i < 14; i++) glyph[GetRandomValue(0, rows - 1)][GetRandomValue(0, cols - 1)] = RandomGlyph();
    for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) glow[r][c] = fmaxf(0, glow[r][c] - dt*0.45f);

    float hue = hues[theme];
    Vector2 mouse = GetMousePosition();

    BeginDrawing();
        ClearBackground((Color){ 2, 8, 6, 255 });

        // The word, fading out slowly after each stream has passed
        for (int r = 0; r < rows; r++)
            for (int c = 0; c < cols; c++)
                if (glow[r][c] > 0)
                    DrawTextCodepoint(font, glyph[r][c], (Vector2){ (float)c*cellW, (float)r*cellH }, (float)fontSize, ColorFromHSV(hue, 0.35f, 1.0f));

        for (int c = 0; c < cols; c++)
        {
            Stream *s = &streams[c];
            int headRow = (int)floorf(s->head);
            for (int k = 0; k < s->len; k++)
            {
                int r = headRow - k;
                if (r < 0 || r >= rows) continue;
                float b = 1.0f - (float)k/s->len;
                Color col;
                if (k == 0) col = ColorFromHSV(hue, 0.08f, 1.0f);
                else col = ColorAlpha(ColorFromHSV(hue, 0.85f, 0.35f + 0.65f*b), 0.15f + 0.85f*b*b);
                // Near the cursor the glyphs flare
                if (!preview && (fabsf(mouse.x - (c + 0.5f)*cellW) < 50) && (fabsf(mouse.y - (r + 0.5f)*cellH) < 50)) col = ColorFromHSV(hue, 0.2f, 1.0f);
                DrawTextCodepoint(font, glyph[r][c], (Vector2){ (float)c*cellW, (float)r*cellH }, (float)fontSize, col);
            }
        }
        if (!preview)
        {
            DrawRectangle(0, 0, 640, 30, (Color){ 0, 0, 0, 170 });
            DrawText("Up/Down: speed   Left/Right: density   C or click: colour   Space: pause", 12, 8, 16, LIGHTGRAY);
            DrawText(TextFormat("%s  x%.1f  density %d", themeNames[theme], speedScale, density), 12, 424, 20, ColorFromHSV(hue, 0.6f, 0.9f));
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: glyph rain");
    font = GetFontDefault();

    fontSize = preview? 30 : 20;                    // Multiples of the default font's 10 px keep it crisp
    cellW = preview? 30 : 20;
    cellH = preview? 32 : 22;
    cols = SCREEN_WIDTH/cellW;
    rows = SCREEN_HEIGHT/cellH + 1;
    if (cols > MAX_COLS) cols = MAX_COLS;
    if (rows > MAX_ROWS) rows = MAX_ROWS;
    BuildMask(preview? "RAY" : "RAYLIB");

    for (int r = 0; r < rows; r++) for (int c = 0; c < cols; c++) glyph[r][c] = RandomGlyph();
    for (int c = 0; c < cols; c++) Respawn(&streams[c], true);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
