// Raycaster: a pseudo-3D maze drawn as one textured DrawTexturePro column per ray
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <stddef.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAP_W 16
#define MAP_H 16
#define COLUMN 2                // Pixels per ray
#define TEX 64

static const char *maze[MAP_H] = {
    "################",
    "#......#.......#",
    "#.####.#.#####.#",
    "#.#....2.#...#.#",
    "#.#.####.#.#.#.#",
    "#...#..#...#...#",
    "###.#.##.###.###",
    "#...#....#.....#",
    "#.#######.####.#",
    "#.......#......#",
    "#.#####.#.####.#",
    "#.#...#.#....#.#",
    "#.#.#.#.####.#.#",
    "#...#........#.#",
    "#.#####.####...#",
    "################",
};

static Texture2D walls;         // Two 64x64 wall textures side by side: brick, then stone
static Vector2 pos = { 1.5f, 1.5f };
static float heading = 0.0f;
static float stuckTimer = 0.0f, turnBias = 1.0f;
static Vector2 lastCheck = { 1.5f, 1.5f };
static bool preview = false;

static Image PaintWalls(void)
{
    Image img = GenImageColor(TEX*2, TEX, (Color){ 60, 50, 46, 255 });
    for (int row = 0; row < 8; row++)           // Bricks: staggered rows of 28x6 blocks over a mortar background
        for (int b = -1; b < 3; b++)
        {
            int x = b*32 + (row%2)*16, y = row*8;
            Color c = (Color){ (unsigned char)GetRandomValue(150, 190), (unsigned char)GetRandomValue(65, 85), (unsigned char)GetRandomValue(50, 65), 255 };
            ImageDrawRectangle(&img, x + 1, y + 1, 30, 6, c);
            ImageDrawRectangle(&img, x + 1, y + 1, 30, 1, ColorBrightness(c, 0.25f));
            ImageDrawRectangle(&img, x + 1, y + 6, 30, 1, ColorBrightness(c, -0.25f));
            for (int s = 0; s < 14; s++) ImageDrawPixel(&img, x + 1 + GetRandomValue(0, 29), y + 1 + GetRandomValue(0, 5), ColorBrightness(c, (float)GetRandomValue(-20, 15)/100.0f));
        }
    ImageDrawRectangle(&img, TEX, 0, TEX, TEX, (Color){ 90, 92, 100, 255 });
    for (int row = 0; row < 4; row++)           // Stone: big blocks with moss
        for (int col = 0; col < 2; col++)
        {
            unsigned char g = (unsigned char)GetRandomValue(120, 160);
            ImageDrawRectangle(&img, TEX + col*32 + 1, row*16 + 1, 30, 14, (Color){ g, (unsigned char)(g + 4), (unsigned char)(g + 12), 255 });
        }
    for (int s = 0; s < 120; s++) ImageDrawPixel(&img, TEX + GetRandomValue(0, 63), GetRandomValue(0, 63), (Color){ 60, (unsigned char)GetRandomValue(110, 150), 70, 255 });
    return img;
}

static bool Solid(float x, float y)
{
    int mx = (int)x, my = (int)y;
    return mx < 0 || my < 0 || mx >= MAP_W || my >= MAP_H || maze[my][mx] != '.';
}

// DDA ray march: distance to the first wall, which wall type, which side was hit, and where along it
static float Cast(Vector2 origin, Vector2 dir, int *type, bool *vertical, float *wallX)
{
    int mx = (int)origin.x, my = (int)origin.y;
    float dx = (dir.x == 0)? 1e30f : fabsf(1.0f/dir.x), dy = (dir.y == 0)? 1e30f : fabsf(1.0f/dir.y);
    int sx = (dir.x < 0)? -1 : 1, sy = (dir.y < 0)? -1 : 1;
    float sideX = (dir.x < 0)? (origin.x - mx)*dx : (mx + 1.0f - origin.x)*dx;
    float sideY = (dir.y < 0)? (origin.y - my)*dy : (my + 1.0f - origin.y)*dy;
    bool hitVertical = false;
    for (int i = 0; i < 64; i++)
    {
        if (sideX < sideY) { sideX += dx; mx += sx; hitVertical = true; }
        else { sideY += dy; my += sy; hitVertical = false; }
        if (mx < 0 || my < 0 || mx >= MAP_W || my >= MAP_H || maze[my][mx] != '.') break;
    }
    float dist = hitVertical? sideX - dx : sideY - dy;
    float hit = hitVertical? origin.y + dist*dir.y : origin.x + dist*dir.x;
    if (type) *type = (mx >= 0 && my >= 0 && mx < MAP_W && my < MAP_H && maze[my][mx] == '2')? 1 : 0;
    if (vertical) *vertical = hitVertical;
    if (wallX) *wallX = hit - floorf(hit);
    return dist;
}

static float Look(float offset)            // Free distance in a direction relative to the heading
{
    float a = heading + offset;
    return Cast(pos, (Vector2){ cosf(a), sinf(a) }, NULL, NULL, NULL);
}

static void Walk(float forward, float strafe, float turn, float dt)
{
    heading += turn*dt;
    Vector2 f = { cosf(heading), sinf(heading) }, r = { -sinf(heading), cosf(heading) };
    Vector2 step = Vector2Add(Vector2Scale(f, forward*dt), Vector2Scale(r, strafe*dt));
    float m = 0.2f;                                         // Keep a margin from walls, sliding along them
    if (!Solid(pos.x + step.x + copysignf(m, step.x), pos.y)) pos.x += step.x;
    if (!Solid(pos.x, pos.y + step.y + copysignf(m, step.y))) pos.y += step.y;
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime(), t = (float)GetTime();
    if (preview)
    {
        // Autopilot: head for open space, turn away from walls, reverse out of dead ends
        float ahead = Look(0), left = Look(-0.9f), right = Look(0.9f);
        float steer = (right > left)? 1.0f : -1.0f;
        float want = (ahead < 1.6f)? 2.4f*steer*turnBias : 0.6f*(right - left > 0? 1 : -1)*fminf(fabsf(right - left), 1.0f) + 0.25f*sinf(t*0.8f);
        Walk(fminf(ahead - 0.4f, 2.0f)*1.2f, 0.0f, want, dt);
        stuckTimer += dt;
        if (stuckTimer > 2.0f)
        {
            if (Vector2Distance(pos, lastCheck) < 0.6f) { heading += PI*0.8f; turnBias = -turnBias; }
            lastCheck = pos; stuckTimer = 0.0f;
        }
    }
    else
    {
        float run = IsKeyDown(KEY_LEFT_SHIFT)? 1.8f : 1.0f;
        float fwd = (float)(IsKeyDown(KEY_UP) || IsKeyDown(KEY_W)) - (float)(IsKeyDown(KEY_DOWN) || IsKeyDown(KEY_S));
        float side = (float)IsKeyDown(KEY_E) - (float)IsKeyDown(KEY_Q);
        float turn = (float)(IsKeyDown(KEY_RIGHT) || IsKeyDown(KEY_D)) - (float)(IsKeyDown(KEY_LEFT) || IsKeyDown(KEY_A));
        Walk(fwd*2.6f*run, side*2.0f*run, turn*2.4f, dt);
    }

    BeginDrawing();
        ClearBackground(BLACK);
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT/2, (Color){ 40, 46, 70, 255 }, (Color){ 10, 10, 16, 255 });
        DrawRectangleGradientV(0, SCREEN_HEIGHT/2, SCREEN_WIDTH, SCREEN_HEIGHT/2, (Color){ 14, 12, 14, 255 }, (Color){ 80, 62, 50, 255 });

        Vector2 dir = { cosf(heading), sinf(heading) };
        Vector2 plane = { -dir.y*0.66f, dir.x*0.66f };       // Camera plane: its length sets the field of view
        float flicker = 0.93f + 0.07f*sinf(t*13.0f)*sinf(t*7.3f);
        for (int i = 0; i < SCREEN_WIDTH/COLUMN; i++)
        {
            float camX = 2.0f*i/(SCREEN_WIDTH/COLUMN) - 1.0f;
            Vector2 ray = { dir.x + plane.x*camX, dir.y + plane.y*camX };
            int type; bool vertical; float wx;
            float dist = fmaxf(Cast(pos, ray, &type, &vertical, &wx), 0.05f);      // Perpendicular distance: no fisheye
            int texX = (int)(wx*TEX);
            if ((vertical && ray.x > 0) || (!vertical && ray.y < 0)) texX = TEX - 1 - texX;
            float h = SCREEN_HEIGHT*0.95f/dist;
            float b = Clamp(1.5f/(1.0f + dist*0.55f), 0.08f, 1.0f)*flicker*(vertical? 1.0f : 0.72f);
            Color tint = { (unsigned char)(255*b), (unsigned char)(240*b), (unsigned char)(215*b), 255 };
            DrawTexturePro(walls, (Rectangle){ (float)(type*TEX + texX), 0, 1, TEX }, (Rectangle){ (float)i*COLUMN, SCREEN_HEIGHT/2.0f - h/2, COLUMN, h }, (Vector2){ 0, 0 }, 0, tint);
        }

        // Minimap
        int cell = 7, mx0 = SCREEN_WIDTH - MAP_W*cell - 10, my0 = 10;
        DrawRectangle(mx0 - 4, my0 - 4, MAP_W*cell + 8, MAP_H*cell + 8, Fade(BLACK, 0.65f));
        for (int y = 0; y < MAP_H; y++) for (int x = 0; x < MAP_W; x++)
            if (maze[y][x] != '.') DrawRectangle(mx0 + x*cell, my0 + y*cell, cell, cell, (maze[y][x] == '2')? (Color){ 140, 145, 160, 255 } : (Color){ 170, 80, 60, 255 });
        Vector2 p = { mx0 + pos.x*cell, my0 + pos.y*cell };
        DrawTriangle(p, Vector2Add(p, Vector2Scale((Vector2){ dir.x + plane.x, dir.y + plane.y }, 16)), Vector2Add(p, Vector2Scale((Vector2){ dir.x - plane.x, dir.y - plane.y }, 16)), Fade(YELLOW, 0.35f));
        DrawCircleV(p, 3, YELLOW);
        if (!preview) DrawText("W/S or Up/Down: walk    A/D or Left/Right: turn    Q/E: strafe    Shift: run", 12, SCREEN_HEIGHT - 26, 18, RAYWHITE);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: raycaster");
    Image img = PaintWalls();
    walls = LoadTextureFromImage(img);
    SetTextureFilter(walls, TEXTURE_FILTER_POINT);
    UnloadImage(img);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadTexture(walls);
    CloseWindow();
    return 0;
}
