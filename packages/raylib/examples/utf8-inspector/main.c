// UTF-8 inspector: a string broken into codepoints and bytes, with a walker using GetCodepointNext/Previous
#include "raylib.h"
#include <math.h>
#include <string.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_CARDS 8
#define TEXT_BYTES 64

typedef struct Card { int cp; int offset; int size; bool bad; bool hasGlyph; bool roundTrip; } Card;

static const char *previewSamples[] = { "ray", "caf\xC3\xA9", "na\xC3\xAFve", "5\xE2\x82\xAC \xE6\x97\xA5", "ok\xFF!" };
static const char *samples[] = { "raylib", "caf\xC3\xA9 \xC3\xB1", "na\xC3\xAFve \xC3\xBC", "5\xE2\x82\xAC \xE6\x97\xA5\xE6\x9C\xAC", "hi \xF0\x9F\x91\x8B", "bad\xFF!" };
#define SAMPLE_COUNT 6
#define PREVIEW_SAMPLE_COUNT 5

static bool preview = false;
static Font font;
static char text[TEXT_BYTES + 1];
static Card cards[MAX_CARDS];
static int maxCards = MAX_CARDS;
static int cardCount = 0;
static int byteCount = 0;
static int sampleIndex = 0;
static float reveal = 0;            // Preview: codepoints shown so far while the string "types" itself
static float holdTimer = 0;
static int walkOffset = 0;          // Byte offset of the walker
static bool walkBack = false;
static float walkTimer = 0;
static int walkCard = 0;
static char lastCall[96] = "";

static Color ByteColor(unsigned char b)
{
    if (b < 0x80) return (Color){ 90, 200, 120, 255 };          // 0xxxxxxx
    if ((b & 0xE0) == 0xC0) return (Color){ 255, 170, 80, 255 };    // 110xxxxx
    if ((b & 0xF0) == 0xE0) return (Color){ 255, 110, 160, 255 };   // 1110xxxx
    if ((b & 0xF8) == 0xF0) return (Color){ 190, 120, 255, 255 };   // 11110xxx
    return (Color){ 90, 160, 255, 255 };                        // 10xxxxxx continuation
}

static int PrefixBits(unsigned char b)
{
    if (b < 0x80) return 1;
    if ((b & 0xE0) == 0xC0) return 3;
    if ((b & 0xF0) == 0xE0) return 4;
    if ((b & 0xF8) == 0xF0) return 5;
    return 2;
}

// Decode the whole string into cards with GetCodepointNext, and check each against CodepointToUTF8
static void Decode(void)
{
    cardCount = 0;
    byteCount = (int)TextLength(text);
    int off = 0;
    while (off < byteCount && cardCount < maxCards)
    {
        int size = 0;
        Card *c = &cards[cardCount++];
        c->cp = GetCodepointNext(text + off, &size);
        c->offset = off;
        c->size = size;
        c->bad = (c->cp == '?') && (text[off] != '?');          // The decoder answers '?' for bytes that are not UTF-8
        c->hasGlyph = GetGlyphInfo(font, c->cp).value == c->cp;
        int n = 0;
        const char *enc = CodepointToUTF8(c->cp, &n);
        c->roundTrip = !c->bad && (n == size) && (memcmp(enc, text + off, size) == 0);
        off += size;
    }
    walkOffset = 0;
    walkBack = false;
}

static void SetText(const char *s)
{
    TextCopy(text, s);
    Decode();
}

static void WalkStep(void)
{
    int size = 0, cp;
    if (!walkBack)
    {
        cp = GetCodepointNext(text + walkOffset, &size);
        TextCopy(lastCall, TextFormat("GetCodepointNext(text + %d) = U+%04X, size %d", walkOffset, cp, size));
        for (int i = 0; i < cardCount; i++) if (cards[i].offset == walkOffset) walkCard = i;
        walkOffset += size;
        if (walkOffset >= byteCount) walkBack = true;
    }
    else
    {
        cp = GetCodepointPrevious(text + walkOffset, &size);
        TextCopy(lastCall, TextFormat("GetCodepointPrevious(text + %d) = U+%04X, size %d", walkOffset, cp, size));
        walkOffset -= size;
        for (int i = 0; i < cardCount; i++) if (cards[i].offset == walkOffset) walkCard = i;
        if (walkOffset <= 0) { walkOffset = 0; walkBack = false; }
    }
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();

    if (!preview)
    {
        int ch;
        while ((ch = GetCharPressed()) > 0)
        {
            int n = 0;
            const char *enc = CodepointToUTF8(ch, &n);
            if (cardCount < MAX_CARDS && byteCount + n <= TEXT_BYTES) { TextCopy(text + byteCount, enc); Decode(); }
        }
        if (IsKeyPressed(KEY_BACKSPACE) && byteCount > 0)
        {
            int size = 0;
            GetCodepointPrevious(text + byteCount, &size);      // How many bytes the last codepoint takes
            text[byteCount - size] = 0;
            Decode();
        }
        if (IsKeyPressed(KEY_ENTER)) SetText("");
        for (int k = 0; k < SAMPLE_COUNT; k++) if (IsKeyPressed(KEY_ONE + k)) SetText(samples[k]);
    }
    else
    {
        // Autopilot: each sample is typed one codepoint at a time, then held
        const char *s = previewSamples[sampleIndex];
        int total = GetCodepointCount(s);
        reveal += dt*3.0f;
        if (reveal < total)
        {
            int n = 0, off = 0;
            for (int i = 0; i < (int)reveal; i++) { GetCodepointNext(s + off, &n); off += n; }
            char partial[TEXT_BYTES + 1];
            TextCopy(partial, TextSubtext(s, 0, off));
            if (TextLength(partial) != (unsigned)byteCount) SetText(partial);
        }
        else
        {
            if ((int)TextLength(text) != (int)TextLength(s)) SetText(s);
            holdTimer += dt;
            if (holdTimer > 5.0f) { holdTimer = 0; reveal = 0; sampleIndex = (sampleIndex + 1)%PREVIEW_SAMPLE_COUNT; }
        }
    }
    walkTimer += dt;
    if (walkTimer > 0.55f) { walkTimer = 0; if (byteCount > 0) WalkStep(); }

    float cardW = 94, gap = 3, x0 = 12;
    int total = GetCodepointCount(text);

    BeginDrawing();
        ClearBackground((Color){ 16, 18, 30, 255 });
        if (!preview) DrawText("Type anything (Latin-1 shows; others fall back to ?)   1-6: samples   Enter: clear", 12, 10, 16, LIGHTGRAY);

        float top = preview? 10.0f : 40.0f;
        if (preview) BeginMode2D((Camera2D){ { 0, 0 }, { 0, 0 }, 0, 1.3f });
        for (int i = 0; i < cardCount; i++)
        {
            Card *c = &cards[i];
            float x = x0 + i*(cardW + gap);
            bool walked = (i == walkCard) && byteCount > 0;
            Rectangle tile = { x, top, cardW, 76 };
            DrawRectangleRounded(tile, 0.15f, 6, walked? (Color){ 50, 58, 96, 255 } : (Color){ 26, 30, 50, 255 });
            if (walked) DrawRectangleRoundedLinesEx(tile, 0.15f, 6, 3, (Color){ 255, 214, 90, 255 });

            // The glyph the font has for it (or its fallback)
            const char *enc = CodepointToUTF8(c->cp, &(int){ 0 });
            if (c->bad) enc = "\xEF\xBF\xBD";
            Vector2 sz = MeasureTextEx(font, c->bad? "?" : enc, 40, 0);
            DrawTextEx(font, c->bad? "?" : enc, (Vector2){ x + (cardW - sz.x)/2, top + 6 }, 40, 0, c->hasGlyph && !c->bad? RAYWHITE : (Color){ 255, 120, 120, 255 });
            DrawTextEx(font, TextFormat("U+%04X", c->cp), (Vector2){ x + 8, top + 52 }, preview? 22.0f : 20.0f, 1, SKYBLUE);

            for (int j = 0; j < c->size; j++)
            {
                unsigned char b = (unsigned char)text[c->offset + j];
                Rectangle br = { x, top + 82 + j*54.0f, cardW, 50 };
                Color bc = ByteColor(b);
                DrawRectangleRounded(br, 0.2f, 6, ColorAlpha(bc, 0.22f));
                DrawRectangleRoundedLinesEx(br, 0.2f, 6, 2, bc);
                DrawTextEx(font, TextFormat("%02X", b), (Vector2){ br.x + 6, br.y + 2 }, 24, 1, bc);
                for (int bit = 0; bit < 8; bit++)       // The bits: prefix bits dim, payload bits bright
                {
                    bool on = (b >> (7 - bit)) & 1;
                    DrawTextCodepoint(font, on? '1' : '0', (Vector2){ br.x + 6 + bit*10.6f, br.y + 28 }, 20, bit < PrefixBits(b)? ColorAlpha(bc, 0.6f) : RAYWHITE);
                }
            }
            if (c->bad) DrawText("invalid", (int)x + 14, (int)(top + 96), 20, RED);
        }
        if (preview) EndMode2D();
        if (cardCount == 0) DrawText("Empty string", 24, (int)top + 20, 30, DARKGRAY);

        // What the functions say about the whole string
        float py = preview? 338.0f : 348.0f;
        DrawRectangleRounded((Rectangle){ 12, py, 776, preview? 104.0f : 94.0f }, 0.08f, 6, (Color){ 24, 28, 46, 255 });
        DrawText(TextFormat("TextLength = %d bytes", byteCount), 28, (int)py + (preview? 6 : 12), preview? 30 : 22, (Color){ 255, 170, 80, 255 });
        DrawText(TextFormat("GetCodepointCount = %d", total), preview? 28 : 300, (int)py + (preview? 38 : 12), preview? 30 : 22, (Color){ 90, 200, 120, 255 });
        if (!preview)
        {
            DrawText(TextFormat("Walker: %s", lastCall), 28, (int)py + 40, 18, (Color){ 255, 214, 90, 255 });
            bool allOk = true;
            for (int i = 0; i < cardCount; i++) if (!cards[i].roundTrip) allOk = false;
            DrawText(allOk? "CodepointToUTF8 re-encodes every codepoint to the same bytes" : "A codepoint does not round-trip (bad input or no encoding)", 28, (int)py + 66, 18, allOk? GRAY : RED);
        }
        else DrawText(TextFormat("%.1f bytes per codepoint", total > 0? (float)byteCount/total : 0.0f), 28, (int)py + 70, 30, LIGHTGRAY);
        (void)t;
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: UTF-8 inspector");
    font = GetFontDefault();
    maxCards = preview? 5 : MAX_CARDS;
    SetText(preview? "" : samples[1]);
    if (!preview) { walkOffset = 0; WalkStep(); }

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
