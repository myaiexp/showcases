// Snake: a grid snake whose body glides between cells, with a path-finding pilot in cards
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define CELL 25
#define GW 32
#define GH 16
#define TOP 44                      // Pixels above the grid for the score
#define MAX_LEN (GW*GH)

typedef struct Cell { int x, y; } Cell;

static Cell cur[MAX_LEN + 1], prev[MAX_LEN + 1];    // Body now, and one step ago, for gliding
static int len, score, best;
static Cell dir, queued[2];
static int queuedCount;
static Cell food;
static float acc = 0;               // Time into the current step
static float pop = 0;               // Eating flash, counts down
static bool over, started, preview = false;     // started: a full view waits for the first key

static const Cell dirs[4] = { { 1, 0 }, { 0, 1 }, { -1, 0 }, { 0, -1 } };

static bool Same(Cell a, Cell b) { return a.x == b.x && a.y == b.y; }
static bool Inside(Cell c) { return c.x >= 0 && c.y >= 0 && c.x < GW && c.y < GH; }
static Vector2 Centre(Cell c) { return (Vector2){ c.x*CELL + CELL/2.0f, TOP + c.y*CELL + CELL/2.0f }; }
static float StepTime(void) { return fmaxf(0.06f, 0.15f - len*0.0012f); }

static bool Occupied(Cell c, int ignoreTail)
{
    for (int i = 0; i < len - ignoreTail; i++) if (Same(cur[i], c)) return true;
    return false;
}

static void PlaceFood(void)
{
    do food = (Cell){ GetRandomValue(0, GW - 1), GetRandomValue(0, GH - 1) }; while (Occupied(food, 0));
}

static void NewGame(void)
{
    len = 4; score = 0; over = false; started = preview; acc = 0; queuedCount = 0; dir = dirs[0];
    for (int i = 0; i < len; i++) { cur[i] = (Cell){ 8 - i, GH/2 }; prev[i] = cur[i]; }
    PlaceFood();
}

// Breadth-first search over free cells for the first step towards the food
static bool SearchFood(Cell *first)
{
    static int from[GW*GH];
    static Cell queue[GW*GH];
    for (int i = 0; i < GW*GH; i++) from[i] = -2;
    int head = 0, tail = 0;
    queue[tail++] = cur[0]; from[cur[0].y*GW + cur[0].x] = -1;
    while (head < tail)
    {
        Cell c = queue[head++];
        if (Same(c, food))
        {
            while (from[c.y*GW + c.x] >= 0 && from[from[c.y*GW + c.x]] != -1) c = (Cell){ from[c.y*GW + c.x]%GW, from[c.y*GW + c.x]/GW };
            *first = c; return true;
        }
        for (int d = 0; d < 4; d++)
        {
            Cell n = { c.x + dirs[d].x, c.y + dirs[d].y };
            if (!Inside(n) || from[n.y*GW + n.x] != -2 || Occupied(n, 1)) continue;
            from[n.y*GW + n.x] = c.y*GW + c.x; queue[tail++] = n;
        }
    }
    return false;
}

static int FreeSpace(Cell start)    // Cells reachable from start, so the pilot avoids sealing itself in
{
    static bool seen[GW*GH]; static Cell stack[GW*GH];
    for (int i = 0; i < GW*GH; i++) seen[i] = false;
    int top = 0, n = 0; stack[top++] = start; seen[start.y*GW + start.x] = true;
    while (top > 0)
    {
        Cell c = stack[--top]; n++;
        for (int d = 0; d < 4; d++)
        {
            Cell m = { c.x + dirs[d].x, c.y + dirs[d].y };
            if (Inside(m) && !seen[m.y*GW + m.x] && !Occupied(m, 1)) { seen[m.y*GW + m.x] = true; stack[top++] = m; }
        }
    }
    return n;
}

static void Pilot(void)
{
    Cell want, head = cur[0];
    bool found = SearchFood(&want);
    if (found && FreeSpace(want) < len) found = false;          // Eating there would trap the snake
    if (!found)
    {
        int bestSpace = -1;
        for (int d = 0; d < 4; d++)
        {
            Cell n = { head.x + dirs[d].x, head.y + dirs[d].y };
            if (!Inside(n) || Occupied(n, 1)) continue;
            int space = FreeSpace(n);
            if (space > bestSpace) { bestSpace = space; want = n; }
        }
        if (bestSpace < 0) return;
    }
    dir = (Cell){ want.x - head.x, want.y - head.y };
}

static void Step(void)
{
    if (preview) Pilot();
    else if (queuedCount > 0) { dir = queued[0]; queued[0] = queued[1]; queuedCount--; }
    Cell next = { cur[0].x + dir.x, cur[0].y + dir.y };
    if (!Inside(next) || Occupied(next, 1)) { over = true; if (score > best) best = score; return; }

    bool grow = Same(next, food);
    for (int i = 0; i < len; i++) prev[i] = cur[i];
    for (int i = len - 1; i > 0; i--) cur[i] = cur[i - 1];
    cur[0] = next;
    if (grow)
    {
        cur[len] = prev[len - 1]; prev[len] = prev[len - 1]; len++;
        score += 10; pop = 0.3f;
        if (len < MAX_LEN) PlaceFood();
    }
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), now = (float)GetTime();
    if (!preview)
    {
        int key = GetKeyPressed();
        Cell want = { 0, 0 };
        if (key == KEY_RIGHT || key == KEY_D) want = dirs[0];
        if (key == KEY_DOWN || key == KEY_S) want = dirs[1];
        if (key == KEY_LEFT || key == KEY_A) want = dirs[2];
        if (key == KEY_UP || key == KEY_W) want = dirs[3];
        if (want.x || want.y) started = true;
        Cell last = (queuedCount > 0)? queued[queuedCount - 1] : dir;
        if ((want.x || want.y) && queuedCount < 2 && !Same(want, last) && !(want.x == -last.x && want.y == -last.y)) queued[queuedCount++] = want;
        if (over && IsKeyPressed(KEY_ENTER)) NewGame();
    }
    else if (over) { acc += dt; if (acc > 1.2f) NewGame(); }

    if (!over && started)
    {
        acc += dt;
        while (acc >= StepTime() && !over) { acc -= StepTime(); Step(); }
    }
    pop = fmaxf(0, pop - dt);
    float p = over? 1.0f : acc/StepTime();

    BeginDrawing();
        ClearBackground((Color){ 16, 22, 24, 255 });
        for (int y = 0; y < GH; y++)
            for (int x = 0; x < GW; x++)
                DrawRectangle(x*CELL, TOP + y*CELL, CELL, CELL, ((x + y)%2)? (Color){ 24, 34, 36, 255 } : (Color){ 28, 40, 42, 255 });
        DrawRectangleLinesEx((Rectangle){ 0, TOP, GW*CELL, GH*CELL }, 2, (Color){ 70, 110, 100, 255 });

        // Food pulses; a ring marks it
        Vector2 fc = Centre(food);
        float pulse = 1.0f + 0.15f*sinf(now*6);
        DrawRing(fc, 11*pulse, 14*pulse, 0, 360, 24, Fade(RED, 0.3f));
        DrawCircleGradient(fc, 9*pulse, (Color){ 255, 120, 120, 255 }, (Color){ 220, 40, 60, 255 });
        DrawLineEx((Vector2){ fc.x, fc.y - 8 }, (Vector2){ fc.x + 4, fc.y - 13 }, 3, (Color){ 100, 220, 100, 255 });

        // Body: each segment glides from where it was to where it is now
        Vector2 pts[MAX_LEN + 1];
        for (int i = 0; i < len; i++) pts[i] = Vector2Lerp(Centre(prev[i]), Centre(cur[i]), over? 1.0f : Clamp(p, 0, 1));
        for (int i = len - 1; i > 0; i--)
        {
            float t = (float)i/len;
            Color c = ColorFromHSV(150 - t*50, 0.7f, 0.95f - t*0.35f);
            float w = (22 - t*7);
            DrawLineEx(pts[i], pts[i - 1], w, over? GRAY : c);
            DrawCircleV(pts[i], w/2, over? GRAY : c);
        }
        Vector2 h = pts[0];
        DrawCircleV(h, 12 + pop*10, over? LIGHTGRAY : (Color){ 160, 255, 190, 255 });
        Vector2 side = { -dir.y*5.0f, dir.x*5.0f }, fwd = { dir.x*4.0f, dir.y*4.0f };
        DrawCircleV(Vector2Add(Vector2Add(h, side), fwd), 3, BLACK);
        DrawCircleV(Vector2Add(Vector2Subtract(h, side), fwd), 3, BLACK);

        DrawText(TextFormat("%d", score), 14, 6, preview? 32 : 30, RAYWHITE);
        if (!preview)
        {
            if (!started) DrawText("Press an arrow key to start", 400 - MeasureText("Press an arrow key to start", 24)/2, 330, 24, WHITE);
            DrawText("Arrows or WASD steer", 120, 12, 20, LIGHTGRAY);
            DrawText(TextFormat("Best %d", best), 700, 12, 20, GRAY);
            if (over) { DrawText("Crashed", 400 - MeasureText("Crashed", 40)/2, 190, 40, WHITE); DrawText("Enter: play again", 400 - MeasureText("Enter: play again", 20)/2, 240, 20, LIGHTGRAY); }
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: snake");
    NewGame();
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
