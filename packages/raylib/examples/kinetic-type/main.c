// Kinetic typography: phrases animated glyph by glyph with DrawTextCodepoint and DrawTextPro
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <string.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_ITEMS 40
#define SCENE_TIME 3.8f
#define SCENE_COUNT 6

typedef struct Item {
    int cp;             // The codepoint
    Vector2 home;       // Centre of the glyph when the phrase is at rest
    float w;            // Its advance
} Item;

static const char *phrases[SCENE_COUNT] = { "HELLO, WORLD", "SPIN CYCLE", "¡POP POP!", "RAYLIB\nTEXT", "SPREAD OUT", "GLYPH BY\nGLYPH" };
static const char *names[SCENE_COUNT] = { "wave: DrawTextCodepoint", "spin: DrawTextPro rotation", "pop: scale travels along the phrase", "drop: eased fall with a bounce", "orbit: line to circle", "typewriter with a pop" };
static const float sizes[SCENE_COUNT] = { 84, 100, 100, 110, 100, 100 };

static bool preview = false;
static Font font;
static Item items[MAX_ITEMS];
static int itemCount = 0;
static float itemSize = 90;
static int scene = 0;
static float sceneTime = 0;
static bool paused = false;
static float spacing = 6;

// Place every glyph: lines are split at '\n', centred on the screen, glyphs found with GetCodepointNext
static void Layout(const char *text, float size)
{
    itemCount = 0;
    itemSize = size;
    int lines = 1;
    for (const char *c = text; *c; c++) if (*c == '\n') lines++;

    int line = 0, i = 0;
    while (text[i] && (itemCount < MAX_ITEMS))
    {
        int lineStart = itemCount, n = 0, m = 0;
        float width = 0;
        while (text[i] && (text[i] != '\n') && (itemCount < MAX_ITEMS))
        {
            int cp = GetCodepointNext(text + i, &n);
            const char *s = CodepointToUTF8(cp, &m);
            items[itemCount].cp = cp;
            items[itemCount].w = MeasureTextEx(font, s, size, 0).x + spacing;
            width += items[itemCount].w;
            i += n;                                     // GetCodepointNext reports how many bytes it read
            itemCount++;
        }
        float x = (SCREEN_WIDTH - width)/2;
        for (int k = lineStart; k < itemCount; k++)
        {
            items[k].home = (Vector2){ x + items[k].w/2, SCREEN_HEIGHT/2.0f + (line - (lines - 1)/2.0f)*size*1.15f };
            x += items[k].w;
        }
        if (text[i] == '\n') i++;
        line++;
    }
}

static float EaseInOut(float t) { return t < 0.5f? 4*t*t*t : 1 - powf(-2*t + 2, 3)/2; }
static float EaseOutBounce(float t)
{
    if (t < 1/2.75f) return 7.5625f*t*t;
    if (t < 2/2.75f) { t -= 1.5f/2.75f; return 7.5625f*t*t + 0.75f; }
    if (t < 2.5f/2.75f) { t -= 2.25f/2.75f; return 7.5625f*t*t + 0.9375f; }
    t -= 2.625f/2.75f;
    return 7.5625f*t*t + 0.984375f;
}

// One glyph about its own centre: offset, rotation in degrees, scale and tint
static void DrawGlyph(const Item *it, Vector2 offset, float rot, float scale, Color tint)
{
    int n = 0;
    const char *s = CodepointToUTF8(it->cp, &n);
    float size = itemSize*scale;
    Vector2 origin = { (it->w - spacing)*scale/2, size/2 };
    DrawTextPro(font, s, Vector2Add(it->home, offset), origin, rot, size, 0, tint);
}

static void Scene(int id, float s)
{
    float t = (float)GetTime();
    for (int i = 0; i < itemCount; i++)
    {
        const Item *it = &items[i];
        if (it->cp == ' ') continue;
        float hue = fmodf(i*28.0f + t*70.0f, 360.0f);
        switch (id)
        {
            case 0:     // Wave: plain DrawTextCodepoint, one call per glyph
            {
                float y = sinf(s*5 + i*0.55f)*34;
                Color c = ColorFromHSV(hue, 0.65f, 1);
                DrawTextCodepoint(font, it->cp, (Vector2){ it->home.x - (it->w - spacing)/2, it->home.y - itemSize/2 + y + 6 }, itemSize, ColorAlpha(BLACK, 0.35f));
                DrawTextCodepoint(font, it->cp, (Vector2){ it->home.x - (it->w - spacing)/2, it->home.y - itemSize/2 + y }, itemSize, c);
            } break;
            case 1:     // Spin: each glyph turns a full circle, a little later than the one before
            {
                float p = fmodf(s*0.55f - i*0.05f + 10, 1.0f);
                float turn = EaseInOut(Clamp(p*1.6f, 0, 1));
                DrawGlyph(it, (Vector2){ 0, 0 }, turn*360, 1, ColorFromHSV(200 + turn*120, 0.5f, 1));
            } break;
            case 2:     // Pop: a pulse of scale runs along the phrase
            {
                float p = fmodf(s*3.2f - i*0.22f + 20, 3.0f);
                float k = (p < 0.7f)? sinf(p/0.7f*PI) : 0;
                DrawGlyph(it, (Vector2){ 0, -k*20 }, sinf(s*2 + i)*3*k, 1 + k*0.9f, ColorLerp(RAYWHITE, GOLD, k));
            } break;
            case 3:     // Drop: staggered eased fall that lands with a bounce, then a quiet shimmer
            {
                float q = Clamp((s - i*0.12f)/0.9f, 0, 1);
                float b = EaseOutBounce(q);
                float shimmer = (q >= 1)? sinf(s*4 + i)*3 : 0;
                DrawGlyph(it, (Vector2){ 0, -(1 - b)*420 + shimmer }, (1 - q)*200, 1, ColorFromHSV(20 + i*18.0f, 0.8f, 1));
            } break;
            case 4:     // Orbit: blend between the line and a circle, glyphs facing along the tangent
            {
                float m = 0.5f - 0.5f*cosf(s*1.7f);
                float a = i*(2*PI/itemCount) + s*0.9f - PI/2;
                Vector2 ring = { SCREEN_WIDTH/2.0f + cosf(a)*170, SCREEN_HEIGHT/2.0f + sinf(a)*150 };
                Vector2 pos = Vector2Lerp(it->home, ring, m);
                DrawGlyph(it, Vector2Subtract(pos, it->home), m*(a*RAD2DEG + 90), 1, ColorFromHSV(hue, 0.6f, 1));
            } break;
            case 5:     // Typewriter: glyphs appear one by one with a scale pop, the newest in colour
            {
                float born = i*0.17f + 0.2f;
                if (s < born) break;
                float k = Clamp((s - born)/0.35f, 0, 1);
                float pop = 1 + (1 - k)*1.2f*sinf(k*PI*0.9f);
                bool newest = (s - born) < 0.25f;
                DrawGlyph(it, (Vector2){ 0, 0 }, (1 - k)*-12, pop, newest? (Color){ 255, 120, 90, 255 } : RAYWHITE);
            } break;
        }
    }
}

static void StartScene(int id)
{
    scene = (id + SCENE_COUNT)%SCENE_COUNT;
    sceneTime = 0;
    Layout(phrases[scene], sizes[scene]);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (!preview)
    {
        if (IsKeyPressed(KEY_SPACE)) paused = !paused;
        if (IsKeyPressed(KEY_RIGHT) || IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) StartScene(scene + 1);
        if (IsKeyPressed(KEY_LEFT)) StartScene(scene - 1);
        if (IsKeyPressed(KEY_R)) sceneTime = 0;
    }
    if (!paused) sceneTime += dt;
    if (sceneTime > SCENE_TIME) StartScene(scene + 1);

    float fade = fminf(fminf(sceneTime/0.3f, (SCENE_TIME - sceneTime)/0.3f), 1.0f);
    float hue = scene*55.0f + 200;

    BeginDrawing();
        ClearBackground(BLACK);
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, ColorFromHSV(hue, 0.6f, 0.22f), ColorFromHSV(hue + 40, 0.7f, 0.07f));
        for (int i = 0; i < 18; i++)
            DrawCircleV((Vector2){ fmodf(i*137.0f + sceneTime*(10 + i), 900) - 50, 40 + (i*53)%370 }, 20 + (i%4)*14, ColorAlpha(ColorFromHSV(hue + i*10, 0.5f, 0.6f), 0.06f));

        Scene(scene, sceneTime);
        DrawRectangle(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, ColorAlpha(BLACK, 1 - fade));

        if (!preview)
        {
            DrawText("Space: pause   Left/Right or click: scene   R: restart scene", 20, 12, 16, LIGHTGRAY);
            DrawText(TextFormat("%d/%d  %s", scene + 1, SCENE_COUNT, names[scene]), 20, 420, 20, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: kinetic typography");
    font = GetFontDefault();
    SetTextureFilter(font.texture, TEXTURE_FILTER_BILINEAR);        // Big default-font glyphs look better smoothed
    StartScene(0);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
