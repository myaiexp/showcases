// Game of Life: a 200x112 automaton stepped into a pixel buffer, uploaded and drawn with point filtering
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <string.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define W 200
#define H 112
#define CELL 4                  // Screen pixels per cell

static unsigned char cells[W*H], next[W*H];
static unsigned char age[W*H], heat[W*H];       // Age tints living cells; heat is the fading trail of dead ones
static Color pixels[W*H];
static Texture2D texture;
static int generation = 0;
static float stepTimer = 0.0f, stepsPerSecond = 15.0f, injectTimer = 0.0f;
static bool paused = false, preview = false;

static void Seed(int percent)
{
    memset(cells, 0, sizeof cells); memset(age, 0, sizeof age); memset(heat, 0, sizeof heat);
    for (int i = 0; i < W*H; i++) cells[i] = (GetRandomValue(0, 99) < percent);
    generation = 0;
}

// Patterns as strings of rows: # is a live cell
static const char *glider[] = { ".#.", "..#", "###", NULL };
static const char *rpentomino[] = { ".##", "##.", ".#.", NULL };
static const char *spaceship[] = { ".####", "#...#", "....#", "#..#.", NULL };

static void Stamp(const char **rows, int cx, int cy, bool flip)
{
    for (int y = 0; rows[y]; y++)
        for (int x = 0; rows[y][x]; x++)
            if (rows[y][x] == '#')
            {
                int px = (cx + (flip? -x : x) + W)%W, py = (cy + y + H)%H;
                cells[py*W + px] = 1;
            }
}

static int Population(void) { int n = 0; for (int i = 0; i < W*H; i++) n += cells[i]; return n; }

static void Step(void)
{
    for (int y = 0; y < H; y++)
        for (int x = 0; x < W; x++)
        {
            int n = 0, xl = (x + W - 1)%W, xr = (x + 1)%W, yu = (y + H - 1)%H, yd = (y + 1)%H;     // The world wraps around
            n += cells[yu*W + xl] + cells[yu*W + x] + cells[yu*W + xr] + cells[y*W + xl] + cells[y*W + xr] + cells[yd*W + xl] + cells[yd*W + x] + cells[yd*W + xr];
            int i = y*W + x;
            next[i] = cells[i]? (n == 2 || n == 3) : (n == 3);
        }
    for (int i = 0; i < W*H; i++)
    {
        age[i] = next[i]? (unsigned char)((age[i] < 250)? age[i] + 1 : 250) : 0;
        cells[i] = next[i];
    }
    generation++;
}

static void Paint(void)
{
    for (int i = 0; i < W*H; i++)
    {
        heat[i] = cells[i]? 255 : (unsigned char)(heat[i]*0.86f);
        if (cells[i]) pixels[i] = ColorFromHSV(190.0f + age[i]*1.1f, 0.55f + age[i]/600.0f, 1.0f);
        else
        {
            float h = heat[i]/255.0f;
            pixels[i] = (Color){ (unsigned char)(10 + 70*h*h), (unsigned char)(12 + 30*h*h), (unsigned char)(24 + 120*h*h), 255 };
        }
    }
    UpdateTexture(texture, pixels);
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    Vector2 mouse = GetMousePosition();
    int mx = (int)(mouse.x/CELL), my = (int)(mouse.y/CELL);

    if (preview)
    {
        injectTimer += dt;
        if (injectTimer > 2.5f) { injectTimer = 0; Stamp(rpentomino, GetRandomValue(10, W - 10), GetRandomValue(10, H - 10), false); Stamp(glider, GetRandomValue(10, W - 10), GetRandomValue(10, H - 10), GetRandomValue(0, 1)); }
        if (Population() < 150 || generation > 900) Seed(22);
    }
    else
    {
        bool left = IsMouseButtonDown(MOUSE_BUTTON_LEFT), right = IsMouseButtonDown(MOUSE_BUTTON_RIGHT);
        if ((left || right) && mx >= 0 && mx < W && my >= 0 && my < H)
        {
            Vector2 d = Vector2Scale(GetMouseDelta(), 1.0f/CELL);
            int steps = (int)fmaxf(1.0f, fmaxf(fabsf(d.x), fabsf(d.y)));
            for (int s = 0; s <= steps; s++)            // Fill the gaps between frames
            {
                int cx = (int)(mx - d.x*s/steps), cy = (int)(my - d.y*s/steps);
                for (int oy = -1; oy <= 1; oy++) for (int ox = -1; ox <= 1; ox++)
                {
                    int px = cx + ox, py = cy + oy;
                    if (px >= 0 && px < W && py >= 0 && py < H && (left? GetRandomValue(0, 2) > 0 : true)) cells[py*W + px] = left? 1 : 0;
                }
            }
        }
        if (IsKeyPressed(KEY_SPACE)) paused = !paused;
        if (IsKeyPressed(KEY_R)) Seed(25);
        if (IsKeyPressed(KEY_C)) Seed(0);
        if (IsKeyPressed(KEY_ONE)) Stamp(glider, mx, my, false);
        if (IsKeyPressed(KEY_TWO)) Stamp(rpentomino, mx, my, false);
        if (IsKeyPressed(KEY_THREE)) Stamp(spaceship, mx, my, false);
        if (IsKeyPressed(KEY_EQUAL) || IsKeyPressed(KEY_KP_ADD)) stepsPerSecond = fminf(stepsPerSecond*1.5f, 60.0f);
        if (IsKeyPressed(KEY_MINUS) || IsKeyPressed(KEY_KP_SUBTRACT)) stepsPerSecond = fmaxf(stepsPerSecond/1.5f, 2.0f);
    }

    stepTimer += dt;
    if (!paused && stepTimer >= 1.0f/stepsPerSecond) { stepTimer = 0.0f; Step(); }
    Paint();

    BeginDrawing();
        DrawTexturePro(texture, (Rectangle){ 0, 0, W, H }, (Rectangle){ 0, 1, W*CELL, H*CELL }, (Vector2){ 0, 0 }, 0, WHITE);
        if (preview) DrawText(TextFormat("generation %d", generation), 14, 12, 28, WHITE);
        else
        {
            DrawRectangle(0, 0, 800, 24, Fade(BLACK, 0.6f));
            DrawText("Draw: left button   Erase: right   Space: pause   R: random   C: clear   1 2 3: glider, R-pentomino, ship   +/-: speed", 8, 4, 14, LIGHTGRAY);
            DrawRectangle(0, SCREEN_HEIGHT - 26, 800, 26, Fade(BLACK, 0.6f));
            DrawText(TextFormat("generation %d    population %d    %.0f steps/s%s", generation, Population(), stepsPerSecond, paused? "    PAUSED" : ""), 8, SCREEN_HEIGHT - 22, 18, RAYWHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: game of life");
    Image img = GenImageColor(W, H, BLACK);
    texture = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureFilter(texture, TEXTURE_FILTER_POINT);
    Seed(22);
    if (!preview) { Stamp(rpentomino, 100, 56, false); Stamp(glider, 30, 30, false); Stamp(spaceship, 150, 80, true); }
    stepsPerSecond = preview? 14.0f : 15.0f;

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadTexture(texture);
    CloseWindow();
    return 0;
}
