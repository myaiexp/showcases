// Step sequencer: five drums synthesised into Waves, a 16-step grid, tempo and swing
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <stdlib.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define RATE 22050
#define ROWS 5
#define STEPS 16
#define GRID_X 150
#define GRID_Y 72
#define CELL_W 40
#define ROW_H 56
#define THUMB_W 110

typedef struct {
    const char *name;
    Color color;
    Wave wave;
    Sound sound;
    float flash;
    float peaks[THUMB_W];       // Waveform thumbnail, one peak per column
} Voice;

static bool preview = false;
static bool audioStarted = false;
static Voice voices[ROWS] = {
    { "KICK", { 255, 90, 90, 255 } }, { "SNARE", { 255, 190, 70, 255 } }, { "HAT", { 240, 235, 120, 255 } },
    { "CLAP", { 120, 220, 150, 255 } }, { "TOM", { 110, 170, 255, 255 } } };
static bool grid[ROWS][STEPS];
static int step = STEPS - 1;
static float acc = 0.0f;
static float bpm = 112.0f, swing = 0.18f;
static bool running = true;
static int dragSlider = 0;      // 1 tempo, 2 swing
static int paintValue = -1;     // While painting cells: value to write

static unsigned int rngState = 12345;
static float Noise(void)        // Deterministic white noise, -1..1
{
    rngState ^= rngState << 13; rngState ^= rngState >> 17; rngState ^= rngState << 5;
    return (rngState & 0xFFFF)/32768.0f - 1.0f;
}

// Synthesise one drum into a mono 16-bit Wave
static Wave MakeDrum(int kind)
{
    float length[ROWS] = { 0.40f, 0.26f, 0.09f, 0.32f, 0.42f };
    int frames = (int)(length[kind]*RATE);
    short *data = (short *)MemAlloc(frames*sizeof(short));
    float phase = 0.0f, prev = 0.0f, lp = 0.0f;
    for (int i = 0; i < frames; i++)
    {
        float t = (float)i/RATE, s = 0.0f, n = Noise();
        switch (kind)
        {
            case 0:     // Kick: a sine sliding down, with a short click
                phase += (42.0f + 150.0f*expf(-t*22.0f))/RATE;
                s = sinf(2.0f*PI*phase)*expf(-t*7.0f) + 0.3f*n*expf(-t*400.0f);
            break;
            case 1:     // Snare: a body tone under a noise burst
                phase += (180.0f - 40.0f*t)/RATE;
                s = 0.5f*sinf(2.0f*PI*phase)*expf(-t*28.0f) + 0.7f*n*expf(-t*17.0f);
            break;
            case 2:     // Hat: differentiated noise is bright
                s = (n - prev)*0.5f*expf(-t*65.0f);
                prev = n;
            break;
            case 3:     // Clap: three quick noise bursts and a tail, band-limited
            {
                float env = expf(-t*20.0f)*0.6f;
                for (int b = 0; b < 3; b++) if (t >= b*0.011f) env += (t - b*0.011f < 0.008f)? 0.5f : 0.0f;
                lp += (n - lp)*0.45f;
                s = (lp - 0.4f*prev)*env;
                prev = lp;
            }
            break;
            default:    // Tom: a slower pitch drop
                phase += (95.0f + 70.0f*expf(-t*14.0f))/RATE;
                s = sinf(2.0f*PI*phase)*expf(-t*7.5f);
            break;
        }
        data[i] = (short)(Clamp(s, -1.0f, 1.0f)*0.85f*32767.0f);
    }
    return (Wave){ (unsigned int)frames, RATE, 16, 1, data };
}

static void MakeThumb(Voice *v)
{
    short *data = (short *)v->wave.data;
    for (int x = 0; x < THUMB_W; x++)
    {
        int a = (int)((long long)x*v->wave.frameCount/THUMB_W), b = (int)((long long)(x + 1)*v->wave.frameCount/THUMB_W);
        int peak = 0;
        for (int i = a; i < b; i++) if (abs(data[i]) > peak) peak = abs(data[i]);
        v->peaks[x] = peak/32767.0f;
    }
}

static void Randomise(void)
{
    static const int density[ROWS] = { 22, 18, 55, 14, 12 };
    for (int r = 0; r < ROWS; r++) for (int c = 0; c < STEPS; c++) grid[r][c] = GetRandomValue(0, 99) < density[r];
    grid[0][0] = true; grid[1][4] = grid[1][12] = true;
}

static void Preset(void)
{
    for (int r = 0; r < ROWS; r++) for (int c = 0; c < STEPS; c++) grid[r][c] = false;
    for (int c = 0; c < STEPS; c += 4) grid[0][c] = true;
    grid[0][10] = true; grid[1][4] = grid[1][12] = true;
    for (int c = 2; c < STEPS; c += 4) grid[2][c] = true;
    grid[2][7] = grid[2][15] = true; grid[3][12] = true; grid[4][14] = true;
}

static void StartAudio(void)
{
    InitAudioDevice();
    for (int i = 0; i < ROWS; i++) voices[i].sound = LoadSoundFromWave(voices[i].wave);
    audioStarted = true;
}

static void Trigger(int s)
{
    for (int r = 0; r < ROWS; r++) if (grid[r][s])
    {
        voices[r].flash = 1.0f;
        if (audioStarted) { StopSound(voices[r].sound); PlaySound(voices[r].sound); }
    }
}

static bool Slider(int id, float x, float w, float *value, float lo, float hi, Vector2 m)
{
    Rectangle hit = { x - 8, 392, w + 16, 30 };
    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(m, hit)) dragSlider = id;
    if (dragSlider == id && IsMouseButtonDown(MOUSE_BUTTON_LEFT)) *value = lo + Clamp((m.x - x)/w, 0.0f, 1.0f)*(hi - lo);
    return dragSlider == id;
}

static void UpdateDrawFrame(void)
{
    Vector2 m = GetMousePosition();
    float dt = GetFrameTime();

    if (!preview)
    {
        if (!audioStarted && (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || GetKeyPressed() != 0)) StartAudio();
        if (IsKeyPressed(KEY_SPACE)) running = !running;
        if (IsKeyPressed(KEY_C)) for (int r = 0; r < ROWS; r++) for (int c = 0; c < STEPS; c++) grid[r][c] = false;
        if (IsKeyPressed(KEY_R)) Randomise();
        if (IsKeyPressed(KEY_UP)) bpm = Clamp(bpm + 4.0f, 60.0f, 200.0f);
        if (IsKeyPressed(KEY_DOWN)) bpm = Clamp(bpm - 4.0f, 60.0f, 200.0f);

        // Painting cells: the first cell pressed decides whether the drag fills or erases
        int col = (int)floorf((m.x - GRID_X)/CELL_W), row = (int)floorf((m.y - GRID_Y)/ROW_H);
        bool over = col >= 0 && col < STEPS && row >= 0 && row < ROWS && m.y - GRID_Y < ROWS*ROW_H;
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && over)
        {
            paintValue = !grid[row][col];
            if (paintValue && audioStarted) { StopSound(voices[row].sound); PlaySound(voices[row].sound); }
        }
        if (!IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { paintValue = -1; dragSlider = 0; }
        if (paintValue >= 0 && over) grid[row][col] = paintValue;
        Slider(1, GRID_X, 300, &bpm, 60.0f, 200.0f, m);
        Slider(2, 490, 300, &swing, 0.0f, 0.5f, m);
    }
    else
    {
        // Autopilot: every other bar, a cell or two changes
        static int lastStep = -1;
        if (step == 0 && lastStep != 0 && GetRandomValue(0, 1) == 0)
        {
            int r = GetRandomValue(1, ROWS - 1), c = GetRandomValue(0, STEPS - 1);
            grid[r][c] = !grid[r][c];
        }
        lastStep = step;
    }

    // Steps: odd steps are pushed late by swing, even ones shortened to match
    if (running)
    {
        acc += dt;
        float beat = 60.0f/bpm/4.0f;
        float len = beat*(((step + 1)%2 == 0)? 1.0f + swing : 1.0f - swing);
        if (acc >= len) { acc = fmodf(acc, len); step = (step + 1)%STEPS; Trigger(step); }
    }
    for (int i = 0; i < ROWS; i++) voices[i].flash = fmaxf(0.0f, voices[i].flash - dt*4.0f);

    BeginDrawing();
        ClearBackground((Color){ 16, 14, 26, 255 });

        for (int r = 0; r < ROWS; r++)
        {
            Voice *v = &voices[r];
            float y = GRID_Y + r*ROW_H;
            DrawRectangle(0, (int)y + 2, SCREEN_WIDTH, ROW_H - 4, Fade(v->color, 0.04f + 0.22f*v->flash));

            // The wave this row plays, as peaks
            for (int x = 0; x < THUMB_W; x++)
            {
                float h = 2.0f + v->peaks[x]*20.0f;
                DrawRectangle(8 + x, (int)(y + 36 - h/2), 1, (int)h, Fade(v->color, 0.35f + 0.65f*v->flash));
            }
            DrawText(v->name, 10, (int)y + 4, 20, v->color);

            for (int c = 0; c < STEPS; c++)
            {
                Rectangle cell = { GRID_X + c*CELL_W + 3.0f, y + 5.0f, CELL_W - 6.0f, ROW_H - 10.0f };
                bool on = grid[r][c], now = (c == step);
                Color base = (c/4)%2 == 0? (Color){ 44, 40, 66, 255 } : (Color){ 34, 31, 52, 255 };
                DrawRectangleRounded(cell, 0.25f, 4, on? Fade(v->color, now? 1.0f : 0.8f) : base);
                if (on && now) DrawRectangleRoundedLinesEx(cell, 0.25f, 4, 3.0f, WHITE);
            }
        }

        // Playhead
        Rectangle head = { GRID_X + step*CELL_W + 1.0f, GRID_Y - 4.0f, CELL_W - 2.0f, ROWS*ROW_H + 8.0f };
        DrawRectangleLinesEx(head, 2.0f, Fade(WHITE, 0.6f));
        DrawTriangle((Vector2){ head.x + CELL_W/2.0f, GRID_Y - 4 }, (Vector2){ head.x + CELL_W/2.0f - 7, GRID_Y - 14 }, (Vector2){ head.x + CELL_W/2.0f + 7, GRID_Y - 14 }, WHITE);

        // Tempo and swing
        float tx = (bpm - 60.0f)/140.0f, sx = swing/0.5f;
        DrawText(TextFormat("TEMPO %.0f BPM", bpm), GRID_X, 364, 20, RAYWHITE);
        DrawText(TextFormat("SWING %.0f%%", swing*200.0f), 490, 364, 20, RAYWHITE);
        DrawRectangle(GRID_X, 402, 300, 8, (Color){ 50, 46, 78, 255 });
        DrawRectangle(GRID_X, 402, (int)(300*tx), 8, SKYBLUE);
        DrawCircle(GRID_X + (int)(300*tx), 406, 11, RAYWHITE);
        DrawRectangle(490, 402, 300, 8, (Color){ 50, 46, 78, 255 });
        DrawRectangle(490, 402, (int)(300*sx), 8, PINK);
        DrawCircle(490 + (int)(300*sx), 406, 11, RAYWHITE);

        if (!preview)
        {
            DrawText("Click or drag cells   Space: play/pause   C: clear   R: random", 20, 16, 20, LIGHTGRAY);
            if (!audioStarted) DrawText("Click to start the sound", 20, 42, 20, GOLD);
            else DrawText("Up/Down: tempo", SCREEN_WIDTH - 190, 42, 20, GRAY);
            DrawText(running? "playing" : "paused", 20, 426, 20, GRAY);
        }
        else DrawText("STEP SEQUENCER", 20, 16, 30, RAYWHITE);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: step sequencer");
    for (int i = 0; i < ROWS; i++) { voices[i].wave = MakeDrum(i); MakeThumb(&voices[i]); }
    Preset();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < ROWS; i++)
    {
        if (audioStarted) UnloadSound(voices[i].sound);
        UnloadWave(voices[i].wave);
    }
    if (audioStarted) CloseAudioDevice();
    CloseWindow();
    return 0;
}
