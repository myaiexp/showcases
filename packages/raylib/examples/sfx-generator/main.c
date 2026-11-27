// Retro SFX generator: sliders shape a sound effect, rendered into a Wave and played as a Sound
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
#define MAX_FRAMES (RATE*2)
#define NPARAM 10
#define PLOT_W 360

enum { P_FREQ, P_SLIDE, P_ARP, P_VIBD, P_VIBR, P_ATT, P_SUS, P_DEC, P_DUTY, P_NOISE };
typedef struct { const char *name; float lo, hi; } ParamDef;
static const ParamDef defs[NPARAM] = {
    { "Pitch Hz", 80, 2400 }, { "Slide oct", -3, 3 }, { "Jump semi", -12, 12 }, { "Vibrato", 0, 1 }, { "Vib rate", 2, 30 },
    { "Attack s", 0, 0.3f }, { "Sustain s", 0, 0.6f }, { "Decay s", 0.02f, 0.9f }, { "Duty", 0.1f, 0.9f }, { "Noise", 0, 1 } };
static const char *shapeNames[4] = { "Square", "Saw", "Sine", "Noise" };
static const char *presetNames[6] = { "Pickup", "Jump", "Laser", "Hit", "Blip", "Random" };
// freq, slide, jump, vibrato, rate, attack, sustain, decay, duty, noise, shape
static const float presets[5][NPARAM + 1] = {
    { 720, 0.3f, 7, 0, 8, 0, 0.05f, 0.25f, 0.5f, 0, 0 }, { 280, 1.3f, 0, 0, 8, 0, 0.1f, 0.28f, 0.4f, 0, 0 },
    { 1800, -2.6f, 0, 0, 8, 0, 0.04f, 0.3f, 0.5f, 0, 1 }, { 260, -1.2f, 0, 0, 8, 0, 0.02f, 0.22f, 0.5f, 1, 3 },
    { 540, 0, 0, 0, 8, 0, 0.04f, 0.07f, 0.3f, 0, 0 } };

static bool preview = false, audioStarted = false, dirty = true;
static float p[NPARAM];
static int shape = 0, presetIndex = 0, dragging = -1;
static short *samples;
static Wave wave;
static Sound sound;
static float playClock = -1.0f;         // Seconds into the sound, negative when idle
static float totalTime = 0.5f;

static void LoadPreset(int i)
{
    for (int k = 0; k < NPARAM; k++) p[k] = presets[i][k];
    shape = (int)presets[i][NPARAM];
    presetIndex = i; dirty = true;
}

static void Randomise(void)
{
    for (int k = 0; k < NPARAM; k++) p[k] = defs[k].lo + GetRandomValue(0, 1000)/1000.0f*(defs[k].hi - defs[k].lo);
    p[P_FREQ] = 120.0f*powf(2.0f, GetRandomValue(0, 1000)/1000.0f*4.0f);
    p[P_SUS] *= 0.4f; p[P_VIBD] *= 0.5f; p[P_ARP] = GetRandomValue(0, 2) == 0? p[P_ARP] : 0.0f;
    shape = GetRandomValue(0, 3); presetIndex = 5; dirty = true;
}

static float Envelope(float t)
{
    float a = p[P_ATT], s = p[P_SUS], d = p[P_DEC];
    if (t < a) return t/a;
    if (t < a + s) return 1.0f;
    float k = 1.0f - (t - a - s)/d;
    return k > 0.0f? k*k : 0.0f;
}

static float PitchAt(float t)
{
    float k = t/totalTime, f = p[P_FREQ]*powf(2.0f, p[P_SLIDE]*k);
    if (k > 0.5f) f *= powf(2.0f, p[P_ARP]/12.0f);
    return f*(1.0f + 0.15f*p[P_VIBD]*sinf(2.0f*PI*p[P_VIBR]*t));
}

// Render the current settings into the Wave, one sample at a time
static void Render(void)
{
    totalTime = p[P_ATT] + p[P_SUS] + p[P_DEC];
    int frames = (int)(totalTime*RATE);
    float phase = 0.0f, held = 0.0f;
    unsigned int rng = 7;
    for (int i = 0; i < frames; i++)
    {
        float t = (float)i/RATE, osc;
        float prevPhase = phase;
        phase = fmodf(phase + PitchAt(t)/RATE, 1.0f);
        switch (shape)
        {
            case 0: osc = phase < p[P_DUTY]? 1.0f : -1.0f; break;
            case 1: osc = 2.0f*phase - 1.0f; break;
            case 2: osc = sinf(2.0f*PI*phase); break;
            default: if (phase < prevPhase) { rng = rng*1664525u + 1013904223u; held = (rng >> 16)/32768.0f - 1.0f; } osc = held; break;
        }
        rng = rng*1664525u + 1013904223u;
        float white = (rng >> 16)/32768.0f - 1.0f;
        samples[i] = (short)(Clamp(osc*(1.0f - p[P_NOISE]) + white*p[P_NOISE], -1.0f, 1.0f)*Envelope(t)*0.5f*32767.0f);
    }
    wave.frameCount = (unsigned int)frames;
}

static void Play(void)
{
    if (dirty) { Render(); dirty = false; if (audioStarted) { UnloadSound(sound); sound = LoadSoundFromWave(wave); } }
    if (audioStarted) { StopSound(sound); PlaySound(sound); }
    playClock = 0.0f;
}

static bool Button(Rectangle r, const char *label, bool active, Vector2 m, int size)
{
    bool hot = CheckCollisionPointRec(m, r) && !preview;
    DrawRectangleRounded(r, 0.3f, 4, active? (Color){ 255, 150, 60, 255 } : hot? (Color){ 70, 66, 100, 255 } : (Color){ 40, 37, 62, 255 });
    DrawText(label, (int)(r.x + (r.width - MeasureText(label, size))/2), (int)(r.y + (r.height - size)/2), size, active? BLACK : RAYWHITE);
    return hot && IsMouseButtonPressed(MOUSE_BUTTON_LEFT);
}

static void DrawPlot(Rectangle r, float time)
{
    DrawRectangleRec(r, (Color){ 10, 9, 18, 255 });
    DrawLine((int)r.x, (int)(r.y + r.height/2), (int)(r.x + r.width), (int)(r.y + r.height/2), Fade(WHITE, 0.15f));
    int frames = (int)wave.frameCount;
    for (int x = 0; x < (int)r.width; x++)
    {
        int a = (int)((long long)x*frames/(int)r.width), b = (int)((long long)(x + 1)*frames/(int)r.width) + 1;
        short lo = 0, hi = 0;
        for (int i = a; i < b && i < frames; i++) { if (samples[i] < lo) lo = samples[i]; if (samples[i] > hi) hi = samples[i]; }
        float cy = r.y + r.height/2, h = r.height/2*0.95f/16384.0f;
        bool past = time >= 0.0f && (float)x/r.width < time/totalTime;
        DrawRectangle((int)r.x + x, (int)(cy - hi*h), 1, (int)((hi - lo)*h) + 2, past? (Color){ 255, 190, 80, 255 } : (Color){ 110, 200, 255, 255 });
    }
    if (time >= 0.0f) DrawRectangle((int)(r.x + r.width*time/totalTime), (int)r.y, 2, (int)r.height, WHITE);
    DrawRectangleLinesEx(r, 2.0f, (Color){ 70, 66, 100, 255 });
}

// Pitch against time: the frequency the oscillator follows
static void DrawPitch(Rectangle r)
{
    DrawRectangleRec(r, (Color){ 10, 9, 18, 255 });
    Vector2 prev = { 0 };
    for (int x = 0; x < (int)r.width; x += 2)
    {
        float f = PitchAt(totalTime*x/r.width);
        float y = r.y + r.height - Clamp(log2f(f/60.0f)/log2f(8000.0f/60.0f), 0.0f, 1.0f)*r.height;
        Vector2 pt = { r.x + x, y };
        if (x > 0) DrawLineEx(prev, pt, 3.0f, (Color){ 255, 120, 170, 255 });
        prev = pt;
    }
    DrawRectangleLinesEx(r, 2.0f, (Color){ 70, 66, 100, 255 });
}

// A 16 ms window of the samples, at the cursor while playing: the wave's shape up close
static void DrawZoom(Rectangle r, float time)
{
    DrawRectangleRec(r, (Color){ 10, 9, 18, 255 });
    int start = time >= 0.0f? (int)(time*RATE) : 0, frames = (int)wave.frameCount;
    Vector2 prev = { 0 };
    for (int x = 0; x < (int)r.width; x++)
    {
        int i = start + x*(r.width > 400? 2 : 1);
        float s = i < frames? samples[i]/32768.0f : 0.0f;
        Vector2 pt = { r.x + x, r.y + r.height/2 - s*r.height*0.9f };
        if (x > 0) DrawLineEx(prev, pt, 2.0f, (Color){ 140, 255, 190, 255 });
        prev = pt;
    }
    DrawRectangleLinesEx(r, 2.0f, (Color){ 70, 66, 100, 255 });
}

static void UpdateDrawFrame(void)
{
    Vector2 m = GetMousePosition();
    float dt = GetFrameTime();
    static float autoClock = 1.5f;
    if (preview)
    {
        autoClock += dt;
        if (autoClock > 1.6f) { autoClock = 0.0f; if (presetIndex < 4) LoadPreset(presetIndex + 1); else LoadPreset(0); Play(); }
        else if (playClock < 0.0f && autoClock > 0.3f && dirty) Play();
    }
    else if (!audioStarted && (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || GetKeyPressed() != 0)) { InitAudioDevice(); sound = LoadSoundFromWave(wave); audioStarted = true; }
    if (dirty && playClock < 0.0f && !preview) Render();
    if (dirty && preview) { Render(); dirty = false; }
    if (playClock >= 0.0f) { playClock += dt; if (playClock > totalTime + 0.1f) playClock = -1.0f; }

    BeginDrawing();
        ClearBackground((Color){ 18, 16, 30, 255 });
        if (preview)
        {
            DrawText(presetNames[presetIndex], 20, 14, 40, ORANGE);
            DrawText(shapeNames[shape], SCREEN_WIDTH - 20 - MeasureText(shapeNames[shape], 30), 20, 30, SKYBLUE);
            DrawPlot((Rectangle){ 20, 70, 760, 140 }, playClock);
            DrawZoom((Rectangle){ 20, 222, 760, 98 }, playClock);
            DrawPitch((Rectangle){ 20, 332, 760, 94 });
        }
        else
        {
            DrawText("Click a preset, drag a slider   Space: play   R: random", 20, 12, 20, LIGHTGRAY);
            if (!audioStarted) DrawText("Click to start the sound", 20, 36, 20, GOLD);
            for (int i = 0; i < 6; i++) if (Button((Rectangle){ 20.0f + i*62, 66, 58, 30 }, presetNames[i], i == presetIndex, m, 16))
            { if (i < 5) LoadPreset(i); else Randomise(); Play(); }
            for (int i = 0; i < 4; i++) if (Button((Rectangle){ 20.0f + i*93, 104, 89, 28 }, shapeNames[i], i == shape, m, 18)) { shape = i; presetIndex = 5; dirty = true; Play(); }

            for (int k = 0; k < NPARAM; k++)
            {
                float y = 148.0f + k*29, x0 = 130.0f, w = 210.0f, t = (p[k] - defs[k].lo)/(defs[k].hi - defs[k].lo);
                if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(m, (Rectangle){ x0 - 8, y - 4, w + 16, 24 })) dragging = k;
                if (dragging == k && IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { p[k] = defs[k].lo + Clamp((m.x - x0)/w, 0.0f, 1.0f)*(defs[k].hi - defs[k].lo); dirty = true; presetIndex = 5; }
                DrawText(defs[k].name, 20, (int)y, 18, LIGHTGRAY);
                DrawRectangle((int)x0, (int)y + 8, (int)w, 4, (Color){ 55, 50, 85, 255 });
                DrawRectangle((int)x0, (int)y + 8, (int)(w*t), 4, ORANGE);
                DrawCircle((int)(x0 + w*t), (int)y + 10, 8, dragging == k? WHITE : RAYWHITE);
                DrawText(TextFormat("%.2f", p[k]), 356, (int)y + 3, 16, GRAY);
            }
            if (dragging >= 0 && IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) { dragging = -1; Play(); }
            if (IsKeyPressed(KEY_SPACE)) Play();
            if (IsKeyPressed(KEY_R)) { Randomise(); Play(); }

            DrawText("Waveform", 420, 64, 20, LIGHTGRAY);
            DrawText(TextFormat("%.2f s, %d samples", totalTime, (int)wave.frameCount), 530, 68, 16, GRAY);
            DrawPlot((Rectangle){ 420, 90, PLOT_W, 108 }, playClock);
            DrawText("Up close: 16 ms at the cursor", 420, 206, 18, LIGHTGRAY);
            DrawZoom((Rectangle){ 420, 228, PLOT_W, 70 }, playClock);
            DrawText("Pitch over time", 420, 306, 18, LIGHTGRAY);
            DrawPitch((Rectangle){ 420, 328, PLOT_W, 96 });
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: retro sfx generator");
    samples = (short *)MemAlloc(MAX_FRAMES*sizeof(short));
    wave = (Wave){ 0, RATE, 16, 1, samples };
    LoadPreset(0); Render(); dirty = false;
    if (preview) LoadPreset(0);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    if (audioStarted) { UnloadSound(sound); CloseAudioDevice(); }
    MemFree(samples);
    CloseWindow();
    return 0;
}
