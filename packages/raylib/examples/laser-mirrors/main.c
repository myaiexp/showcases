// Laser and mirrors: turn mirrors so one beam, bounced by Vector2Reflect, lights every target
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_MIRRORS 6
#define MAX_TARGETS 7
#define MAX_BOUNCES 24
#define MIRROR_HALF 44.0f
#define TARGET_RADIUS 17.0f
#define LEVELS 3

typedef struct Mirror {
    Vector2 centre;
    float angle;        // Radians, as Vector2Angle from the +X axis; a mirror is the same turned half a circle
    float solved;       // The angle the level was built from
} Mirror;

typedef struct Level {
    int points;
    Vector2 path[MAX_MIRRORS + 2];      // The emitter, each mirror in order, and the last target
} Level;

// The beam's route when solved: every turn is a mirror, every leg's middle holds a target
static const Level levels[LEVELS] = {
    { 5, { { 40, 225 }, { 300, 225 }, { 300, 80 }, { 640, 80 }, { 640, 380 } } },
    { 7, { { 40, 380 }, { 220, 380 }, { 220, 110 }, { 420, 110 }, { 420, 320 }, { 650, 320 }, { 650, 90 } } },
    { 7, { { 760, 225 }, { 520, 225 }, { 520, 390 }, { 260, 390 }, { 260, 90 }, { 650, 90 }, { 650, 330 } } },
};

static Mirror mirrors[MAX_MIRRORS];
static int mirrorCount = 0;
static Vector2 targets[MAX_TARGETS];
static bool lit[MAX_TARGETS];
static int targetCount = 0;
static Vector2 emitter, emitDirection;
static Vector2 beam[MAX_BOUNCES + 2];
static Vector2 beamNormals[MAX_BOUNCES + 2];
static int beamCount = 0;
static int level = 0;
static bool preview = false;
static int grabbed = -1;
static float solvedClock = 0;
static int autoMirror = 0;
static bool showNormals = true;

static void MirrorEnds(const Mirror *m, Vector2 *a, Vector2 *b)
{
    Vector2 half = Vector2Rotate((Vector2){ MIRROR_HALF, 0 }, m->angle);
    *a = Vector2Subtract(m->centre, half);
    *b = Vector2Add(m->centre, half);
}

static void LoadLevel(int index)
{
    const Level *l = &levels[index%LEVELS];
    mirrorCount = l->points - 2;
    targetCount = 0;
    emitter = l->path[0];
    emitDirection = Vector2Normalize(Vector2Subtract(l->path[1], l->path[0]));
    for (int i = 0; i < mirrorCount; i++)
    {
        Vector2 before = l->path[i], here = l->path[i + 1], after = l->path[i + 2];
        Vector2 din = Vector2Normalize(Vector2Subtract(here, before));
        Vector2 dout = Vector2Normalize(Vector2Subtract(after, here));
        // The mirror's normal bisects the turn: along (din - dout)
        Vector2 normal = Vector2Normalize(Vector2Subtract(din, dout));
        float solved = Vector2Angle((Vector2){ 1, 0 }, Vector2Rotate(normal, PI/2));
        float scramble = (float)GetRandomValue(35, 80)/100.0f*((GetRandomValue(0, 1) == 0)? 1.0f : -1.0f);
        mirrors[i] = (Mirror){ here, solved + scramble, solved };
        targets[targetCount++] = Vector2Lerp(here, after, 0.5f);
    }
    for (int i = 0; i < MAX_TARGETS; i++) lit[i] = false;
    grabbed = -1;
    autoMirror = 0;
    solvedClock = 0;
}

// Follow the beam: nearest mirror or wall along the ray, then Vector2Reflect
static void TraceBeam(void)
{
    Vector2 p = emitter, dir = emitDirection;
    beamCount = 0;
    beam[beamCount++] = p;
    for (int i = 0; i < targetCount; i++) lit[i] = false;
    for (int bounce = 0; bounce < MAX_BOUNCES; bounce++)
    {
        float nearest = 1.0e9f;
        int hitMirror = -1;
        Vector2 hitNormal = Vector2Zero();
        for (int m = 0; m < mirrorCount; m++)
        {
            Vector2 a, b;
            MirrorEnds(&mirrors[m], &a, &b);
            Vector2 s = Vector2Subtract(b, a);
            float denom = Vector2CrossProduct(dir, s);
            if (fabsf(denom) < 1.0e-5f) continue;
            float t = Vector2CrossProduct(Vector2Subtract(a, p), s)/denom;      // Along the ray
            float u = Vector2CrossProduct(Vector2Subtract(a, p), dir)/denom;    // Along the mirror, 0..1
            if ((t > 0.01f) && (t < nearest) && (u >= 0) && (u <= 1))
            {
                nearest = t;
                hitMirror = m;
                hitNormal = Vector2Normalize(Vector2Rotate(s, PI/2));
            }
        }
        // The window edge swallows the beam
        float wall = 1.0e9f;
        if (dir.x > 0.0001f) wall = fminf(wall, (SCREEN_WIDTH - p.x)/dir.x); else if (dir.x < -0.0001f) wall = fminf(wall, -p.x/dir.x);
        if (dir.y > 0.0001f) wall = fminf(wall, (SCREEN_HEIGHT - p.y)/dir.y); else if (dir.y < -0.0001f) wall = fminf(wall, -p.y/dir.y);
        bool bounced = (hitMirror >= 0) && (nearest < wall);
        Vector2 end = Vector2Add(p, Vector2Scale(dir, bounced? nearest : wall));

        for (int i = 0; i < targetCount; i++)
            if (CheckCollisionCircleLine(targets[i], TARGET_RADIUS, p, end)) lit[i] = true;

        beam[beamCount] = end;
        beamNormals[beamCount] = bounced? hitNormal : Vector2Zero();
        beamCount++;
        if (!bounced) break;
        dir = Vector2Reflect(dir, hitNormal);
        p = end;
    }
}

static void DrawMirror(const Mirror *m, bool active)
{
    Vector2 a, b;
    MirrorEnds(m, &a, &b);
    DrawLineEx(a, b, 9, active? (Color){ 140, 190, 255, 255 } : (Color){ 110, 140, 190, 255 });
    DrawLineEx(a, b, 3, (Color){ 230, 245, 255, 255 });
    DrawCircleV(m->centre, 6, active? GOLD : (Color){ 60, 70, 100, 255 });
    DrawCircleV(a, 4, (Color){ 60, 70, 100, 255 });
    DrawCircleV(b, 4, (Color){ 60, 70, 100, 255 });
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        // A pretend player turns the mirrors one by one to their solved angles
        if (autoMirror < mirrorCount)
        {
            Mirror *m = &mirrors[autoMirror];
            float diff = Wrap(m->angle - m->solved, -PI/2, PI/2);
            m->angle -= Clamp(diff, -dt*1.1f, dt*1.1f);
            if (fabsf(diff) < 0.002f) { m->angle = m->solved; autoMirror++; }
        }
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        {
            float best = 70.0f;
            for (int i = 0; i < mirrorCount; i++)
                if (Vector2Distance(mouse, mirrors[i].centre) < best) { best = Vector2Distance(mouse, mirrors[i].centre); grabbed = i; }
        }
        if (grabbed >= 0 && IsMouseButtonDown(MOUSE_BUTTON_LEFT) && Vector2Distance(mouse, mirrors[grabbed].centre) > 12)
            mirrors[grabbed].angle = Vector2Angle((Vector2){ 1, 0 }, Vector2Subtract(mouse, mirrors[grabbed].centre));    // The mirror lines up with the cursor
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) grabbed = -1;
        float wheel = GetMouseWheelMove();
        for (int i = 0; i < mirrorCount; i++)
            if ((wheel != 0) && (Vector2Distance(mouse, mirrors[i].centre) < 60)) mirrors[i].angle += wheel*0.02f;
        if (IsKeyPressed(KEY_N)) showNormals = !showNormals;
        if (IsKeyPressed(KEY_R)) LoadLevel(level);
        if (IsKeyPressed(KEY_RIGHT)) LoadLevel(++level);
        if (IsKeyPressed(KEY_LEFT) && level > 0) LoadLevel(--level);
    }

    TraceBeam();
    int litCount = 0;
    for (int i = 0; i < targetCount; i++) if (lit[i]) litCount++;
    if (litCount == targetCount)
    {
        solvedClock += dt;
        if (solvedClock > (preview? 2.0f : 1.8f)) { LoadLevel(++level); TraceBeam(); }
    }
    else solvedClock = 0;

    BeginDrawing();
        ClearBackground((Color){ 10, 12, 20, 255 });
        for (int x = 0; x < SCREEN_WIDTH; x += 40) DrawLine(x, 0, x, SCREEN_HEIGHT, (Color){ 20, 24, 38, 255 });
        for (int y = 0; y < SCREEN_HEIGHT; y += 40) DrawLine(0, y, SCREEN_WIDTH, y, (Color){ 20, 24, 38, 255 });

        for (int i = 0; i < targetCount; i++)
        {
            DrawCircleV(targets[i], TARGET_RADIUS + 5, Fade(lit[i]? LIME : DARKGRAY, 0.35f));
            DrawCircleV(targets[i], TARGET_RADIUS, lit[i]? LIME : (Color){ 50, 56, 78, 255 });
            DrawCircleLinesV(targets[i], TARGET_RADIUS - 6, Fade(BLACK, 0.5f));
        }
        if (showNormals || preview)
            for (int i = 1; i < beamCount; i++)
                if (!Vector2Equals(beamNormals[i], Vector2Zero()))
                    DrawLineEx(Vector2Subtract(beam[i], Vector2Scale(beamNormals[i], 26)), Vector2Add(beam[i], Vector2Scale(beamNormals[i], 26)), 1.5f, Fade(WHITE, 0.35f));

        for (int i = 0; i < mirrorCount; i++) DrawMirror(&mirrors[i], i == grabbed);

        BeginBlendMode(BLEND_ADDITIVE);
            for (int i = 0; i + 1 < beamCount; i++)
            {
                DrawLineEx(beam[i], beam[i + 1], 14, Fade(RED, 0.18f));
                DrawLineEx(beam[i], beam[i + 1], 6, Fade(RED, 0.5f));
            }
        EndBlendMode();
        for (int i = 0; i + 1 < beamCount; i++) DrawLineEx(beam[i], beam[i + 1], 2.5f, (Color){ 255, 220, 220, 255 });
        for (int i = 1; i < beamCount - 1; i++) DrawCircleV(beam[i], 5, WHITE);

        DrawRectangleRounded((Rectangle){ emitter.x - 16, emitter.y - 16, 32, 32 }, 0.3f, 6, (Color){ 90, 96, 130, 255 });
        DrawCircleV(Vector2Add(emitter, Vector2Scale(emitDirection, 16)), 6, RED);

        DrawText(TextFormat("Level %d    %d / %d lit", level + 1, litCount, targetCount), preview? 14 : 12, preview? 12 : 12, preview? 40 : 20, preview? RAYWHITE : LIGHTGRAY);
        if (solvedClock > 0) DrawText("Solved!", 330, 190, 60, LIME);
        if (!preview) DrawText("Drag a mirror to turn it (or wheel)   N: normals   R: reshuffle   Left/Right: level", 12, 426, 16, LIGHTGRAY);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: laser and mirrors");
    LoadLevel(0);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
