// Palette cycling: an indexed image seen through a palette texture whose colour ranges rotate over time
#include "raylib.h"
#include <stddef.h>
#include "raymath.h"
#include "scene.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450

static bool preview = false;
static Shader shader = { 0 };
static Texture2D indexTexture, paletteTexture;
static Image indexImage;
static Color *indexPixels;
static Color palette[256];          // What is shown now, easing towards the target mood
static Color target[256];
static float phase[CYCLE_COUNT];    // How far each slice has turned, in colours
static bool running[CYCLE_COUNT] = { true, true, true, true, true, true };
static int mood = 0;
static bool blend = true;
static float speed = 1.0f;
static int cyclesLoc, blendLoc, paletteLoc;

static void SetMood(int m)
{
    mood = m;
    BuildPalette(mood, target);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    Vector2 mouse = GetMousePosition();
    int px = (int)(mouse.x/2.0f), py = (int)(mouse.y/2.0f);
    int hovered = -1;

    if (preview) { if ((int)(GetTime()/7.0f)%MOOD_COUNT != mood) SetMood((int)(GetTime()/7.0f)%MOOD_COUNT); }
    else
    {
        if (IsKeyPressed(KEY_N) || IsKeyPressed(KEY_RIGHT)) SetMood((mood + 1)%MOOD_COUNT);
        if (IsKeyPressed(KEY_LEFT)) SetMood((mood + MOOD_COUNT - 1)%MOOD_COUNT);
        if (IsKeyPressed(KEY_B)) blend = !blend;
        for (int i = 0; i < CYCLE_COUNT; i++) if (IsKeyPressed(KEY_ONE + i)) running[i] = !running[i];
        if (IsKeyPressed(KEY_UP)) speed = fminf(speed*1.5f, 8.0f);
        if (IsKeyPressed(KEY_DOWN)) speed = fmaxf(speed/1.5f, 0.1f);
        if (px >= 0 && py >= 0 && px < SCENE_W && py < SCENE_H)
        {
            hovered = CycleOfIndex(indexPixels[py*SCENE_W + px].r);      // Click a rotating area to stop or start it
            if (hovered >= 0 && IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) running[hovered] = !running[hovered];
        }
    }

    // The palette eases to the chosen hour, so a change of mood is a slow fade
    bool changed = false;
    for (int i = 0; i < 256; i++)
    {
        Color next = ColorLerp(palette[i], target[i], Clamp(dt*2.5f, 0.0f, 1.0f));
        if (next.r == palette[i].r && next.g == palette[i].g && next.b == palette[i].b) next = target[i];     // Close enough: land on it
        if (next.r != palette[i].r || next.g != palette[i].g || next.b != palette[i].b) changed = true;
        palette[i] = next;
    }
    if (changed) UpdateTexture(paletteTexture, palette);

    float cycleData[CYCLE_COUNT*3];
    for (int i = 0; i < CYCLE_COUNT; i++)
    {
        if (running[i]) phase[i] = fmodf(phase[i] + cycles[i].rate*speed*dt, (float)cycles[i].length);
        cycleData[i*3] = (float)cycles[i].start;
        cycleData[i*3 + 1] = (float)cycles[i].length;
        cycleData[i*3 + 2] = phase[i];
    }
    int blendInt = blend;
    SetShaderValueV(shader, cyclesLoc, cycleData, SHADER_UNIFORM_VEC3, CYCLE_COUNT);
    SetShaderValue(shader, blendLoc, &blendInt, SHADER_UNIFORM_INT);

    BeginDrawing();
        ClearBackground(BLACK);
        BeginShaderMode(shader);
            SetShaderValueTexture(shader, paletteLoc, paletteTexture);
            DrawTexturePro(indexTexture, (Rectangle){ 0, 0, SCENE_W, SCENE_H }, (Rectangle){ 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT }, (Vector2){ 0, 0 }, 0.0f, WHITE);
        EndShaderMode();

        if (preview) DrawText(moodNames[mood], 14, 12, 28, Fade(WHITE, 0.85f));
        else
        {
            DrawRectangle(0, 0, 790, 82, (Color){ 0, 0, 0, 130 });
            DrawText("Left/Right or N: dusk, day, night   B: smooth or stepped   Up/Down: speed", 12, 10, 20, LIGHTGRAY);
            DrawText("Click a moving area, or press 1-6, to stop or start that part of the palette", 12, 34, 20, LIGHTGRAY);
            DrawText(TextFormat("%s   x%.1f   %s%s", moodNames[mood], speed, blend? "smooth" : "stepped",
                                hovered >= 0? TextFormat("   under the cursor: %s (%s)", cycles[hovered].name, running[hovered]? "turning" : "stopped") : ""), 12, 58, 20, WHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: palette cycling");

    indexImage = GenIndexImage();
    indexPixels = (Color *)indexImage.data;
    indexTexture = LoadTextureFromImage(indexImage);       // Nearest filtering is the default: indices must never be blended
    SetMood(0);
    for (int i = 0; i < 256; i++) palette[i] = target[i];
    Image paletteImage = GenImageColor(256, 1, BLACK);
    paletteTexture = LoadTextureFromImage(paletteImage);
    UnloadImage(paletteImage);
    UpdateTexture(paletteTexture, palette);

    shader = LoadShader(NULL, "cycle.fs.glsl");
    cyclesLoc = GetShaderLocation(shader, "cycles");
    blendLoc = GetShaderLocation(shader, "blend");
    paletteLoc = GetShaderLocation(shader, "texture1");

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadShader(shader);
    UnloadTexture(indexTexture);
    UnloadTexture(paletteTexture);
    UnloadImage(indexImage);
    CloseWindow();
    return 0;
}
