// Chiptune player: pulse, triangle and noise channels mixed in an AudioStream callback
#include "raylib.h"
#include "raymath.h"
#include "song.h"
#include "analyser.h"
#include <math.h>
#include <stddef.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define SAMPLE_RATE 44100
#define SCOPE 512
#define ROLL_X 20
#define ROLL_W 544
#define ROW_Y 66
#define ROW_H 60

typedef struct { float freq, phase, age, amp, held; int drum; bool gate; } Chan;

static bool preview = false, audioStarted = false;
static AudioStream stream;
static Chan chan[CHANNELS];
static volatile int songStep = -1;
static volatile bool muted[CHANNELS];
static float stepClock = 1.0e9f, bpm = 132.0f;
static float scopeBuf[CHANNELS][SCOPE];
static volatile int scopeHead = 0;
static unsigned int lfsr = 0x1234567u;
static const Color colors[CHANNELS] = { { 255, 110, 160, 255 }, { 255, 180, 70, 255 }, { 90, 210, 255, 255 }, { 150, 230, 130, 255 } };

static float NoteHz(int n) { return 440.0f*powf(2.0f, (n - 69)/12.0f); }

static void AdvanceStep(void)
{
    songStep = (songStep + 1)%SONG_STEPS;
    for (int c = 0; c < 3; c++)
    {
        int n = songNotes[c][songStep];
        if (n >= 2) { chan[c].freq = NoteHz(n); chan[c].age = 0.0f; chan[c].gate = true; }
        else if (n == NOTE_REST) chan[c].gate = false;
    }
    int d = songNotes[3][songStep];
    if (d >= DRUM_KICK) { chan[3].drum = d; chan[3].age = 0.0f; chan[3].gate = true; }
}

// One sample of one channel; the envelope slews to its target so notes never click
static float ChannelSample(int c)
{
    Chan *ch = &chan[c];
    float dt = 1.0f/SAMPLE_RATE, target = 0.0f, s = 0.0f;
    ch->age += dt;
    if (c == 3)
    {
        static const float rate[3] = { 2200.0f, 9000.0f, 24000.0f }, decay[3] = { 13.0f, 14.0f, 55.0f }, gain[3] = { 0.5f, 0.3f, 0.2f };
        int k = ch->drum - DRUM_KICK;
        float hz = (k == 0)? 120.0f + 2400.0f*expf(-ch->age*40.0f) : rate[k];     // The kick's noise clock slides down
        ch->phase += hz/SAMPLE_RATE;
        if (ch->phase >= 1.0f)
        {
            ch->phase -= 1.0f;
            lfsr ^= lfsr << 13; lfsr ^= lfsr >> 17; lfsr ^= lfsr << 5;
            ch->held = (lfsr & 1)? 1.0f : -1.0f;
        }
        target = gain[k]*expf(-ch->age*decay[k]);
        s = ch->held;
    }
    else
    {
        float f = ch->freq;
        if (c == 0) f *= 1.0f + 0.01f*sinf(2.0f*PI*6.0f*ch->age)*fminf(1.0f, ch->age*3.0f);     // Vibrato fades in
        ch->phase += f/SAMPLE_RATE;
        if (ch->phase >= 1.0f) ch->phase -= 1.0f;
        if (c == 0) { s = (ch->phase < 0.5f)? 1.0f : -1.0f; target = 0.2f*fmaxf(0.45f, 1.0f - ch->age*1.1f); }
        if (c == 1) { s = (ch->phase < 0.25f)? 1.0f : -1.0f; target = 0.1f*expf(-ch->age*7.0f) + 0.015f; }
        if (c == 2) { s = floorf((4.0f*fabsf(ch->phase - 0.5f) - 1.0f)*8.0f)/8.0f; target = 0.38f; }     // 16-level triangle
        if (!ch->gate) target = 0.0f;
    }
    if (muted[c]) target = 0.0f;
    ch->amp += (target - ch->amp)*0.02f;
    return s*ch->amp;
}

// Produce 16-bit mono samples (and, for the silent preview, the stereo floats a mixer would see)
static void Generate(short *out, float *stereo, unsigned int frames)
{
    float stepLen = SAMPLE_RATE*60.0f/bpm/4.0f;
    for (unsigned int i = 0; i < frames; i++)
    {
        if (stepClock >= stepLen) { stepClock -= stepLen; AdvanceStep(); }
        stepClock += 1.0f;
        float mix = 0.0f;
        for (int c = 0; c < CHANNELS; c++)
        {
            float s = ChannelSample(c);
            scopeBuf[c][scopeHead] = s;
            mix += s;
        }
        scopeHead = (scopeHead + 1)%SCOPE;
        if (out) out[i] = (short)(Clamp(mix, -1.0f, 1.0f)*30000.0f);
        if (stereo) stereo[2*i] = stereo[2*i + 1] = mix;
    }
}

static void StreamCallback(void *buffer, unsigned int frames) { Generate((short *)buffer, NULL, frames); }

static void DrawRoll(int c, float y)
{
    float stepW = (float)ROLL_W/SONG_STEPS;
    int lo = 127, hi = 0;
    for (int i = 0; i < SONG_STEPS; i++) { int n = songNotes[c][i]; if (n >= 20 && n < 100) { if (n < lo) lo = n; if (n > hi) hi = n; } }
    for (int i = 0; i < SONG_STEPS; i++)
    {
        int n = songNotes[c][i];
        if (n == NOTE_REST || n == NOTE_HOLD) continue;
        float w = stepW;
        for (int j = i + 1; j < SONG_STEPS && songNotes[c][j] == NOTE_HOLD && c < 3; j++) w += stepW;
        float ny;
        if (c == 3) ny = y + ROW_H - 14 - (n == DRUM_KICK? 0 : n == DRUM_SNARE? 16 : 32);
        else ny = y + ROW_H - 12 - (hi > lo? (float)(n - lo)/(hi - lo)*(ROW_H - 22) : 0.0f);
        bool now = (i == songStep);
        DrawRectangle((int)(ROLL_X + i*stepW), (int)ny, (int)w - 1, c == 3? 8 : 6, now? WHITE : colors[c]);
    }
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (!preview)
    {
        if (!audioStarted && (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || GetKeyPressed() != 0))
        {
            InitAudioDevice();
            stream = LoadAudioStream(SAMPLE_RATE, 16, 1);
            SetAudioStreamCallback(stream, StreamCallback);
            AttachAudioMixedProcessor(AnalyseFrames);
            audioStarted = true;
            PlayAudioStream(stream);
        }
        for (int c = 0; c < CHANNELS; c++)
        {
            if (IsKeyPressed(KEY_ONE + c)) muted[c] = !muted[c];
            Vector2 m = GetMousePosition();
            if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(m, (Rectangle){ 0, ROW_Y + c*ROW_H, SCREEN_WIDTH, ROW_H - 4 })) muted[c] = !muted[c];
        }
        if (IsKeyPressed(KEY_UP)) bpm = Clamp(bpm + 6.0f, 60.0f, 220.0f);
        if (IsKeyPressed(KEY_DOWN)) bpm = Clamp(bpm - 6.0f, 60.0f, 220.0f);
    }
    // Without a device nothing pulls samples: synthesise this frame's worth for the picture
    if (!audioStarted)
    {
        static short tmp[4096];
        static float mixed[8192];
        unsigned int n = (unsigned int)Clamp(dt*SAMPLE_RATE, 1.0f, 4096.0f);
        Generate(tmp, mixed, n);
        AnalyseFrames(mixed, n);
    }

    BeginDrawing();
        ClearBackground((Color){ 12, 11, 22, 255 });
        if (preview) DrawText("CHIPTUNE", 20, 8, 30, RAYWHITE);
        else
        {
            DrawText("Click a row or press 1-4: mute channel   Up/Down: tempo", 20, 8, 20, LIGHTGRAY);
            if (!audioStarted) DrawText("Click to start the sound", 20, 30, 20, GOLD);
        }
        DrawText(TextFormat("%.0f BPM", bpm), 640, 8, 20, GRAY);
        for (int b = 0; b < 4; b++)
            DrawText(chordNames[b], ROLL_X + b*(ROLL_W/4) + 6, 40, 20, (songStep/16 == b)? WHITE : GRAY);

        int cur = songStep < 0? 0 : songStep;
        for (int c = 0; c < CHANNELS; c++)
        {
            float y = (float)(ROW_Y + c*ROW_H);
            DrawRectangle(ROLL_X, (int)y, ROLL_W, ROW_H - 4, (Color){ 22, 20, 38, 255 });
            for (int b = 1; b < 4; b++) DrawRectangle(ROLL_X + b*(ROLL_W/4), (int)y, 2, ROW_H - 4, (Color){ 50, 46, 78, 255 });
            DrawRoll(c, y);
            DrawRectangle((int)(ROLL_X + cur*(float)ROLL_W/SONG_STEPS), (int)y, 4, ROW_H - 4, Fade(WHITE, 0.35f));
            if (!preview) DrawText(channelNames[c], ROLL_X + 4, (int)y + 2, 14, Fade(colors[c], muted[c]? 0.4f : 1.0f));
            if (muted[c]) DrawRectangle(ROLL_X, (int)y, ROLL_W, ROW_H - 4, Fade(BLACK, 0.55f));

            // Scope: the channel's last samples, as it was generated
            Rectangle sr = { 580, y, 200, ROW_H - 4 };
            DrawRectangleRec(sr, (Color){ 8, 8, 16, 255 });
            Vector2 prev = { 0 };
            for (int x = 0; x < 100; x++)
            {
                float s = scopeBuf[c][(scopeHead + SCOPE - 400 + x*4)%SCOPE];
                Vector2 pt = { sr.x + x*2.0f, sr.y + sr.height/2 - s*sr.height*(c == 2? 1.1f : 1.9f) };
                if (x > 0) DrawLineEx(prev, pt, 2.0f, colors[c]);
                prev = pt;
            }
        }

        // Spectrum of the whole mix
        float bw = (SCREEN_WIDTH - 40.0f)/BANDS;
        for (int b = 0; b < BANDS; b++)
        {
            float h = spectrum[b]*100.0f;
            DrawRectangle((int)(20 + b*bw), (int)(440 - h), (int)bw - 3, (int)h + 1, ColorFromHSV(200.0f + b*5.0f, 0.65f, 1.0f));
        }
        if (!preview) DrawText("Spectrum of the mix", 20, 312, 16, GRAY);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: chiptune player");
    SetAudioStreamBufferSizeDefault(2048);
    BuildSong();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    if (audioStarted)
    {
        DetachAudioMixedProcessor(AnalyseFrames);
        UnloadAudioStream(stream);
        CloseAudioDevice();
    }
    CloseWindow();
    return 0;
}
