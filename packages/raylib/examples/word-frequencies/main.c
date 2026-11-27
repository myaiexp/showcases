// Word frequencies: TextSplit and TextToLower count a paragraph, a spiral packs the words into a cloud
#include "raylib.h"
#include <math.h>
#include <string.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_TOKENS 128
#define WORD_LEN 24

typedef struct Token { char text[WORD_LEN]; char key[WORD_LEN]; Rectangle rect; } Token;
typedef struct Entry { char key[WORD_LEN]; int count; float size; float hue; Rectangle rect; bool shown; } Entry;

static const char *paragraph =
    "The lighthouse stood at the edge of the sea, and the sea was never quiet. Every night the keeper climbed the stairs "
    "to light the lamp, and every morning the keeper climbed down to sleep. The lamp guided the ships, the ships carried "
    "the grain, and the grain fed the town. A town that forgets its lighthouse forgets the sea, and the sea does not "
    "forget a town. So the keeper kept the light, and the light kept the sea at bay, one night after another.";
static const char *stopWords[] = { "the", "a", "and", "to", "of", "its", "at", "in", "so", "one", "does", "not", "was", "never", "that" };

static bool preview = false;
static Font font;
static Token tokens[MAX_TOKENS];
static int tokenCount = 0;
static Entry entries[MAX_TOKENS];
static int entryCount = 0;
static char selected[WORD_LEN] = "";
static bool hideStops = true;
static int minCount = 1;
static const Rectangle cloudArea = { 440, 44, 345, 380 };
static float autoTimer = 0;
static int autoIndex = 0;

static bool IsStop(const char *key)
{
    for (int i = 0; i < (int)(sizeof(stopWords)/sizeof(stopWords[0])); i++) if (TextIsEqual(key, stopWords[i])) return true;
    return false;
}

// Split, strip punctuation, lower-case, then count each distinct word
static void Analyse(void)
{
    int n = 0;
    char **parts = TextSplit(paragraph, ' ', &n);       // Static strings: copy them out at once
    tokenCount = 0;
    entryCount = 0;
    for (int i = 0; i < n && tokenCount < MAX_TOKENS; i++)
    {
        Token *t = &tokens[tokenCount++];
        TextCopy(t->text, parts[i]);
        char letters[WORD_LEN];
        int k = 0;
        for (int c = 0; parts[i][c] && k < WORD_LEN - 1; c++) if ((parts[i][c] >= 'A') && (parts[i][c] <= 'z')) letters[k++] = parts[i][c];
        letters[k] = 0;
        TextCopy(t->key, TextToLower(letters));
        int e = 0;
        while (e < entryCount && !TextIsEqual(entries[e].key, t->key)) e++;
        if (e == entryCount) { TextCopy(entries[e].key, t->key); entries[e].count = 0; entryCount++; }
        entries[e].count++;
    }
    for (int a = 0; a < entryCount; a++)                // Most frequent first
        for (int b = a + 1; b < entryCount; b++)
            if (entries[b].count > entries[a].count) { Entry tmp = entries[a]; entries[a] = entries[b]; entries[b] = tmp; }
}

// Pack the cloud: each word walks an outward spiral until its rectangle is free
static void PackCloud(void)
{
    int maxCount = 1;
    for (int i = 0; i < entryCount; i++) if (!(hideStops && IsStop(entries[i].key)) && entries[i].count > maxCount) maxCount = entries[i].count;
    Vector2 centre = { cloudArea.x + cloudArea.width/2, cloudArea.y + cloudArea.height/2 };
    for (int i = 0; i < entryCount; i++)
    {
        Entry *e = &entries[i];
        e->shown = false;
        if ((hideStops && IsStop(e->key)) || (e->count < minCount)) continue;
        e->size = 20 + (maxCount > 1? 44.0f*(e->count - 1)/(maxCount - 1) : 10);
        e->hue = fmodf(i*47.0f + 10, 360);
        Vector2 sz = MeasureTextEx(font, e->key, e->size, 1);
        for (int step = 0; step < 4000 && !e->shown; step++)
        {
            float a = step*0.3f, r = 2 + step*0.18f;
            Rectangle rc = { centre.x + cosf(a)*r*1.3f - sz.x/2, centre.y + sinf(a)*r*0.9f - sz.y/2, sz.x, sz.y };
            bool free = rc.x > cloudArea.x && rc.y > cloudArea.y && rc.x + rc.width < cloudArea.x + cloudArea.width && rc.y + rc.height < cloudArea.y + cloudArea.height;
            for (int j = 0; j < i && free; j++)
                if (entries[j].shown && CheckCollisionRecs((Rectangle){ rc.x - 4, rc.y - 2, rc.width + 8, rc.height + 4 }, entries[j].rect)) free = false;
            if (free) { e->rect = rc; e->shown = true; }
        }
    }
}

// Word-wrap the paragraph into its panel, remembering each word's rectangle
static void LayoutText(void)
{
    float x = 22, y = 48;
    float space = MeasureTextEx(font, " ", 20, 1).x + 1;
    for (int i = 0; i < tokenCount; i++)
    {
        float w = MeasureTextEx(font, tokens[i].text, 20, 1).x;
        if (x + w > 410) { x = 22; y += 25; }
        tokens[i].rect = (Rectangle){ x, y, w, 22 };
        x += w + space;
    }
}

static const Entry *Find(const char *key)
{
    for (int i = 0; i < entryCount; i++) if (TextIsEqual(entries[i].key, key)) return &entries[i];
    return NULL;
}

static void UpdateDrawFrame(void)
{
    Vector2 mouse = GetMousePosition();
    const Entry *hover = NULL;

    if (!preview)
    {
        if (IsKeyPressed(KEY_S)) { hideStops = !hideStops; PackCloud(); }
        if (IsKeyPressed(KEY_UP) && minCount < 4) { minCount++; PackCloud(); }
        if (IsKeyPressed(KEY_DOWN) && minCount > 1) { minCount--; PackCloud(); }
        if (IsKeyPressed(KEY_ESCAPE)) selected[0] = 0;
        for (int i = 0; i < entryCount; i++) if (entries[i].shown && CheckCollisionPointRec(mouse, entries[i].rect)) hover = &entries[i];
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        {
            const char *pick = hover? hover->key : NULL;
            for (int i = 0; i < tokenCount; i++) if (CheckCollisionPointRec(mouse, tokens[i].rect)) pick = tokens[i].key;
            if (pick && !TextIsEqual(pick, selected)) TextCopy(selected, pick); else selected[0] = 0;
        }
    }
    else
    {
        autoTimer += GetFrameTime();
        if (autoTimer > 1.4f)
        {
            autoTimer = 0;
            int shown = 0, idx = autoIndex++;
            for (int i = 0; i < entryCount; i++) if (entries[i].shown) shown++;
            idx %= (shown > 6? 6 : shown);
            for (int i = 0, s = 0; i < entryCount; i++) if (entries[i].shown && s++ == idx) TextCopy(selected, entries[i].key);
        }
    }
    const Entry *sel = selected[0]? Find(selected) : NULL;

    BeginDrawing();
        ClearBackground((Color){ 18, 20, 32, 255 });
        DrawRectangleRounded((Rectangle){ 10, 40, 410, 400 }, 0.03f, 8, (Color){ 26, 29, 46, 255 });
        DrawRectangleRounded((Rectangle){ 430, 40, 360, 400 }, 0.03f, 8, (Color){ 22, 24, 38, 255 });

        // The text, with every occurrence of the chosen word highlighted
        for (int i = 0; i < tokenCount; i++)
        {
            bool match = selected[0] && TextIsEqual(tokens[i].key, selected);
            if (match) DrawRectangleRounded((Rectangle){ tokens[i].rect.x - 3, tokens[i].rect.y - 1, tokens[i].rect.width + 6, 24 }, 0.3f, 6, ColorFromHSV(sel? sel->hue : 50, 0.7f, 0.8f));
            bool hot = !preview && CheckCollisionPointRec(mouse, tokens[i].rect);
            DrawTextEx(font, tokens[i].text, (Vector2){ tokens[i].rect.x, tokens[i].rect.y }, 20, 1, match? BLACK : (hot? WHITE : (Color){ 190, 195, 215, 255 }));
        }

        // The cloud
        for (int i = 0; i < entryCount; i++)
        {
            const Entry *e = &entries[i];
            if (!e->shown) continue;
            bool on = TextIsEqual(e->key, selected), hot = (hover == e);
            Color c = ColorFromHSV(e->hue, on? 0.3f : 0.6f, 1.0f);
            if (selected[0] && !on) c = ColorAlpha(c, 0.35f);
            if (on) DrawRectangleRounded((Rectangle){ e->rect.x - 5, e->rect.y - 2, e->rect.width + 10, e->rect.height + 4 }, 0.3f, 6, ColorFromHSV(e->hue, 0.7f, 0.6f));
            DrawTextEx(font, e->key, (Vector2){ e->rect.x, e->rect.y }, e->size, 1, c);
            if (hot) DrawRectangle((int)e->rect.x, (int)(e->rect.y + e->rect.height), (int)e->rect.width, 2, WHITE);
        }
        if (!preview)
        {
            DrawText("Click a word (cloud or text)  S: stop words  Up/Down: min count  Esc: clear", 12, 12, 16, LIGHTGRAY);
            const Entry *info = sel? sel : hover;
            if (info) DrawText(TextFormat("\"%s\": %d of %d words (%.1f%%)", info->key, info->count, tokenCount, 100.0f*info->count/tokenCount), 450, 410, 20, WHITE);
            else DrawText(TextFormat("%d words, %d distinct", tokenCount, entryCount), 450, 410, 20, GRAY);
        }
        else if (sel) DrawText(TextFormat("%s x%d", sel->key, sel->count), 450, 400, 30, WHITE);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: word frequencies");
    font = GetFontDefault();
    SetTextureFilter(font.texture, TEXTURE_FILTER_BILINEAR);
    Analyse();
    LayoutText();
    PackCloud();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
