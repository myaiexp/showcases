// Data codecs: type text and watch DEFLATE, Base64 and the CRC32, MD5, SHA-1 and SHA-256 hashes follow it
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <stdio.h>
#include <string.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_TEXT 480
#define ROW 60

static const char *samples[] = {
    "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. How vexingly quick daft zebras jump!",
    "hahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahahaha",
    "{\"id\":1,\"name\":\"ada\",\"tags\":[\"x\",\"y\"]},{\"id\":2,\"name\":\"bob\",\"tags\":[\"x\",\"y\"]},{\"id\":3,\"name\":\"cyd\",\"tags\":[\"x\",\"y\"]},{\"id\":4}",
    "q7Zk2LxP9vB4mTn8RcW1sYd6HgJ3fUa5EoQ0iNe7XbVtKy2MlSp9CwDz4GhAr1FjOu8TnBq3Lv6XmPk5Ye0RiWc2HsZd9UaJg7NfOb4Et1VlQy8KxMp3Cw",
    "To be, or not to be, that is the question: whether tis nobler in the mind to suffer the slings and arrows of outrageous fortune."
};

static bool preview = false;            // Gallery card: sample texts type themselves out in turn
static char text[MAX_TEXT + 1] = { 0 };
static int length = 0;
static unsigned char *packed = NULL;
static int packedSize = 0;
static bool roundTrip = false, dirty = true;
static char crc[16], md5[40], sha1[48], sha256[72], b64[MAX_TEXT*2];
static int b64Size = 0, sampleIndex = 0;
static float typeClock = 0.0f;

// Digest words to hex. raylib hands back words; MD5's are little-endian, the SHA ones are numbers
static void Hex(char *out, const unsigned int *words, int count, bool littleEndian)
{
    for (int i = 0; i < count; i++)
    {
        unsigned int w = words[i];
        if (littleEndian) w = (w >> 24) | ((w >> 8) & 0xFF00) | ((w << 8) & 0xFF0000) | (w << 24);
        snprintf(out + 8*i, 9, "%08x", w);
    }
}

static void Recompute(void)
{
    if (packed) { MemFree(packed); packed = NULL; }
    packedSize = 0; roundTrip = false; dirty = false;
    if (length == 0) { crc[0] = md5[0] = sha1[0] = sha256[0] = b64[0] = '\0'; b64Size = 0; return; }
    const unsigned char *data = (const unsigned char *)text;
    packed = CompressData(data, length, &packedSize);
    int back = 0;
    unsigned char *again = DecompressData(packed, packedSize, &back);
    roundTrip = (again != NULL) && (back == length) && (memcmp(again, data, (size_t)length) == 0);
    MemFree(again);
    snprintf(crc, sizeof(crc), "%08x", ComputeCRC32(data, length));
    Hex(md5, ComputeMD5(data, length), 4, true);
    Hex(sha1, ComputeSHA1(data, length), 5, false);
    Hex(sha256, ComputeSHA256(data, length), 8, false);
    int n = 0;
    char *enc = EncodeDataBase64(data, length, &n);
    strncpy(b64, enc, sizeof(b64) - 1); b64[sizeof(b64) - 1] = '\0'; b64Size = n;
    MemFree(enc);
}

static void SetText(const char *s) { strncpy(text, s, MAX_TEXT); text[MAX_TEXT] = '\0'; length = (int)strlen(text); dirty = true; }

// One byte per cell, hue by value: plain text stays in a narrow band, packed data fills the spectrum
static void DrawBytes(const unsigned char *bytes, int count, int x, int y, int cell)
{
    for (int i = 0; i < count; i++)
        DrawRectangle(x + (i%64)*cell, y + (i/64)*cell, cell - 1, cell - 1, ColorFromHSV(bytes[i]*1.3f, 0.65f, 0.55f + 0.45f*bytes[i]/255.0f));
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.1f);
    if (preview)
    {
        // Type the current sample, hold, then move on to the next
        typeClock += dt;
        const char *s = samples[sampleIndex]; int full = (int)strlen(s), shown = (int)(typeClock*45.0f);
        if (shown > full + 70) { sampleIndex = (sampleIndex + 1)%5; typeClock = 0.0f; shown = 0; }
        if (shown > full) shown = full;
        if (shown != length) { memcpy(text, s, (size_t)shown); text[shown] = '\0'; length = shown; dirty = true; }
    }
    else
    {
        int ch;
        while ((ch = GetCharPressed()) != 0) if (ch >= 32 && ch <= 126 && length < MAX_TEXT) { text[length++] = (char)ch; text[length] = '\0'; dirty = true; }
        if ((IsKeyPressed(KEY_BACKSPACE) || IsKeyPressedRepeat(KEY_BACKSPACE)) && length > 0) { text[--length] = '\0'; dirty = true; }
        if (IsKeyPressed(KEY_TAB)) { sampleIndex = (sampleIndex + 1)%5; SetText(samples[sampleIndex]); }
        if (IsKeyPressed(KEY_DELETE)) SetText("");
    }
    if (dirty) Recompute();

    BeginDrawing();
        ClearBackground((Color){ 18, 20, 30, 255 });
        float ratio = (length > 0)? (float)packedSize/length : 1.0f;

        // The text field: the last rows of what is typed, with a caret
        int rows = (length + ROW - 1)/ROW, first = (rows > 3)? rows - 3 : 0;
        if (preview)
        {
            DrawRectangle(14, 14, 772, 50, Fade(WHITE, 0.08f));
            int from = (length > 34)? length - 34 : 0;
            DrawText(TextFormat("%s_", text + from), 24, 24, 30, RAYWHITE);
        }
        else
        {
            DrawRectangle(14, 14, 772, 78, Fade(WHITE, 0.08f));
            DrawRectangleLines(14, 14, 772, 78, Fade(SKYBLUE, 0.5f));
            for (int r = first; r < rows; r++)
            {
                char line[ROW + 1]; int n = (length - r*ROW > ROW)? ROW : length - r*ROW;
                memcpy(line, text + r*ROW, (size_t)n); line[n] = '\0';
                DrawText((r == rows - 1)? TextFormat("%s%s", line, (((int)(GetTime()*2.0))%2)? "_" : "") : line, 24, 20 + 22*(r - first), 20, RAYWHITE);
            }
            if (length == 0) DrawText("Type here (ASCII)", 24, 20, 20, GRAY);
        }

        int mapY = preview? 80 : 120;
        DrawText(TextFormat("text  %d B", length), 14, mapY - (preview? 0 : 22), preview? 24 : 20, LIGHTGRAY);
        DrawBytes((const unsigned char *)text, length, 14, mapY + (preview? 28 : 0), preview? 6 : 8);
        int mapY2 = preview? 190 : 218;
        DrawText(TextFormat("DEFLATE  %d B", packedSize), 14, mapY2 - (preview? 0 : 22), preview? 24 : 20, (ratio > 1.0f)? ORANGE : GREEN);
        if (packed) DrawBytes(packed, packedSize, 14, mapY2 + (preview? 28 : 0), preview? 6 : 8);

        // How much of the original is left, and whether it came back unchanged
        int barY = preview? 322 : 296;
        DrawRectangle(14, barY, 772, 22, Fade(WHITE, 0.12f));
        DrawRectangle(14, barY, (int)(772.0f*Clamp(ratio, 0.0f, 1.0f)), 22, (ratio > 1.0f)? ORANGE : (Color){ 90, 210, 130, 255 });
        if (length > 0) DrawText(TextFormat("%.0f%% of the original", ratio*100.0f), 22, barY + 1, 20, BLACK);
        if (preview)
        {
            DrawText(TextFormat("crc32  %s", crc), 14, 370, 30, SKYBLUE);
            DrawText(roundTrip? "round trip ok" : "", 14, 408, 30, GREEN);
        }
        else
        {
            DrawText(roundTrip? "DecompressData returned the same bytes" : "", 14, barY + 28, 20, GREEN);
            DrawText(TextFormat("CRC32   %s", crc), 14, 346 + 0, 18, SKYBLUE);
            DrawText(TextFormat("MD5     %s", md5), 14, 366, 18, SKYBLUE);
            DrawText(TextFormat("SHA-1   %s", sha1), 14, 386, 18, SKYBLUE);
            DrawText(TextFormat("SHA-256 %s", sha256), 14, 406, 18, SKYBLUE);
            DrawText(TextFormat("Base64 (%d chars)  %.58s%s", b64Size - 1 > 0? b64Size - 1 : 0, b64, (b64Size > 60)? "..." : ""), 14, 426, 18, GOLD);
            DrawText("Tab: sample   Del: clear", 560, barY + 28, 18, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: data codecs");
    SetText(preview? "" : samples[0]);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    if (packed) MemFree(packed);
    CloseWindow();
    return 0;
}
