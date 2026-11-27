// Theremin: an AudioStream callback synthesises a tone the mouse plays, drawn as a scope
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define SAMPLE_RATE 44100
#define SCOPE_SIZE 1024

static bool preview = false;            // Gallery card: silent, an autopilot plays
static bool audioStarted = false;       // Browsers start audio only after a click or key
static AudioStream stream = { 0 };

// Synth state, written by the main loop and read by the audio callback
static float targetFrequency = 220.0f;
static float targetVolume = 0.0f;
static float frequency = 220.0f;
static float volume = 0.0f;
static float phase = 0.0f;
static float vibratoPhase = 0.0f;

// The last samples produced, for the scope
static float scope[SCOPE_SIZE] = { 0 };
static int scopeHead = 0;

// One sample: a sine with gentle vibrato, softly saturated so loud notes sound warmer
static float NextSample(void)
{
    frequency += (targetFrequency - frequency)*0.0015f;     // Glide between pitches
    volume += (targetVolume - volume)*0.002f;
    vibratoPhase += 5.5f/SAMPLE_RATE;
    float vibrato = 1.0f + 0.006f*sinf(2.0f*PI*vibratoPhase);
    phase += frequency*vibrato/SAMPLE_RATE;
    if (phase > 1.0f) phase -= 1.0f;
    float s = sinf(2.0f*PI*phase);
    s = tanhf(2.2f*s)/tanhf(2.2f);
    s *= volume;
    scope[scopeHead] = s;
    scopeHead = (scopeHead + 1)%SCOPE_SIZE;
    return s;
}

// Called by raylib's audio thread whenever the stream needs more frames (16-bit mono)
static void AudioInputCallback(void *buffer, unsigned int frames)
{
    short *samples = (short *)buffer;
    for (unsigned int i = 0; i < frames; i++) samples[i] = (short)(NextSample()*30000.0f);
}

static const char *NoteName(float hz)
{
    static const char *names[12] = { "A", "A#", "B", "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#" };
    int n = (int)roundf(12.0f*log2f(hz/440.0f));
    return TextFormat("%s%d", names[((n%12) + 12)%12], 4 + (int)floorf((n + 9)/12.0f));
}

static void UpdateDrawFrame(void)
{
    // The hand: the mouse, or a slow phrase in preview
    Vector2 hand = GetMousePosition();
    if (preview)
    {
        float t = (float)GetTime();
        hand = (Vector2){ SCREEN_WIDTH*(0.5f + 0.35f*sinf(t*0.6f) + 0.1f*sinf(t*2.3f)), SCREEN_HEIGHT*(0.45f + 0.25f*sinf(t*0.9f)) };
    }
    else if (!audioStarted && (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || (GetKeyPressed() != 0)))
    {
        InitAudioDevice();
        stream = LoadAudioStream(SAMPLE_RATE, 16, 1);
        SetAudioStreamCallback(stream, AudioInputCallback);
        PlayAudioStream(stream);
        audioStarted = true;
    }

    // Pitch rises exponentially left to right over three octaves; volume rises upward
    float x = Clamp(hand.x/SCREEN_WIDTH, 0.0f, 1.0f);
    float y = Clamp(hand.y/SCREEN_HEIGHT, 0.0f, 1.0f);
    targetFrequency = 110.0f*powf(2.0f, 3.0f*x);
    targetVolume = 0.8f*(1.0f - y)*(1.0f - y);
    if (!preview && !IsCursorOnScreen()) targetVolume = 0.0f;   // Silent while the hand is away

    // Without a device nothing pulls samples, so produce a frame's worth for the scope
    if (!audioStarted) for (int i = 0; i < SAMPLE_RATE/60; i++) NextSample();

    BeginDrawing();
        ClearBackground((Color){ 14, 12, 24, 255 });

        // Note lanes across the pitch axis
        for (int n = 0; n <= 36; n++)
        {
            float lx = SCREEN_WIDTH*n/36.0f;
            bool natural = (n%12 != 1) && (n%12 != 4) && (n%12 != 6) && (n%12 != 9) && (n%12 != 11);
            DrawLineEx((Vector2){ lx, 0 }, (Vector2){ lx, SCREEN_HEIGHT }, natural? 2.0f : 1.0f, Fade(SKYBLUE, natural? 0.18f : 0.07f));
        }

        // Scope: the most recent samples, oldest on the left
        Vector2 points[SCOPE_SIZE/2];
        for (int i = 0; i < SCOPE_SIZE/2; i++)
        {
            float s = scope[(scopeHead + SCOPE_SIZE/2 + i)%SCOPE_SIZE];
            points[i] = (Vector2){ SCREEN_WIDTH*i/(float)(SCOPE_SIZE/2 - 1), SCREEN_HEIGHT/2.0f - s*160.0f };
        }
        for (int i = 0; i < SCOPE_SIZE/2 - 1; i++) DrawLineEx(points[i], points[i + 1], 3.0f, ColorFromHSV(260.0f + 100.0f*x, 0.7f, 1.0f));

        // The hand and what it plays
        DrawCircleV(hand, 10.0f + 30.0f*targetVolume, Fade(ColorFromHSV(260.0f + 100.0f*x, 0.6f, 1.0f), 0.5f));
        DrawText(TextFormat("%s  %.0f Hz", NoteName(frequency), frequency), 20, SCREEN_HEIGHT - 60, 40, RAYWHITE);

        if (!preview)
        {
            DrawText("Left-right: pitch   Up-down: volume", 20, 20, 20, LIGHTGRAY);
            if (!audioStarted) DrawText("Click to start the sound", 20, 48, 20, GOLD);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");

    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: theremin");
    SetAudioStreamBufferSizeDefault(2048);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    if (audioStarted)
    {
        UnloadAudioStream(stream);
        CloseAudioDevice();
    }
    CloseWindow();
    return 0;
}
