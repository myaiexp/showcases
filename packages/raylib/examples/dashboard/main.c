// Dashboard: a fake live system monitor of rounded panels, ring gauges, gradient bars and sparklines
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define HISTORY 72
#define CORES 8
#define PROCS 6

static const Color BG = { 14, 17, 26, 255 }, CARD = { 24, 29, 44, 255 }, RIM = { 52, 62, 92, 255 };
static const Color AQUA = { 80, 220, 255, 255 }, ROSE = { 255, 100, 190, 255 };

typedef struct Proc { const char *name; float seed, cpu; } Proc;
static Proc procs[PROCS] = { { "compositor", 1.3f }, { "indexer", 4.1f }, { "browser", 2.2f }, { "backup", 7.7f }, { "shell", 5.5f }, { "sync-agent", 9.1f } };

static float coreLoad[CORES];
static float netIn[HISTORY], netOut[HISTORY], cpuHist[HISTORY];
static float cpu, memory, stress, sampleTimer, clockTime;
static bool paused = false, preview = false;

// A smooth pseudo-random signal in 0..1 from three sines
static float Signal(float t, float seed, float base, float amp)
{
    float v = base + amp*(0.5f*sinf(t*0.7f + seed) + 0.3f*sinf(t*1.9f + seed*2.1f) + 0.2f*sinf(t*4.3f + seed*3.3f));
    return Clamp(v, 0.02f, 0.99f);
}

static Color Heat(float v)
{
    return (v < 0.5f)? ColorLerp((Color){ 80, 230, 140, 255 }, (Color){ 250, 210, 70, 255 }, v*2) : ColorLerp((Color){ 250, 210, 70, 255 }, (Color){ 255, 80, 80, 255 }, (v - 0.5f)*2);
}

static Rectangle Panel(float x, float y, float w, float h, const char *title)
{
    Rectangle r = { x, y, w, h };
    bool hover = !preview && CheckCollisionPointRec(GetMousePosition(), r);
    DrawRectangleRounded(r, 0.07f, 8, hover? (Color){ 30, 36, 56, 255 } : CARD);
    DrawRectangleRoundedLinesEx(r, 0.07f, 8, hover? 2.0f : 1.5f, hover? AQUA : RIM);
    DrawText(title, (int)x + 14, (int)y + 10, preview? 20 : 16, (Color){ 150, 165, 205, 255 });
    return r;
}

static void Gauge(Vector2 c, float radius, float value, const char *unit)
{
    DrawRing(c, radius - 12, radius, 135, 405, 60, (Color){ 38, 44, 66, 255 });
    DrawRing(c, radius - 12, radius, 135, 135 + 270*value, 60, Heat(value));
    DrawRing(c, radius - 18, radius - 15, 135, 405, 60, Fade(WHITE, 0.06f));
    const char *t = TextFormat("%d", (int)(value*100));
    DrawText(t, (int)c.x - MeasureText(t, 40)/2, (int)c.y - 24, 40, RAYWHITE);
    DrawText(unit, (int)c.x - MeasureText(unit, 16)/2, (int)c.y + 18, 16, GRAY);
}

static void Sparkline(Rectangle r, const float *data, int head, float top, Color color)
{
    float step = r.width/(HISTORY - 1);
    static Vector2 line[HISTORY];
    for (int i = 0; i < HISTORY; i++)
    {
        float v = data[(head + i)%HISTORY]/top;
        line[i] = (Vector2){ r.x + i*step, r.y + r.height - Clamp(v, 0, 1)*r.height };
        if (i > 0)    // Area under the line fades to nothing
            DrawRectangleGradientEx((Rectangle){ line[i - 1].x, line[i - 1].y, step + 0.5f, r.y + r.height - line[i - 1].y },
                                    Fade(color, 0.35f), Fade(color, 0.0f), Fade(color, 0.0f), Fade(color, 0.35f));
    }
    DrawSplineLinear(line, HISTORY, preview? 3.0f : 2.0f, color);
    DrawCircleV(line[HISTORY - 1], 4, color);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (!preview)
    {
        if (IsKeyPressed(KEY_SPACE)) paused = !paused;
        if (IsKeyPressed(KEY_S)) stress = 1.0f;
    }
    else if (fmodf((float)GetTime(), 9.0f) < dt) stress = 1.0f;     // The pilot runs a stress test now and then
    if (!paused) clockTime += dt;
    stress = fmaxf(0, stress - dt*0.18f);
    static int head = 0;

    cpu = 0;
    for (int i = 0; i < CORES; i++) { coreLoad[i] = Clamp(Signal(clockTime*1.2f, i*1.7f, 0.35f, 0.5f) + stress*0.45f, 0.02f, 0.99f); cpu += coreLoad[i]/CORES; }
    memory = Signal(clockTime*0.2f, 3.0f, 0.55f, 0.3f) + stress*0.08f;
    sampleTimer += paused? 0 : dt;
    if (sampleTimer > 0.2f)
    {
        sampleTimer = 0;
        netIn[head] = 40 + 160*Signal(clockTime, 0.4f, 0.4f, 0.55f)*(1 + stress) + GetRandomValue(0, 20);
        netOut[head] = 20 + 90*Signal(clockTime, 5.2f, 0.35f, 0.5f) + GetRandomValue(0, 10);
        cpuHist[head] = cpu;
        head = (head + 1)%HISTORY;
    }
    for (int i = 0; i < PROCS; i++) procs[i].cpu = Signal(clockTime*1.1f, procs[i].seed, 0.3f, 0.45f)*(0.4f + cpu);
    for (int i = 0; i < PROCS - 1; i++) for (int j = 0; j < PROCS - 1 - i; j++)
        if (procs[j].cpu < procs[j + 1].cpu) { Proc t = procs[j]; procs[j] = procs[j + 1]; procs[j + 1] = t; }

    BeginDrawing();
        ClearBackground(BG);
        DrawText("node-07", 16, 10, preview? 28 : 26, RAYWHITE);
        DrawCircleV((Vector2){ 128, 24 }, 5, paused? ORANGE : (Color){ 80, 230, 140, 255 });
        DrawText(paused? "paused" : "live", 140, 15, 16, GRAY);
        int up = (int)clockTime + 187394;
        if (!preview)
        {
            DrawText(TextFormat("uptime %dd %02dh %02dm", up/86400, (up/3600)%24, (up/60)%60), 520, 12, 18, GRAY);
            DrawText("Space: pause   S: stress test", 520, 34, 14, (Color){ 90, 100, 130, 255 });
        }
        if (stress > 0.05f) DrawText("STRESS", 700, 12, 22, Fade(ORANGE, Clamp(stress*2, 0, 1)));

        Rectangle r;
        r = Panel(12, 50, 200, 182, "CPU");
        Gauge((Vector2){ r.x + 100, r.y + 110 }, 70, cpu, "% load");
        r = Panel(224, 50, 200, 182, "Memory");
        Gauge((Vector2){ r.x + 100, r.y + 110 }, 70, memory, "% of 32 GB");
        r = Panel(436, 50, 352, 182, "Network");
        Rectangle plot = { r.x + 14, r.y + 40, r.width - 28, r.height - 56 };
        for (int i = 0; i < 4; i++) DrawLine((int)plot.x, (int)(plot.y + i*plot.height/3), (int)(plot.x + plot.width), (int)(plot.y + i*plot.height/3), Fade(WHITE, 0.07f));
        Sparkline(plot, netIn, head, 400, AQUA);
        Sparkline(plot, netOut, head, 400, ROSE);
        DrawText(TextFormat("in %d  out %d MB/s", (int)netIn[(head + HISTORY - 1)%HISTORY], (int)netOut[(head + HISTORY - 1)%HISTORY]), (int)r.x + 140, (int)r.y + 12, 14, GRAY);

        r = Panel(12, 244, 250, 194, "Cores");
        for (int i = 0; i < CORES; i++)
        {
            float x = r.x + 18 + i*28, h = 118*coreLoad[i], base = r.y + r.height - 18;
            DrawRectangleRounded((Rectangle){ x, base - 118, 18, 118 }, 0.5f, 4, (Color){ 36, 42, 62, 255 });
            Color c = Heat(coreLoad[i]);
            DrawRectangleGradientEx((Rectangle){ x, base - h, 18, h }, c, Fade(c, 0.45f), Fade(c, 0.45f), c);
        }
        r = Panel(274, 244, 250, 194, "Disks");
        const char *vols[4] = { "system", "data", "scratch", "backup" };
        float fill[4] = { 0.42f, 0.77f, 0.25f + 0.2f*Signal(clockTime*0.1f, 1, 0.5f, 0.5f), 0.93f };
        for (int i = 0; i < 4; i++)
        {
            float y = r.y + 42 + i*36;
            DrawText(vols[i], (int)r.x + 14, (int)y, preview? 20 : 16, RAYWHITE);
            Rectangle bar = { r.x + 14, y + (preview? 22 : 20), r.width - 28, 10 };
            DrawRectangleRounded(bar, 1.0f, 6, (Color){ 36, 42, 62, 255 });
            DrawRectangleGradientEx((Rectangle){ bar.x, bar.y, bar.width*fill[i], bar.height }, Heat(0), Heat(fill[i]), Heat(fill[i]), Heat(0));
            if (!preview) DrawText(TextFormat("%d%%", (int)(fill[i]*100)), (int)(r.x + r.width - 50), (int)y, 16, GRAY);
        }
        r = Panel(536, 244, 252, 194, "Processes");
        for (int i = 0; i < PROCS; i++)
        {
            float y = r.y + 38 + i*25;
            DrawText(procs[i].name, (int)r.x + 14, (int)y, preview? 18 : 15, (i == 0)? RAYWHITE : LIGHTGRAY);
            float v = Clamp(procs[i].cpu, 0, 1);
            DrawRectangleRounded((Rectangle){ r.x + 120, y + 3, 90*v + 2, 10 }, 1.0f, 4, Heat(v));
            if (!preview) DrawText(TextFormat("%2d%%", (int)(v*100)), (int)r.x + 216, (int)y, 15, GRAY);
        }
        // Tiny CPU history across the header
        Sparkline((Rectangle){ 190, 12, 250, 28 }, cpuHist, head, 1.0f, (Color){ 120, 255, 170, 255 });
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: dashboard");
    for (int i = 0; i < HISTORY; i++) { netIn[i] = 80; netOut[i] = 40; cpuHist[i] = 0.3f; }
    clockTime = 20.0f;
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
