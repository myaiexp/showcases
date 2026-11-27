// Polyphonic synth: the keyboard is a two-octave piano; an ADSR curve and four waveforms shape ten voices
#include "raylib.h"
#include "raymath.h"
#include "synth.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define PIANO_Y 240
#define PIANO_H 190
#define WHITE_W (760.0f/15.0f)
#define ENV_SPAN 3.0f           // Seconds across the envelope editor

static const Rectangle envPanel = { 20, 62, 400, 160 };
static const Rectangle scopePanel = { 440, 98, 340, 124 };
static const int lowerKeys[13] = { KEY_Z, KEY_S, KEY_X, KEY_D, KEY_C, KEY_V, KEY_G, KEY_B, KEY_H, KEY_N, KEY_J, KEY_M, KEY_COMMA };
static const int upperKeys[13] = { KEY_Q, KEY_TWO, KEY_W, KEY_THREE, KEY_E, KEY_R, KEY_FIVE, KEY_T, KEY_SIX, KEY_Y, KEY_SEVEN, KEY_U, KEY_I };
static const char *keyLabels[KEYS] = { "Z", "S", "X", "D", "C", "V", "G", "B", "H", "N", "J", "M", "Q", "2", "W", "3", "E", "R", "5", "T", "6", "Y", "7", "U", "I" };
static const char *waveNames[4] = { "SINE", "TRIANGLE", "SQUARE", "SAW" };
static const char *noteNames[12] = { "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B" };

static bool preview = false, audioStarted = false;
static AudioStream stream;
static int dragHandle = 0;      // 1 attack, 2 decay and sustain, 3 release

static bool IsBlack(int k) { int p = k%12; return p == 1 || p == 3 || p == 6 || p == 8 || p == 10; }

static int WhiteIndex(int k)    // How many white keys lie left of key k
{
    int n = 0;
    for (int i = 0; i < k; i++) if (!IsBlack(i)) n++;
    return n;
}

static Rectangle KeyRect(int k)
{
    float x = WhiteIndex(k)*WHITE_W + 20.0f;
    if (!IsBlack(k)) return (Rectangle){ x, PIANO_Y, WHITE_W - 2, PIANO_H };
    return (Rectangle){ x - WHITE_W*0.3f, PIANO_Y, WHITE_W*0.6f, PIANO_H*0.6f };
}

static void StreamCallback(void *buffer, unsigned int frames) { SynthGenerate((short *)buffer, frames); }

// The envelope's corner points in editor pixels
static void EnvPoints(Vector2 p[5])
{
    float x0 = envPanel.x + 14, w = envPanel.width - 28, yTop = envPanel.y + 18, yBot = envPanel.y + envPanel.height - 26, px = w/ENV_SPAN;
    float a = envA, d = envD, s = envS, r = envR;
    p[0] = (Vector2){ x0, yBot }; p[1] = (Vector2){ x0 + a*px, yTop }; p[2] = (Vector2){ x0 + (a + d)*px, yBot + (yTop - yBot)*s };
    p[3] = (Vector2){ x0 + (a + d + HOLD_TIME)*px, p[2].y }; p[4] = (Vector2){ x0 + (a + d + HOLD_TIME + r)*px, yBot };
}

static void EditEnvelope(Vector2 m)
{
    Vector2 p[5];
    EnvPoints(p);
    float px = (envPanel.width - 28)/ENV_SPAN, yTop = envPanel.y + 18, yBot = envPanel.y + envPanel.height - 26;
    if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
    {
        dragHandle = 0;
        if (Vector2Distance(m, p[1]) < 16) dragHandle = 1;
        else if (Vector2Distance(m, p[2]) < 16) dragHandle = 2;
        else if (Vector2Distance(m, p[4]) < 16) dragHandle = 3;
    }
    if (!IsMouseButtonDown(MOUSE_BUTTON_LEFT)) dragHandle = 0;
    float t = (m.x - (envPanel.x + 14))/px;
    if (dragHandle == 1) envA = Clamp(t, 0.002f, 0.6f);
    if (dragHandle == 2) { envD = Clamp(t - envA, 0.01f, 0.8f); envS = Clamp((yBot - m.y)/(yBot - yTop), 0.0f, 1.0f); }
    if (dragHandle == 3) envR = Clamp(t - envA - envD - HOLD_TIME, 0.02f, 1.2f);
}

// Preview: a chord progression arpeggiated by a fake player, with the envelope and waveform drifting
static void PreviewPlayer(float time)
{
    static const int chords[4][4] = { { 9, 12, 16, 21 }, { 5, 9, 12, 17 }, { 7, 12, 16, 19 }, { 2, 7, 11, 14 } };
    static const int order[8] = { 0, 1, 2, 3, 2, 1, 2, 3 };
    static float until[KEYS], nextTick = 0.0f;
    static int tick = 0;
    while (time >= nextTick)
    {
        const int *ch = chords[(tick/16)%4];
        until[ch[order[tick%8]]] = nextTick + 0.5f;
        if (tick%16 == 0) until[ch[0] - ((ch[0] > 11)? 12 : 0)] = nextTick + 1.9f;
        tick++; nextTick += 0.25f;
    }
    for (int k = 0; k < KEYS; k++) keyDown[k] = time < until[k];
    waveform = ((int)(time/6.0f)*3 + 2)%4;
    envA = 0.02f + 0.25f*(0.5f + 0.5f*sinf(time*0.5f)); envD = 0.35f + 0.25f*sinf(time*0.37f); envS = 0.5f + 0.3f*sinf(time*0.43f); envR = 0.6f + 0.4f*sinf(time*0.31f);
}

static void UpdateDrawFrame(void)
{
    Vector2 m = GetMousePosition();
    float time = (float)GetTime();
    int mouseKey = -1;
    if (preview) PreviewPlayer(time);
    else
    {
        if (!audioStarted && (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || GetKeyPressed() != 0))
        {
            InitAudioDevice();
            stream = LoadAudioStream(SAMPLE_RATE, 16, 1);
            SetAudioStreamCallback(stream, StreamCallback);
            PlayAudioStream(stream);
            audioStarted = true;
        }
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT) && m.y >= PIANO_Y && dragHandle == 0)
        {
            for (int k = 0; k < KEYS && mouseKey < 0; k++) if (IsBlack(k) && CheckCollisionPointRec(m, KeyRect(k))) mouseKey = k;
            for (int k = 0; k < KEYS && mouseKey < 0; k++) if (CheckCollisionPointRec(m, KeyRect(k))) mouseKey = k;
        }
        for (int k = 0; k < KEYS; k++)
        {
            bool down = (k < 13 && IsKeyDown(lowerKeys[k])) || (k >= 12 && IsKeyDown(upperKeys[k - 12])) || k == mouseKey;
            keyDown[k] = down;
        }
        if (m.y < PIANO_Y) EditEnvelope(m);
        if (IsKeyPressed(KEY_RIGHT)) waveform = (waveform + 1)%4;
        if (IsKeyPressed(KEY_LEFT)) waveform = (waveform + 3)%4;
        if (IsKeyPressed(KEY_UP) && octaveShift < 2) octaveShift++;
        if (IsKeyPressed(KEY_DOWN) && octaveShift > -2) octaveShift--;
        for (int i = 0; i < 4; i++) if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(m, (Rectangle){ 440.0f + i*86, 62, 82, 28 })) waveform = i;
    }
    if (!audioStarted)      // No device: run the engine here so the scope and the dots still move
    {
        static short tmp[2048];
        SynthGenerate(tmp, (unsigned int)Clamp(GetFrameTime()*SAMPLE_RATE, 1.0f, 2048.0f));
    }

    BeginDrawing();
        ClearBackground((Color){ 15, 13, 26, 255 });
        if (!preview)
        {
            DrawText("Keys Z-M and Q-I (black: S D G H J, 2 3 5 6 7), or click   Left/Right: wave   Up/Down: octave", 20, 8, 16, LIGHTGRAY);
            if (!audioStarted) DrawText("Click or press a key to start the sound", 20, 30, 20, GOLD);
            else DrawText("Drag the three curve handles", 20, 30, 20, GRAY);
        }
        else DrawText("POLY SYNTH", 20, 10, 30, RAYWHITE);

        // The envelope: its curve, a handle per control, and a dot for every sounding voice
        DrawRectangleRec(envPanel, (Color){ 9, 8, 18, 255 });
        Vector2 p[5];
        EnvPoints(p);
        for (int x = (int)p[0].x; x < (int)p[4].x; x += 3)
        {
            float y = p[4].y;
            for (int i = 0; i < 4; i++) if (x >= p[i].x && x <= p[i + 1].x) y = Lerp(p[i].y, p[i + 1].y, (x - p[i].x)/fmaxf(p[i + 1].x - p[i].x, 0.001f));
            DrawRectangle(x, (int)y, 2, (int)(p[4].y - y), Fade(SKYBLUE, 0.14f));
        }
        DrawSplineLinear(p, 5, 3.0f, SKYBLUE);
        const char *stageNames[4] = { "A", "D", "S", "R" };
        for (int i = 0; i < 4; i++) { Vector2 mid = Vector2Lerp(p[i], p[i + 1], 0.5f); DrawText(stageNames[i], (int)mid.x - 5, (int)p[4].y + 6, 20, GRAY); }
        DrawCircleV(p[1], 8.0f, ORANGE); DrawCircleV(p[2], 8.0f, ORANGE); DrawCircleV(p[4], 8.0f, ORANGE);
        float px = (envPanel.width - 28)/ENV_SPAN;
        for (int i = 0; i < VOICES; i++) if (voices[i].stage != STAGE_IDLE)
        {
            float t = (voices[i].stage < STAGE_RELEASE)? fminf(voices[i].age, envA + envD + HOLD_TIME) : envA + envD + HOLD_TIME + voices[i].relAge;
            DrawCircleV((Vector2){ p[0].x + t*px, p[0].y + (p[1].y - p[0].y)*voices[i].level }, 6.0f, ColorFromHSV(voices[i].key*14.0f, 0.5f, 1.0f));
        }
        if (!preview) DrawText(TextFormat("A %.2fs   D %.2fs   S %.2f   R %.2fs", envA, envD, envS, envR), (int)envPanel.x + 8, (int)envPanel.y + 3, 14, GRAY);

        // Waveform choice and the scope of the mix
        for (int i = 0; i < 4; i++)
        {
            Rectangle b = { 440.0f + i*86, 62, 82, 28 };
            DrawRectangleRounded(b, 0.3f, 4, waveform == i? ORANGE : (Color){ 40, 37, 62, 255 });
            DrawText(waveNames[i], (int)(b.x + (b.width - MeasureText(waveNames[i], 16))/2), (int)b.y + 6, 16, waveform == i? BLACK : RAYWHITE);
        }
        DrawRectangleRec(scopePanel, (Color){ 9, 8, 18, 255 });
        int start = (scopeHead + SCOPE - 800)%SCOPE;
        for (int i = 0; i < 300; i++) if (scopeBuf[(start + i)%SCOPE] < 0.0f && scopeBuf[(start + i + 1)%SCOPE] >= 0.0f) { start = (start + i)%SCOPE; break; }
        Vector2 pts[170];
        for (int i = 0; i < 170; i++) pts[i] = (Vector2){ scopePanel.x + 4 + i*2.0f, scopePanel.y + scopePanel.height/2 - scopeBuf[(start + i*3)%SCOPE]*scopePanel.height*0.45f };
        DrawSplineLinear(pts, 170, 3.0f, (Color){ 140, 255, 190, 255 });
        if (!preview) DrawText(TextFormat("octave %+d", octaveShift), 700, 104, 16, GRAY);

        // The piano: white keys first, then the black keys over them
        for (int pass = 0; pass < 2; pass++) for (int k = 0; k < KEYS; k++) if (IsBlack(k) == (pass == 1))
        {
            Rectangle r = KeyRect(k);
            Color c = pass == 0? (Color){ 236, 234, 245, 255 } : (Color){ 24, 22, 36, 255 };
            if (keyDown[k]) c = ColorFromHSV(k*14.0f, 0.6f, 1.0f);
            DrawRectangleRounded(r, 0.12f, 4, c);
            if (pass == 1) DrawRectangleRoundedLinesEx(r, 0.12f, 4, 2.0f, BLACK);
            if (!preview || pass == 0)
            {
                DrawText(keyLabels[k], (int)(r.x + r.width/2) - MeasureText(keyLabels[k], 18)/2, (int)(r.y + r.height - 28), 18, pass == 0? DARKGRAY : GRAY);
                if (!preview && pass == 0 && k%12 == 0) DrawText(TextFormat("%s%d", noteNames[0], 3 + k/12 + octaveShift), (int)r.x + 4, (int)r.y + r.height - 52, 14, GRAY);
            }
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: polyphonic synth");
    SetAudioStreamBufferSizeDefault(1024);
    SynthInit();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    if (audioStarted) { UnloadAudioStream(stream); CloseAudioDevice(); }
    CloseWindow();
    return 0;
}
