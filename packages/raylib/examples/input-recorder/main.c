// Input recorder: draw with the mouse while raylib records the input, then replay it with a ghost cursor
#include "raylib.h"
#include "raymath.h"
#include "tape.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450

typedef enum { IDLE, RECORDING, PLAYING } Mode;

static bool preview = false;            // Gallery card: the demo tape loops
static Mode mode = IDLE;
static RenderTexture2D canvas;
static AutomationEventList tape = { 0 };
static float tapeFps = 60.0f;           // Frame rate the tape was made at, so replay lasts as long
static double recordStart = 0.0;
static float playClock = 0.0f;              // Replay time in tape frames
static unsigned int next = 0;           // Next event to play
static unsigned int lastFrame = 0;
static float finishedFor = 0.0f;
static Vector2 ghost = { 0 }, lastPen = { 0 };
static bool penDown = false;
static int colorIndex = 0;
static const Color palette[5] = { { 255, 99, 99, 255 }, { 255, 190, 80, 255 }, { 120, 230, 140, 255 }, { 90, 200, 255, 255 }, { 200, 150, 255, 255 } };

static void LoadDemoTape(void)
{
    UnloadAutomationEventList(tape);
    tape = LoadAutomationEventList(NULL);             // An empty list with room for thousands of events
    TapeFillDemo(&tape);
    tapeFps = 60.0f;
}

static void StartPlayback(void)
{
    BeginTextureMode(canvas); ClearBackground((Color){ 24, 26, 40, 255 }); EndTextureMode();
    mode = PLAYING; playClock = 0.0f; next = 0; finishedFor = 0.0f; penDown = false; colorIndex = 0;
    lastFrame = tape.count? tape.events[tape.count - 1].frame : 0;
    ghost = (Vector2){ SCREEN_WIDTH/2.0f, SCREEN_HEIGHT/2.0f };
}

static void StartRecording(void)
{
    UnloadAutomationEventList(tape);
    tape = LoadAutomationEventList(NULL);
    SetAutomationEventList(&tape);                    // Events recorded from now on land in this list
    SetAutomationEventBaseFrame(0);
    StartAutomationEventRecording();
    recordStart = GetTime();
    mode = RECORDING;
}

static void StopRecording(void)
{
    StopAutomationEventRecording();
    double seconds = fmax(GetTime() - recordStart, 0.1);
    lastFrame = tape.count? tape.events[tape.count - 1].frame : 0;
    tapeFps = (float)Clamp((float)(lastFrame/seconds), 10.0f, 120.0f);
    mode = IDLE;
}

// Pen on the canvas: a line from the last point so fast strokes stay joined
static void Pen(Vector2 pos, bool down)
{
    if (down)
    {
        BeginTextureMode(canvas);
            if (penDown) DrawLineEx(lastPen, pos, 10.0f, palette[colorIndex]);
            DrawCircleV(pos, 5.0f, palette[colorIndex]);
        EndTextureMode();
        lastPen = pos;
    }
    penDown = down;
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.1f);
    Vector2 mouse = GetMousePosition();

    if (!preview)
    {
        if (mode != PLAYING)
        {
            if (IsKeyPressed(KEY_R)) { if (mode == RECORDING) StopRecording(); else StartRecording(); }
            for (int i = 0; i < 5; i++) if (IsKeyPressed(KEY_ONE + i)) colorIndex = i;
            if (IsKeyPressed(KEY_C)) { BeginTextureMode(canvas); ClearBackground((Color){ 24, 26, 40, 255 }); EndTextureMode(); }
            if (IsKeyPressed(KEY_L) && mode == IDLE) LoadDemoTape();
        }
        if (IsKeyPressed(KEY_P) && mode != RECORDING && tape.count) { if (mode == PLAYING) mode = IDLE; else StartPlayback(); }
        if (mode != PLAYING) Pen(mouse, IsMouseButtonDown(MOUSE_BUTTON_LEFT));
    }

    if (mode == PLAYING)
    {
        playClock += dt*tapeFps;
        while (next < tape.count && (float)tape.events[next].frame <= playClock)
        {
            AutomationEvent e = tape.events[next++];
            // Mouse events go to raylib itself; the ghost and the pen read them from the event as well,
            // because a real mouse moving over the page would overwrite what raylib holds
            if (e.type == EV_MOUSE_POS || e.type == EV_MOUSE_DOWN || e.type == EV_MOUSE_UP) PlayAutomationEvent(e);
            if (e.type == EV_MOUSE_POS) ghost = (Vector2){ (float)e.params[0], (float)e.params[1] };
            if (e.type == EV_MOUSE_DOWN) { penDown = true; lastPen = ghost; }
            if (e.type == EV_MOUSE_UP) penDown = false;
            if (e.type == EV_KEY_DOWN && e.params[0] >= KEY_ONE && e.params[0] <= KEY_FIVE) colorIndex = e.params[0] - KEY_ONE;
        }
        if (penDown) { BeginTextureMode(canvas); DrawLineEx(lastPen, ghost, 10.0f, palette[colorIndex]); DrawCircleV(ghost, 5.0f, palette[colorIndex]); EndTextureMode(); lastPen = ghost; }
        if (next >= tape.count)
        {
            finishedFor += dt;
            if (finishedFor > (preview? 1.5f : 0.6f)) { if (preview) StartPlayback(); else mode = IDLE; }
        }
    }
    else if (mode == RECORDING)
    {
        playClock = (float)(GetTime() - recordStart);
        if (tape.count + 200 > tape.capacity) StopRecording();     // The list holds a fixed number of events
    }

    BeginDrawing();
        ClearBackground(BLACK);
        DrawTextureRec(canvas.texture, (Rectangle){ 0, 0, (float)canvas.texture.width, -(float)canvas.texture.height }, (Vector2){ 0, 0 }, WHITE);

        // The ghost cursor: a pointer shape with a ring, tinted by the pen
        if (mode == PLAYING)
        {
            DrawCircleLinesV(ghost, 16.0f, Fade(palette[colorIndex], 0.9f));
            DrawTriangle(ghost, Vector2Add(ghost, (Vector2){ 10, 26 }), Vector2Add(ghost, (Vector2){ 24, 14 }), Fade(WHITE, 0.9f));
            DrawTriangleLines(ghost, Vector2Add(ghost, (Vector2){ 10, 26 }), Vector2Add(ghost, (Vector2){ 24, 14 }), BLACK);
        }

        // Tape strip: where the strokes are on the timeline, and the play head
        DrawRectangle(0, SCREEN_HEIGHT - 26, SCREEN_WIDTH, 26, Fade(BLACK, 0.55f));
        if (tape.count && lastFrame > 0)
        {
            bool down = false; unsigned int from = 0;
            for (unsigned int i = 0; i < tape.count; i++)
            {
                AutomationEvent e = tape.events[i];
                if (e.type == EV_MOUSE_DOWN) { down = true; from = e.frame; }
                if ((e.type == EV_MOUSE_UP || i == tape.count - 1) && down)
                {
                    down = false;
                    int x0 = 12 + (int)(776.0f*from/lastFrame), x1 = 12 + (int)(776.0f*e.frame/lastFrame);
                    DrawRectangle(x0, SCREEN_HEIGHT - 20, x1 - x0 + 2, 14, Fade(SKYBLUE, 0.8f));
                }
            }
            if (mode == PLAYING) DrawRectangle(12 + (int)(776.0f*fminf(playClock/(float)lastFrame, 1.0f)), SCREEN_HEIGHT - 26, 3, 26, WHITE);
        }

        if (mode == RECORDING) { DrawCircle(34, preview? 34 : 78, 10.0f, (fmodf((float)GetTime(), 1.0f) < 0.6f)? RED : MAROON); DrawText(TextFormat("REC  %.1f s  %d events", playClock, tape.count), 54, preview? 22 : 66, 20, RAYWHITE); }
        else if (mode == PLAYING) DrawText(preview? "REPLAY  (ghost cursor)" : TextFormat("REPLAY  event %d of %d", next, tape.count), 24, preview? 22 : 66, preview? 30 : 20, SKYBLUE);

        if (!preview)
        {
            DrawText("Draw with the mouse.   1-5: colour   C: clear", 24, 14, 20, LIGHTGRAY);
            DrawText("R: record or stop   P: replay   L: demo tape", 24, 38, 20, LIGHTGRAY);
            if (mode == IDLE) DrawText(TextFormat("tape: %d events, %.1f s", tape.count, lastFrame/tapeFps), 24, SCREEN_HEIGHT - 58, 20, GRAY);
            for (int i = 0; i < 5; i++) DrawRectangle(SCREEN_WIDTH - 140 + 24*i, SCREEN_HEIGHT - 56, 20, 20, (i == colorIndex)? palette[i] : Fade(palette[i], 0.35f));
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");

    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: input recorder");
    canvas = LoadRenderTexture(SCREEN_WIDTH, SCREEN_HEIGHT);
    LoadDemoTape();
    if (preview) StartPlayback();
    else { BeginTextureMode(canvas); ClearBackground((Color){ 24, 26, 40, 255 }); EndTextureMode(); lastFrame = tape.events[tape.count - 1].frame; }

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    if (mode == RECORDING) StopAutomationEventRecording();
    UnloadAutomationEventList(tape);
    UnloadRenderTexture(canvas);
    CloseWindow();
    return 0;
}
