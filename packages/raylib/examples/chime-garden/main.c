// Chime garden: balls fall onto tuned bars; each hit plays a pentatonic note from one sample, pitched
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <stddef.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define RATE 22050
#define BARS 10
#define MAX_BALLS 28
#define MAX_RIPPLES 24
#define MAX_LABELS 12
#define POOL 20
#define TRAIL 7
#define GRAVITY 640.0f
#define BALL_R 9.0f

typedef struct { Vector2 center; float halfLen, angle, amp, phase, vizHz; int semitone; Color color; } Bar;
typedef struct { Vector2 pos, vel; float hue; int lastBar; float cooldown; Vector2 trail[TRAIL]; bool live; } Ball;
typedef struct { Vector2 pos; float age; Color color; } Ripple;
typedef struct { Vector2 pos; float age; const char *text; Color color; } Label;

static bool preview = false, audioStarted = false, rain = true;
static Bar bars[BARS];
static Ball balls[MAX_BALLS];
static Ripple ripples[MAX_RIPPLES];
static Label labels[MAX_LABELS];
static Wave bell;
static Sound source, pool[POOL];
static int poolNext = 0, rainIndex = 4;
static float rainClock = 0.0f;
static const int pentatonic[5] = { 0, 2, 4, 7, 9 };
static const char *noteNames[12] = { "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B" };

// One bar-like bell at middle C: partials at 1, 2.76 and 5.4 times the pitch, the upper ones dying faster
static Wave MakeBell(void)
{
    int frames = RATE*2;
    short *data = (short *)MemAlloc(frames*sizeof(short));
    for (int i = 0; i < frames; i++)
    {
        float t = (float)i/RATE;
        float s = sinf(2*PI*262.0f*t)*expf(-t*2.6f) + 0.35f*sinf(2*PI*262.0f*2.76f*t)*expf(-t*7.0f) + 0.12f*sinf(2*PI*262.0f*5.4f*t)*expf(-t*16.0f);
        float attack = fminf(1.0f, t*800.0f);
        data[i] = (short)(s*attack*0.6f*32767.0f);
    }
    return (Wave){ (unsigned int)frames, RATE, 16, 1, data };
}

static void Ring(int b, float speed, float x)
{
    Bar *bar = &bars[b];
    bar->amp = fminf(1.0f, bar->amp + 0.5f + speed/900.0f);
    if (audioStarted)
    {
        Sound s = pool[poolNext]; poolNext = (poolNext + 1)%POOL;
        StopSound(s);
        SetSoundPitch(s, powf(2.0f, bar->semitone/12.0f));
        SetSoundVolume(s, Clamp(speed/600.0f, 0.2f, 1.0f));
        SetSoundPan(s, Clamp((x - 400.0f)/500.0f, -0.8f, 0.8f));
        PlaySound(s);
    }
    for (int i = 0; i < MAX_RIPPLES; i++) if (ripples[i].age > 1.0f) { ripples[i] = (Ripple){ bar->center, 0.0f, bar->color }; break; }
    for (int i = 0; i < MAX_LABELS; i++) if (labels[i].age > 1.0f)
    {
        labels[i] = (Label){ { x, bar->center.y - 30.0f }, 0.0f, noteNames[(bar->semitone%12 + 12)%12], bar->color };
        break;
    }
}

static void Drop(float x, float y)
{
    for (int i = 0; i < MAX_BALLS; i++) if (!balls[i].live)
    {
        balls[i] = (Ball){ 0 };
        balls[i].pos = (Vector2){ x, y }; balls[i].vel = (Vector2){ GetRandomValue(-20, 20), 0 };
        balls[i].hue = (float)GetRandomValue(0, 359); balls[i].lastBar = -1; balls[i].live = true;
        for (int t = 0; t < TRAIL; t++) balls[i].trail[t] = balls[i].pos;
        return;
    }
}

static void StepBall(Ball *b, float dt)
{
    b->vel.y += GRAVITY*dt;
    b->pos = Vector2Add(b->pos, Vector2Scale(b->vel, dt));
    if (b->pos.x < BALL_R) { b->pos.x = BALL_R; b->vel.x = fabsf(b->vel.x); }
    if (b->pos.x > SCREEN_WIDTH - BALL_R) { b->pos.x = SCREEN_WIDTH - BALL_R; b->vel.x = -fabsf(b->vel.x); }
    for (int i = 0; i < BARS; i++)
    {
        Bar *bar = &bars[i];
        Vector2 dir = { cosf(bar->angle), sinf(bar->angle) };
        float along = Clamp(Vector2DotProduct(Vector2Subtract(b->pos, bar->center), dir), -bar->halfLen, bar->halfLen);
        Vector2 q = Vector2Add(bar->center, Vector2Scale(dir, along));
        Vector2 d = Vector2Subtract(b->pos, q);
        float dist = Vector2Length(d), reach = BALL_R + 6.0f;
        if (dist >= reach) continue;
        Vector2 n = (dist > 0.001f)? Vector2Scale(d, 1.0f/dist) : (Vector2){ -dir.y, dir.x };
        b->pos = Vector2Add(q, Vector2Scale(n, reach));
        float vn = Vector2DotProduct(b->vel, n);
        if (vn < 0.0f)
        {
            b->vel = Vector2Subtract(b->vel, Vector2Scale(n, 1.78f*vn));
            if (-vn > 70.0f && (b->lastBar != i || b->cooldown <= 0.0f)) { Ring(i, -vn, b->pos.x); b->lastBar = i; b->cooldown = 0.25f; b->hue = 190.0f + i*17.0f; }
        }
    }
    b->cooldown -= dt;
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 1.0f/20.0f);
    Vector2 m = GetMousePosition();
    if (!preview)
    {
        if (!audioStarted && (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) || GetKeyPressed() != 0))
        {
            InitAudioDevice();
            source = LoadSoundFromWave(bell);
            for (int i = 0; i < POOL; i++) pool[i] = LoadSoundAlias(source);
            audioStarted = true;
        }
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) Drop(m.x, m.y);
        if (IsKeyPressed(KEY_R)) rain = !rain;
        if (IsKeyPressed(KEY_C)) for (int i = 0; i < MAX_BALLS; i++) balls[i].live = false;
    }

    // Rain: the drop point random-walks along the bars, so it sounds like a melody
    rainClock -= dt;
    if (rain && rainClock <= 0.0f)
    {
        rainClock = preview? 0.45f : 0.7f;
        rainIndex = Clamp(rainIndex + GetRandomValue(-2, 2), 0, BARS - 1);
        Drop(bars[rainIndex].center.x + GetRandomValue(-10, 10), -10.0f);
    }

    for (int sub = 0; sub < 3; sub++) for (int i = 0; i < MAX_BALLS; i++) if (balls[i].live) StepBall(&balls[i], dt/3.0f);
    for (int i = 0; i < MAX_BALLS; i++) if (balls[i].live)
    {
        Ball *b = &balls[i];
        for (int t = TRAIL - 1; t > 0; t--) b->trail[t] = b->trail[t - 1];
        b->trail[0] = b->pos;
        if (b->pos.y > SCREEN_HEIGHT + 30) b->live = false;
    }
    for (int i = 0; i < BARS; i++) { bars[i].amp *= expf(-dt*1.9f); bars[i].phase += dt*bars[i].vizHz; }
    for (int i = 0; i < MAX_RIPPLES; i++) ripples[i].age += dt*1.2f;
    for (int i = 0; i < MAX_LABELS; i++) labels[i].age += dt*1.3f;

    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 14, 22, 44, 255 }, (Color){ 30, 18, 46, 255 });
        for (int i = 0; i < 40; i++)
        {
            float tw = 0.5f + 0.5f*sinf((float)GetTime()*(1.0f + (i%5)*0.4f) + i);
            DrawCircle((i*173)%SCREEN_WIDTH, (i*91)%330, 1.5f + (i%3)*0.5f, Fade(WHITE, 0.15f + 0.35f*tw));
        }
        for (int i = 0; i < MAX_RIPPLES; i++) if (ripples[i].age < 1.0f)
            DrawCircleLinesV(ripples[i].pos, 20.0f + 120.0f*ripples[i].age, Fade(ripples[i].color, 0.6f*(1.0f - ripples[i].age)));

        for (int i = 0; i < BARS; i++)
        {
            Bar *bar = &bars[i];
            Vector2 dir = { cosf(bar->angle), sinf(bar->angle) };
            Vector2 prev = { 0 };
            if (bar->amp > 0.05f) DrawCircleV(bar->center, bar->halfLen*0.9f, Fade(bar->color, 0.12f*bar->amp));
            for (int k = 0; k <= 12; k++)     // The bar flexes in its first mode while it rings
            {
                float u = k/12.0f, along = (2.0f*u - 1.0f)*bar->halfLen;
                float flex = bar->amp*9.0f*sinf(bar->phase)*sinf(PI*u);
                Vector2 pt = { bar->center.x + dir.x*along - dir.y*flex, bar->center.y + dir.y*along + dir.x*flex };
                if (k > 0) DrawLineEx(prev, pt, 11.0f, ColorBrightness(bar->color, 0.5f*bar->amp));
                prev = pt;
            }
            DrawCircleV(Vector2Add(bar->center, Vector2Scale(dir, bar->halfLen)), 5.5f, Fade(bar->color, 0.9f));
            DrawCircleV(Vector2Subtract(bar->center, Vector2Scale(dir, bar->halfLen)), 5.5f, Fade(bar->color, 0.9f));
        }
        for (int i = 0; i < MAX_BALLS; i++) if (balls[i].live)
        {
            Ball *b = &balls[i];
            Color c = ColorFromHSV(b->hue, 0.5f, 1.0f);
            for (int t = TRAIL - 1; t >= 0; t--) DrawCircleV(b->trail[t], BALL_R*(1.0f - t*0.1f), Fade(c, 0.12f));
            DrawCircleV(b->pos, BALL_R, c);
            DrawCircleV((Vector2){ b->pos.x - 3, b->pos.y - 3 }, 3.0f, Fade(WHITE, 0.8f));
        }
        for (int i = 0; i < MAX_LABELS; i++) if (labels[i].age < 1.0f)
            DrawText(labels[i].text, (int)labels[i].pos.x - 10, (int)(labels[i].pos.y - 40.0f*labels[i].age), 28, Fade(labels[i].color, 1.0f - labels[i].age));

        if (!preview)
        {
            DrawText("Click: drop a ball   R: rain on/off   C: clear", 20, 16, 20, LIGHTGRAY);
            if (!audioStarted) DrawText("Click to start the sound", 20, 42, 20, GOLD);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: chime garden");
    SetRandomSeed(11);
    bell = MakeBell();
    for (int i = 0; i < BARS; i++)
    {
        int semi = pentatonic[i%5] + 12*(i/5);
        bars[i].semitone = semi;
        bars[i].halfLen = 56.0f*powf(2.0f, -semi/30.0f) + 6.0f;
        bars[i].center = (Vector2){ 62.0f + i*76.0f, 215.0f + 70.0f*sinf(i*0.9f + 0.4f) + (i%2? -14.0f : 14.0f) };
        bars[i].angle = (i%2? -0.2f : 0.22f) + GetRandomValue(-8, 8)/100.0f;
        bars[i].color = ColorFromHSV(190.0f + i*17.0f, 0.55f, 1.0f);
        bars[i].vizHz = 30.0f + semi*0.9f;
    }
    for (int i = 0; i < MAX_RIPPLES; i++) ripples[i].age = 2.0f;
    for (int i = 0; i < MAX_LABELS; i++) labels[i].age = 2.0f;

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    if (audioStarted)
    {
        for (int i = 0; i < POOL; i++) UnloadSoundAlias(pool[i]);
        UnloadSound(source);
        CloseAudioDevice();
    }
    UnloadWave(bell);
    CloseWindow();
    return 0;
}
