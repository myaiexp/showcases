// Gesture pad: raylib's gesture recogniser fed by the mouse, drawn as ripples, a flung orb and a log
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_RIPPLES 24
#define TRAIL 48
#define LOG_ROWS 8
#define DEMO_LENGTH 11.0f

// Everything the visuals need to know about the pointer, from raylib or from the script
typedef struct { Vector2 pos, origin, drag, p1, p2; bool down; int gesture; float hold, dragAngle; } Obs;
typedef struct { Vector2 pos; float age; Color color; float size; } Ripple;

static const char *kinds[] = { "Tap", "Double tap", "Hold", "Drag", "Swipe right", "Swipe left", "Swipe up", "Swipe down", "Pinch in", "Pinch out" };
static const unsigned int kindBits[] = { GESTURE_TAP, GESTURE_DOUBLETAP, GESTURE_HOLD, GESTURE_DRAG, GESTURE_SWIPE_RIGHT, GESTURE_SWIPE_LEFT, GESTURE_SWIPE_UP, GESTURE_SWIPE_DOWN, GESTURE_PINCH_IN, GESTURE_PINCH_OUT };
static const char *groupNames[] = { "1 Taps", "2 Hold", "3 Drag", "4 Swipes", "5 Pinch" };
static const unsigned int groupBits[] = { GESTURE_TAP | GESTURE_DOUBLETAP, GESTURE_HOLD, GESTURE_DRAG, GESTURE_SWIPE_RIGHT | GESTURE_SWIPE_LEFT | GESTURE_SWIPE_UP | GESTURE_SWIPE_DOWN, GESTURE_PINCH_IN | GESTURE_PINCH_OUT };

static bool preview = false;            // Gallery card: the scripted demo plays
static bool demo = false;
static unsigned int enabled = 0;
static float demoTime = 0.0f;
static Obs prev = { 0 };
static Ripple ripples[MAX_RIPPLES];
static Vector2 trail[TRAIL];
static int trailCount = 0;
static Vector2 orb = { 400, 240 }, orbVel = { 0 };
static float orbRadius = 28.0f, orbHue = 200.0f;
static char logText[LOG_ROWS][48];
static int logCount = 0;
static float flash = 0.0f;
static int lastKind = 0;

static const char *KindName(int gesture)
{
    for (int i = 0; i < 10; i++) if ((unsigned int)gesture == kindBits[i]) return kinds[i];
    return "";
}

static Color KindColor(int g)
{
    float hue = 0.0f;
    for (int i = 0; i < 10; i++) if ((unsigned int)g == kindBits[i]) hue = 36.0f*i + 10.0f;
    return ColorFromHSV(hue, 0.65f, 1.0f);
}

static void AddRipple(Vector2 at, Color c, float size)
{
    int slot = 0;
    for (int i = 0; i < MAX_RIPPLES; i++) if (ripples[i].age >= ripples[slot].age) slot = i;
    ripples[slot] = (Ripple){ at, 0.0f, c, size };
}

// The scripted path stands in for a hand: it fills the same Obs raylib would
static Obs Scripted(float t)
{
    Obs o = { 0 };
    #define AT(a, b) (t >= (a) && t < (b))
    if (AT(0.4f, 0.5f)) { o.pos = (Vector2){ 170, 270 }; o.gesture = GESTURE_TAP; }
    else if (AT(1.5f, 1.6f)) { o.pos = (Vector2){ 330, 210 }; o.gesture = GESTURE_DOUBLETAP; }
    else if (AT(2.6f, 4.3f)) { o.pos = (Vector2){ 540, 300 }; o.gesture = GESTURE_HOLD; o.hold = t - 2.6f; o.down = true; }
    else if (AT(4.8f, 6.5f))
    {
        float k = (t - 4.8f)/1.7f;
        o.origin = (Vector2){ 180, 350 }; o.down = true;
        o.pos = (Vector2){ 180 + 420*k, 350 - 200*sinf(k*1.7f) };
        o.gesture = (t < 5.1f)? GESTURE_HOLD : GESTURE_DRAG; o.hold = t - 4.8f;
        o.drag = Vector2Subtract(o.pos, o.origin);
    }
    else if (AT(6.9f, 7.1f)) { o.origin = (Vector2){ 250, 240 }; o.pos = (Vector2){ 450, 235 }; o.drag = Vector2Subtract(o.pos, o.origin); o.gesture = GESTURE_SWIPE_RIGHT; o.dragAngle = 2.0f; }
    else if (AT(7.8f, 9.8f))
    {
        float k = (t - 7.8f)/2.0f, spread = 40.0f + 150.0f*sinf(k*PI);
        o.p1 = (Vector2){ 400 - spread, 225 + spread*0.25f }; o.p2 = (Vector2){ 400 + spread, 225 - spread*0.25f };
        o.gesture = (k < 0.5f)? GESTURE_PINCH_OUT : GESTURE_PINCH_IN; o.down = true; o.pos = o.p1;
        o.drag = Vector2Subtract(o.p2, o.p1);
    }
    #undef AT
    return o;
}

static Obs Observe(void)
{
    if (demo) return Scripted(demoTime);
    Obs o = { 0 };
    o.pos = GetMousePosition();
    o.down = IsMouseButtonDown(MOUSE_BUTTON_LEFT);
    o.origin = (o.down && !prev.down)? o.pos : prev.origin;
    o.gesture = GetGestureDetected();
    Vector2 d = GetGestureDragVector();
    o.drag = (Vector2){ d.x*SCREEN_WIDTH, d.y*SCREEN_HEIGHT };
    o.hold = GetGestureHoldDuration();
    o.dragAngle = GetGestureDragAngle();
    if (GetTouchPointCount() >= 2) { o.p1 = GetTouchPosition(0); o.p2 = GetTouchPosition(1); }
    return o;
}

static void React(Obs o)
{
    if (o.gesture != prev.gesture && o.gesture != GESTURE_NONE)
    {
        Color c = KindColor(o.gesture);
        flash = 1.0f; lastKind = o.gesture;
        if (logCount == LOG_ROWS) { for (int i = 1; i < LOG_ROWS; i++) TextCopy(logText[i - 1], logText[i]); logCount--; }
        const char *detail = TextFormat("%s  %.1fs", KindName(o.gesture), (float)GetTime());
        if (o.gesture & (GESTURE_SWIPE_RIGHT | GESTURE_SWIPE_LEFT | GESTURE_SWIPE_UP | GESTURE_SWIPE_DOWN)) detail = TextFormat("%s  %.0f deg", KindName(o.gesture), o.dragAngle);
        TextCopy(logText[logCount++], detail);
        if (o.gesture == GESTURE_TAP) AddRipple(o.pos, c, 90.0f);
        if (o.gesture == GESTURE_DOUBLETAP) { for (int i = 0; i < 3; i++) AddRipple(Vector2Add(o.pos, (Vector2){ (float)(i - 1)*30.0f, 0 }), ColorFromHSV(orbHue + 60.0f*i, 0.6f, 1.0f), 120.0f + 40.0f*i); orbHue = fmodf(orbHue + 70.0f, 360.0f); }
        if (o.gesture & (GESTURE_SWIPE_RIGHT | GESTURE_SWIPE_LEFT | GESTURE_SWIPE_UP | GESTURE_SWIPE_DOWN))
        {
            float a = o.dragAngle*DEG2RAD;    // Counterclockwise from +x, so y flips on screen
            orbVel = (Vector2){ cosf(a)*1100.0f, -sinf(a)*1100.0f };
            AddRipple(orb, c, 80.0f);
        }
    }
    if (o.gesture == GESTURE_HOLD && o.hold > 2.0f && fmodf(o.hold, 1.0f) < 0.03f) AddRipple(o.pos, KindColor(GESTURE_HOLD), 100.0f);
    if (o.down && o.gesture != GESTURE_PINCH_IN && o.gesture != GESTURE_PINCH_OUT)
    {
        if (trailCount < TRAIL) trail[trailCount++] = o.pos;
        else { for (int i = 1; i < TRAIL; i++) trail[i - 1] = trail[i]; trail[TRAIL - 1] = o.pos; }
    }
    else if (trailCount > 0) { for (int i = 1; i < trailCount; i++) trail[i - 1] = trail[i]; trailCount--; }
    prev = o;
}

static void Physics(Obs o, float dt)
{
    if (o.gesture == GESTURE_DRAG) { orbVel = Vector2Scale(Vector2Subtract(o.pos, orb), 10.0f); }   // Pulled along by the finger
    orb = Vector2Add(orb, Vector2Scale(orbVel, dt));
    orbVel = Vector2Scale(orbVel, expf(-0.9f*dt));
    if (orb.x < 20 + orbRadius) { orb.x = 20 + orbRadius; orbVel.x = fabsf(orbVel.x); }
    if (orb.x > SCREEN_WIDTH - 20 - orbRadius) { orb.x = SCREEN_WIDTH - 20 - orbRadius; orbVel.x = -fabsf(orbVel.x); }
    if (orb.y < 20 + orbRadius) { orb.y = 20 + orbRadius; orbVel.y = fabsf(orbVel.y); }
    if (orb.y > SCREEN_HEIGHT - 20 - orbRadius) { orb.y = SCREEN_HEIGHT - 20 - orbRadius; orbVel.y = -fabsf(orbVel.y); }
    float want = 28.0f;
    if (o.gesture == GESTURE_PINCH_IN || o.gesture == GESTURE_PINCH_OUT) want = Clamp(Vector2Distance(o.p1, o.p2)*0.3f, 16.0f, 90.0f);
    orbRadius += (want - orbRadius)*(1.0f - expf(-8.0f*dt));
    for (int i = 0; i < MAX_RIPPLES; i++) ripples[i].age += dt;
    flash = fmaxf(flash - dt*2.0f, 0.0f);
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    if (!preview)
    {
        if (IsKeyPressed(KEY_D)) { demo = !demo; demoTime = 0.0f; }
        for (int i = 0; i < 5; i++) if (IsKeyPressed(KEY_ONE + i)) { enabled ^= groupBits[i]; SetGesturesEnabled(enabled); }
    }
    if (demo) { demoTime += dt; if (demoTime > DEMO_LENGTH) demoTime = 0.0f; }

    Obs o = Observe();
    React(o);
    Physics(o, dt);

    BeginDrawing();
        ClearBackground((Color){ 16, 18, 30, 255 });
        for (int x = 0; x <= SCREEN_WIDTH; x += 50) DrawLine(x, 0, x, SCREEN_HEIGHT, Fade(SKYBLUE, 0.06f));
        for (int y = 0; y <= SCREEN_HEIGHT; y += 50) DrawLine(0, y, SCREEN_WIDTH, y, Fade(SKYBLUE, 0.06f));
        DrawRectangleLinesEx((Rectangle){ 20, 20, SCREEN_WIDTH - 40, SCREEN_HEIGHT - 40 }, 3.0f, Fade(SKYBLUE, 0.25f));

        for (int i = 0; i < MAX_RIPPLES; i++) if (ripples[i].age < 0.9f)
        {
            float k = ripples[i].age/0.9f;
            DrawRing(ripples[i].pos, ripples[i].size*k*0.85f, ripples[i].size*k, 0, 360, 48, Fade(ripples[i].color, 1.0f - k));
        }
        for (int i = 1; i < trailCount; i++) DrawLineEx(trail[i - 1], trail[i], 2.0f + 8.0f*i/TRAIL, Fade(SKYBLUE, 0.7f*i/TRAIL));

        // The orb, whose glow and size answer to the gestures
        Color oc = ColorFromHSV(orbHue, 0.6f, 1.0f);
        BeginBlendMode(BLEND_ADDITIVE);
            DrawCircleV(orb, orbRadius*1.8f, Fade(oc, 0.12f + 0.15f*flash));
            DrawCircleV(orb, orbRadius*1.3f, Fade(oc, 0.2f));
        EndBlendMode();
        DrawCircleV(orb, orbRadius, oc);
        DrawCircleV(Vector2Add(orb, (Vector2){ -orbRadius*0.3f, -orbRadius*0.3f }), orbRadius*0.35f, Fade(WHITE, 0.6f));

        // What the recogniser reports right now
        Color gc = KindColor(o.gesture);
        if (o.gesture == GESTURE_HOLD)
        {
            DrawRing(o.pos, 34, 42, -90, -90 + 360*fminf(o.hold/2.0f, 1.0f), 48, gc);
            DrawText(TextFormat("%.1f s", o.hold), (int)o.pos.x - 24, (int)o.pos.y + 52, 20, gc);
        }
        if (o.gesture == GESTURE_DRAG)
        {
            DrawLineEx(o.origin, o.pos, 3.0f, gc);
            DrawCircleV(o.origin, 8.0f, gc);
            DrawCircleLinesV(o.pos, 16.0f, gc);
            DrawText(TextFormat("%+.0f, %+.0f", o.drag.x, o.drag.y), (int)o.pos.x + 22, (int)o.pos.y - 10, 20, gc);
        }
        if (o.gesture == GESTURE_PINCH_IN || o.gesture == GESTURE_PINCH_OUT)
        {
            DrawLineEx(o.p1, o.p2, 3.0f, gc);
            DrawCircleV(o.p1, 14.0f, gc); DrawCircleV(o.p2, 14.0f, gc);
        }
        if (o.gesture & (GESTURE_SWIPE_RIGHT | GESTURE_SWIPE_LEFT | GESTURE_SWIPE_UP | GESTURE_SWIPE_DOWN)) DrawLineEx(o.origin, o.pos, 6.0f, gc);
        if (o.down && !demo) DrawCircleLinesV(o.pos, 12.0f, Fade(WHITE, 0.6f));

        const char *label = KindName(lastKind);
        if (preview) DrawText(label, 40, 36, 40, Fade(WHITE, 0.5f + 0.5f*flash));
        if (preview || demo) DrawText("DEMO: scripted path, not a hand", 40, SCREEN_HEIGHT - (preview? 52 : 72), 20, GOLD);

        if (!preview)
        {
            DrawText("Click, double-click, hold, drag and flick. D: run the scripted demo", 36, 30, 20, LIGHTGRAY);
            DrawText("Pinch needs two fingers on a touch screen.", 36, 54, 20, GRAY);
            for (int i = 0; i < logCount; i++) DrawText(logText[i], SCREEN_WIDTH - 250, 100 + 24*i, 20, Fade(RAYWHITE, 0.4f + 0.6f*(i + 1)/logCount));
            DrawText("Recognised:", SCREEN_WIDTH - 250, 76, 20, GRAY);
            for (int i = 0; i < 5; i++) DrawText(groupNames[i], 36 + 130*i, SCREEN_HEIGHT - 36, 20, (enabled & groupBits[i])? SKYBLUE : DARKGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    demo = preview;
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: gesture pad");
    enabled = 0x3FF;
    SetGesturesEnabled(enabled);
    for (int i = 0; i < MAX_RIPPLES; i++) ripples[i].age = 9.0f;

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
