// Echo and filter: a synthesised pluck loop through delay and low-pass stream processors, dry against wet
#include "raylib.h"
#include "raymath.h"
#include "effect.h"
#include <math.h>
#include <stddef.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define KNOBS 5

typedef struct { const char *name; float lo, hi; bool logScale; float t; } Knob;

static bool preview = false, audioStarted = false;
static AudioStream stream;
static Knob knobs[KNOBS] = {
    { "TIME", 0.05f, 0.8f, false, 0.5f }, { "FEEDBACK", 0.0f, 0.9f, false, 0.7f }, { "MIX", 0.0f, 1.0f, false, 0.5f },
    { "CUTOFF", 200.0f, 12000.0f, true, 0.7f }, { "RESO", 0.0f, 1.0f, false, 0.4f } };
static const float presets[3][KNOBS] = {        // Normalised knob positions
    { 0.07f, 0.28f, 0.45f, 0.95f, 0.15f }, { 0.43f, 0.78f, 0.55f, 0.68f, 0.45f }, { 0.74f, 0.92f, 0.65f, 0.40f, 0.8f } };
static int dragKnob = -1;
static float dragStartY, dragStartT;

static float KnobValue(const Knob *k)
{
    return k->logScale? k->lo*powf(k->hi/k->lo, k->t) : k->lo + k->t*(k->hi - k->lo);
}

static void ApplyKnobs(void)
{
    EffectParams p = { KnobValue(&knobs[0]), KnobValue(&knobs[1]), KnobValue(&knobs[2]), KnobValue(&knobs[3]), KnobValue(&knobs[4]) };
    fx = p;
}

// The source: plucked notes with gaps (so the echoes have room) over a soft bass, 100 bpm eighths
static float NextSource(void)
{
    static const int notes[16] = { 69, 0, 72, 0, 76, 0, 0, 74, 72, 0, 69, 0, 64, 0, 0, 67 };
    static float clock = 1.0e9f, age = 10.0f, bassAge = 10.0f, phase = 0.0f, bassPhase = 0.0f, hz = 440.0f, bassHz = 110.0f;
    static int step = -1;
    float stepLen = SAMPLE_RATE*0.15f;
    if (clock >= stepLen)
    {
        clock -= stepLen;
        step = (step + 1)%16;
        if (notes[step]) { hz = 440.0f*powf(2.0f, (notes[step] - 69)/12.0f); age = 0.0f; }
        if (step == 0 || step == 8) { bassHz = (step == 0)? 55.0f : 49.0f; bassAge = 0.0f; }
    }
    clock += 1.0f; age += 1.0f/SAMPLE_RATE; bassAge += 1.0f/SAMPLE_RATE;
    phase += hz/SAMPLE_RATE; if (phase >= 1.0f) phase -= 1.0f;
    bassPhase += bassHz/SAMPLE_RATE; if (bassPhase >= 1.0f) bassPhase -= 1.0f;
    float pluck = (sinf(2.0f*PI*phase) + 0.6f*(2.0f*phase - 1.0f)*expf(-age*12.0f))*expf(-age*5.5f);
    return 0.32f*pluck + 0.28f*sinf(2.0f*PI*bassPhase)*expf(-bassAge*2.2f);
}

static void SourceCallback(void *buffer, unsigned int frames)
{
    short *out = (short *)buffer;
    for (unsigned int i = 0; i < frames; i++) out[i] = (short)(NextSource()*30000.0f);
}

static void DrawKnob(int i, Vector2 c, Color col)
{
    Knob *k = &knobs[i];
    float a = 135.0f + 270.0f*k->t;
    DrawRing(c, 26, 33, 135, 405, 40, (Color){ 40, 37, 64, 255 });
    DrawRing(c, 26, 33, 135, a, 40, col);
    DrawCircleV(c, 23, (Color){ 30, 28, 50, 255 });
    DrawLineEx(c, (Vector2){ c.x + cosf(a*DEG2RAD)*21, c.y + sinf(a*DEG2RAD)*21 }, 4.0f, RAYWHITE);
    DrawText(k->name, (int)c.x - MeasureText(k->name, 16)/2, (int)c.y + 40, 16, LIGHTGRAY);
    const char *v = i == 0? TextFormat("%.0f ms", KnobValue(k)*1000) : i == 3? TextFormat("%.0f Hz", KnobValue(k)) : TextFormat("%.2f", KnobValue(k));
    DrawText(v, (int)c.x - MeasureText(v, 14)/2, (int)c.y + 58, 14, GRAY);
}

static void DrawHistory(float *hist, Rectangle r, Color col, const char *label)
{
    DrawRectangleRec(r, (Color){ 9, 8, 18, 255 });
    float cw = r.width/HIST;
    for (int k = 0; k < HIST; k++)
    {
        float h = hist[(histHead + k)%HIST]*r.height*0.9f;
        DrawRectangle((int)(r.x + k*cw), (int)(r.y + (r.height - h)/2), (int)cw + 1, (int)h + 2, Fade(col, 0.4f + 0.6f*k/HIST));
    }
    DrawText(label, (int)r.x + 8, (int)r.y + 6, 20, col);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), time = (float)GetTime();
    Vector2 m = GetMousePosition();
    if (preview)
    {
        for (int i = 0; i < KNOBS; i++) knobs[i].t = 0.5f + 0.42f*sinf(time*(0.23f + 0.11f*i) + i*1.9f);
    }
    else
    {
        if (!audioStarted && (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || GetKeyPressed() != 0))
        {
            InitAudioDevice();
            stream = LoadAudioStream(SAMPLE_RATE, 16, 1);
            SetAudioStreamCallback(stream, SourceCallback);
            AttachAudioStreamProcessor(stream, EffectProcessor);
            audioStarted = true;
            PlayAudioStream(stream);
        }
        for (int i = 0; i < KNOBS; i++)
        {
            Vector2 c = { 60.0f + i*76.0f, 106 };
            if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && Vector2Distance(m, c) < 40) { dragKnob = i; dragStartY = m.y; dragStartT = knobs[i].t; }
            if (Vector2Distance(m, c) < 40) knobs[i].t = Clamp(knobs[i].t + GetMouseWheelMove()*0.04f, 0.0f, 1.0f);
        }
        if (!IsMouseButtonDown(MOUSE_BUTTON_LEFT)) dragKnob = -1;
        if (dragKnob >= 0) knobs[dragKnob].t = Clamp(dragStartT + (dragStartY - m.y)/160.0f, 0.0f, 1.0f);
        for (int p = 0; p < 3; p++) if (IsKeyPressed(KEY_ONE + p)) for (int i = 0; i < KNOBS; i++) knobs[i].t = presets[p][i];
        if (IsKeyPressed(KEY_SPACE)) bypass = !bypass;
    }
    ApplyKnobs();

    // With no device, run the same source and effect on the main thread for the picture
    if (!audioStarted)
    {
        static float buf[2*2048];
        int n = (int)Clamp(dt*SAMPLE_RATE, 1.0f, 2048.0f);
        for (int i = 0; i < n; i++) buf[2*i] = buf[2*i + 1] = NextSource();
        EffectProcessor(buf, (unsigned int)n);
    }

    BeginDrawing();
        ClearBackground((Color){ 14, 12, 24, 255 });
        for (int i = 0; i < KNOBS; i++) DrawKnob(i, (Vector2){ 60.0f + i*76.0f, 106 }, i < 3? ORANGE : SKYBLUE);

        // Echo train: each repeat is quieter by the feedback, and arrives one delay time later
        Rectangle tr = { 440, 54, 340, 62 };
        DrawRectangleRec(tr, (Color){ 9, 8, 18, 255 });
        for (int n = 0; n < 40; n++)
        {
            float x = tr.x + 8 + n*fx.time/2.0f*(tr.width - 16);
            if (x > tr.x + tr.width - 4) break;
            float level = (n == 0)? 1.0f : fminf(1.0f, fx.mix*1.4f*powf(fx.feedback, n - 1));
            DrawRectangle((int)x, (int)(tr.y + tr.height - 6 - level*(tr.height - 14)), 5, (int)(level*(tr.height - 14)) + 2, n == 0? SKYBLUE : ORANGE);
        }
        // Filter response of the low-pass at the current cutoff and resonance
        Rectangle fr = { 440, 122, 340, 62 };
        DrawRectangleRec(fr, (Color){ 9, 8, 18, 255 });
        float Q = 0.55f + 7.0f*fx.reso*fx.reso, cut = fx.cutoff;
        Vector2 prev = { 0 };
        for (int x = 0; x <= 340; x += 4)
        {
            float f = 40.0f*powf(400.0f, x/340.0f), r = f/cut;
            float mag = 1.0f/sqrtf((1.0f - r*r)*(1.0f - r*r) + r*r/(Q*Q));
            float y = fr.y + fr.height*0.62f - 20.0f*log10f(mag)*1.0f;
            Vector2 pt = { fr.x + x, Clamp(y, fr.y + 3, fr.y + fr.height - 3) };
            if (x > 0) DrawLineEx(prev, pt, 3.0f, SKYBLUE);
            prev = pt;
        }
        if (!preview) { DrawText("echo train", 448, 58, 14, GRAY); DrawText("low-pass response", 448, 126, 14, GRAY); }

        DrawHistory(histDry, (Rectangle){ 20, 198, 760, 108 }, SKYBLUE, "DRY");
        DrawHistory(histWet, (Rectangle){ 20, 318, 760, 108 }, ORANGE, bypass? "WET (bypassed)" : "WET");
        if (!preview)
        {
            DrawText("Drag or wheel a knob   1-3: presets   Space: bypass", 20, 14, 20, LIGHTGRAY);
            if (!audioStarted) DrawText("Click to start the sound", 540, 14, 20, GOLD);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: echo and filter");
    SetAudioStreamBufferSizeDefault(2048);
    for (int i = 0; i < KNOBS; i++) knobs[i].t = presets[1][i];

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    if (audioStarted)
    {
        DetachAudioStreamProcessor(stream, EffectProcessor);
        UnloadAudioStream(stream);
        CloseAudioDevice();
    }
    CloseWindow();
    return 0;
}
