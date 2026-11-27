// Stereo field: drag looping voices around a listener; distance sets volume, side sets pan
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
#define LOOP_FRAMES (RATE*2)            // Two seconds, every voice loops exactly
#define KINDS 5
#define MAX_VOICES 12
#define BLOCKS 60                       // Loudness envelope: 30 blocks a second
#define RANGE 330.0f                    // Distance at which a voice goes silent

typedef struct { const char *name; Color color; Wave wave; Sound source; float env[BLOCKS]; } Kind;
typedef struct { int kind; Vector2 pos; Sound sound; float clock; bool live, hasSound; } Voice;

static bool preview = false, audioStarted = false;
static Kind kinds[KINDS] = {
    { "PAD", { 120, 170, 255, 255 } }, { "BELL", { 255, 215, 90, 255 } }, { "BASS", { 255, 100, 110, 255 } },
    { "WASH", { 130, 230, 170, 255 } }, { "BLIPS", { 230, 140, 255, 255 } } };
static Voice voices[MAX_VOICES];
static Vector2 listener = { 400, 205 };
static int held = -1;                   // Voice index being dragged, -2 for the listener
static Vector2 grabOffset;

// Build one looping voice: the sound is periodic over exactly two seconds
static void Synthesise(int kind)
{
    short *data = (short *)MemAlloc(LOOP_FRAMES*sizeof(short));
    static float tmp[LOOP_FRAMES];
    float freqs[40], phases[40];
    for (int i = 0; i < 40; i++) { freqs[i] = 0.5f*GetRandomValue(600, 5000); phases[i] = GetRandomValue(0, 628)/100.0f; }
    for (int i = 0; i < LOOP_FRAMES; i++)
    {
        float t = (float)i/RATE, s = 0.0f;
        switch (kind)
        {
            case 0: s = (sinf(2*PI*110*t) + 0.6f*sinf(2*PI*165*t) + 0.5f*sinf(2*PI*220*t) + 0.2f*sinf(2*PI*330*t))*(0.7f + 0.3f*sinf(PI*t)); break;
            case 1:
            {
                float u = fmodf(t, 1.0f);
                s = (sinf(2*PI*524*t) + 0.5f*sinf(2*PI*786*t)*expf(-u*3.0f) + 0.3f*sinf(2*PI*1572*t)*expf(-u*6.0f))*expf(-u*4.0f);
            }
            break;
            case 2:
            {
                float u = fmodf(t, 0.5f), saw = 2.0f*fmodf(55.0f*t, 1.0f) - 1.0f;
                s = (0.7f*sinf(2*PI*55*t) + 0.3f*saw*expf(-u*10.0f))*(0.25f + 0.75f*expf(-u*5.0f))*1.2f;
            }
            break;
            case 3:
                for (int k = 0; k < 40; k++) s += sinf(2*PI*freqs[k]*t + phases[k])*0.12f;
                s *= 0.5f + 0.5f*sinf(PI*t - 0.3f)*sinf(PI*t - 0.3f);
            break;
            default:
            {
                static const float notes[8] = { 523.25f, 659.25f, 783.99f, 1046.5f, 783.99f, 659.25f, 587.33f, 880.0f };
                int n = (int)(t/0.25f);
                float u = t - n*0.25f;
                s = (sinf(2*PI*notes[n%8]*u) > 0.0f? 1.0f : -1.0f)*0.5f*expf(-u*9.0f);
            }
            break;
        }
        tmp[i] = s;
    }
    float peak = 0.001f;
    for (int i = 0; i < LOOP_FRAMES; i++) if (fabsf(tmp[i]) > peak) peak = fabsf(tmp[i]);
    for (int i = 0; i < LOOP_FRAMES; i++) data[i] = (short)(tmp[i]/peak*0.8f*32767.0f);
    kinds[kind].wave = (Wave){ LOOP_FRAMES, RATE, 16, 1, data };
    for (int b = 0; b < BLOCKS; b++)
    {
        float sum = 0.0f; int n = LOOP_FRAMES/BLOCKS;
        for (int i = 0; i < n; i++) { float v = data[b*n + i]/32767.0f; sum += v*v; }
        kinds[kind].env[b] = Clamp(sqrtf(sum/n)*2.2f, 0.0f, 1.0f);
    }
}

static void Spawn(int kind, Vector2 pos)
{
    for (int i = 0; i < MAX_VOICES; i++) if (!voices[i].live)
    {
        voices[i] = (Voice){ 0 };
        voices[i].kind = kind; voices[i].pos = pos; voices[i].live = true;
        if (audioStarted) { voices[i].sound = LoadSoundAlias(kinds[kind].source); voices[i].hasSound = true; }
        return;
    }
}

static void Remove(int i)
{
    if (voices[i].hasSound) { StopSound(voices[i].sound); UnloadSoundAlias(voices[i].sound); }
    voices[i].live = false; voices[i].hasSound = false;
}

static void StartAudio(void)
{
    InitAudioDevice();
    for (int k = 0; k < KINDS; k++) kinds[k].source = LoadSoundFromWave(kinds[k].wave);
    audioStarted = true;
    for (int i = 0; i < MAX_VOICES; i++) if (voices[i].live) { voices[i].sound = LoadSoundAlias(kinds[voices[i].kind].source); voices[i].hasSound = true; }
}

// Gain from position: falls with distance, pan from the side the voice is on
static void Gains(const Voice *v, float *volume, float *pan)
{
    Vector2 d = Vector2Subtract(v->pos, listener);
    float r = Clamp(1.0f - Vector2Length(d)/RANGE, 0.0f, 1.0f);
    *volume = r*r;
    *pan = Clamp(d.x/220.0f, -1.0f, 1.0f);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), time = (float)GetTime();
    Vector2 m = GetMousePosition();

    if (preview)
    {
        for (int i = 0; i < MAX_VOICES; i++) if (voices[i].live)
        {
            float a = time*(0.25f + 0.07f*i) + i*1.7f, rad = 90.0f + 28.0f*i;
            voices[i].pos = (Vector2){ listener.x + cosf(a)*rad*1.6f, listener.y + sinf(a)*rad*0.8f };
        }
    }
    else
    {
        if (!audioStarted && (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || GetKeyPressed() != 0)) StartAudio();
        for (int k = 0; k < KINDS; k++)
        {
            if (IsKeyPressed(KEY_ONE + k)) Spawn(k, (Vector2){ (float)GetRandomValue(150, 650), (float)GetRandomValue(80, 340) });
            Rectangle b = { 20.0f + k*100, 400, 92, 36 };
            if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(m, b)) Spawn(k, (Vector2){ b.x + 46, 340 });
        }
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && m.y < 395)
        {
            held = -1;
            if (Vector2Distance(m, listener) < 26) { held = -2; grabOffset = Vector2Subtract(listener, m); }
            else for (int i = MAX_VOICES - 1; i >= 0; i--) if (voices[i].live && Vector2Distance(m, voices[i].pos) < 26) { held = i; grabOffset = Vector2Subtract(voices[i].pos, m); break; }
        }
        if (IsMouseButtonPressed(MOUSE_BUTTON_RIGHT)) for (int i = 0; i < MAX_VOICES; i++) if (voices[i].live && Vector2Distance(m, voices[i].pos) < 26) Remove(i);
        if (!IsMouseButtonDown(MOUSE_BUTTON_LEFT)) held = -1;
        Vector2 target = { Clamp(m.x + grabOffset.x, 20, 780), Clamp(m.y + grabOffset.y, 20, 385) };
        if (held == -2) listener = target; else if (held >= 0) voices[held].pos = target;
    }

    // Per voice: volume and pan from the position, restart the sample when it ends
    float sumL = 0.0f, sumR = 0.0f;
    for (int i = 0; i < MAX_VOICES; i++) if (voices[i].live)
    {
        Voice *v = &voices[i];
        float vol, pan, env = kinds[v->kind].env[(int)(v->clock*30.0f)%BLOCKS];
        Gains(v, &vol, &pan);
        v->clock += dt;
        if (v->clock >= 2.0f) v->clock -= 2.0f;
        if (v->hasSound)
        {
            SetSoundVolume(v->sound, vol);
            SetSoundPan(v->sound, pan);
            if (!IsSoundPlaying(v->sound)) { PlaySound(v->sound); v->clock = 0.0f; }
        }
        sumL += vol*env*fminf(1.0f, 1.0f - pan); sumR += vol*env*fminf(1.0f, 1.0f + pan);
    }

    BeginDrawing();
        ClearBackground((Color){ 14, 16, 26, 255 });
        for (int r = 1; r <= 3; r++) DrawCircleLinesV(listener, RANGE*r/3.0f, Fade(WHITE, 0.08f));
        DrawLineEx((Vector2){ listener.x, 0 }, (Vector2){ listener.x, 395 }, 1.0f, Fade(WHITE, 0.1f));
        DrawText("L", 24, 150, 60, Fade(SKYBLUE, 0.25f));
        DrawText("R", 744, 150, 60, Fade(PINK, 0.25f));

        for (int i = 0; i < MAX_VOICES; i++) if (voices[i].live)
        {
            Voice *v = &voices[i];
            float vol, pan, env = kinds[v->kind].env[(int)(v->clock*30.0f)%BLOCKS];
            Gains(v, &vol, &pan);
            Color c = kinds[v->kind].color;
            DrawLineEx(listener, v->pos, 1.0f + 5.0f*vol, Fade(c, 0.12f + 0.35f*vol));
            DrawCircleV(v->pos, 22.0f + 26.0f*env*vol, Fade(c, 0.18f));
            DrawCircleV(v->pos, 17.0f, c);
            DrawCircleLinesV(v->pos, 17.0f, i == held? WHITE : Fade(BLACK, 0.4f));
            if (!preview)
            {
                DrawText(kinds[v->kind].name, (int)v->pos.x - MeasureText(kinds[v->kind].name, 10)/2, (int)v->pos.y - 5, 10, BLACK);
                DrawText(TextFormat("vol %.2f  pan %+.2f", vol, pan), (int)v->pos.x - 52, (int)v->pos.y + 24, 14, Fade(c, 0.9f));
            }
        }
        // The listener: a head, with the ears facing the left and right speakers
        DrawCircleV(listener, 22, (Color){ 235, 235, 245, 255 });
        DrawCircleV((Vector2){ listener.x - 24, listener.y }, 8, SKYBLUE);
        DrawCircleV((Vector2){ listener.x + 24, listener.y }, 8, PINK);
        DrawTriangle((Vector2){ listener.x - 8, listener.y - 20 }, (Vector2){ listener.x + 8, listener.y - 20 }, (Vector2){ listener.x, listener.y - 34 }, WHITE);

        // Output level per channel
        float lw = Clamp(sumL*130.0f, 0, 300), rw = Clamp(sumR*130.0f, 0, 300);
        DrawRectangle(20, 14, (int)lw, 12, SKYBLUE);
        DrawRectangle(780 - (int)rw, 14, (int)rw, 12, PINK);

        if (!preview)
        {
            DrawText("Drag voices and the listener   Right-click: remove   1-5: add", 20, 34, 20, LIGHTGRAY);
            if (!audioStarted) DrawText("Click to start the sound", 20, 60, 20, GOLD);
            for (int k = 0; k < KINDS; k++)
            {
                Rectangle b = { 20.0f + k*100, 400, 92, 36 };
                DrawRectangleRounded(b, 0.3f, 4, Fade(kinds[k].color, CheckCollisionPointRec(m, b)? 0.9f : 0.6f));
                DrawText(TextFormat("%d %s", k + 1, kinds[k].name), (int)b.x + 10, 410, 18, BLACK);
            }
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: stereo field");
    SetRandomSeed(5);
    for (int k = 0; k < KINDS; k++) Synthesise(k);
    for (int i = 0; i < (preview? 8 : 5); i++) Spawn(i%KINDS, (Vector2){ 150.0f + i*125, i%2? 110.0f : 300.0f });

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < MAX_VOICES; i++) if (voices[i].live) Remove(i);
    for (int k = 0; k < KINDS; k++) { if (audioStarted) UnloadSound(kinds[k].source); UnloadWave(kinds[k].wave); }
    if (audioStarted) CloseAudioDevice();
    CloseWindow();
    return 0;
}
