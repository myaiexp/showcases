// Water ripples: a CPU wave heightfield refracts a koi pond through a fragment shader
#include "raylib.h"
#include <stddef.h>
#include "raymath.h"
#include "rlgl.h"
#include "ripples.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define KOI_COUNT 5
#define STEPS_PER_SECOND 80.0f

typedef struct Koi {
    Vector2 position;
    float heading;
    float speed;
    float phase;
    Color color;
    Color spot;
} Koi;

static bool preview = false;
static Shader shader = { 0 };
static Texture2D tiles, heightmap;
static RenderTexture2D floorRT;
static Color heightPixels[GRID_W*GRID_H];
static int heightLoc;
static Koi koi[KOI_COUNT];
static Vector2 food = { 0 };
static float foodTimer = 0.0f;
static float stepClock = 0.0f, rainClock = 0.0f;
static bool rain = true;            // A gentle shower from the start, so the water is never still

static float Rand(float lo, float hi) { return lo + (hi - lo)*GetRandomValue(0, 10000)/10000.0f; }

static void Drop(Vector2 screen, float radius, float depth)
{
    RipplesDrop(screen.x/SCREEN_WIDTH*GRID_W, screen.y/SCREEN_HEIGHT*GRID_H, radius, depth);
}

static void UpdateKoi(Koi *k, float dt)
{
    // Wander on a slow sine, or swim to where the water was last disturbed
    float want = k->heading + 0.9f*sinf((float)GetTime()*0.7f + k->phase)*dt;
    if (foodTimer > 0.0f && Vector2Distance(k->position, food) > 40.0f)
    {
        Vector2 to = Vector2Subtract(food, k->position);
        float diff = atan2f(to.y, to.x) - k->heading;
        diff = atan2f(sinf(diff), cosf(diff));
        want = k->heading + Clamp(diff, -2.0f*dt, 2.0f*dt)*2.0f;
    }
    // Turn away from the walls
    Vector2 c = Vector2Subtract((Vector2){ SCREEN_WIDTH/2.0f, SCREEN_HEIGHT/2.0f }, k->position);
    if (fabsf(k->position.x - SCREEN_WIDTH/2.0f) > 330.0f || fabsf(k->position.y - SCREEN_HEIGHT/2.0f) > 170.0f)
    {
        float diff = atan2f(c.y, c.x) - k->heading;
        want = k->heading + atan2f(sinf(diff), cosf(diff))*2.5f*dt;
    }
    k->heading = want;
    k->position.x += cosf(k->heading)*k->speed*dt;
    k->position.y += sinf(k->heading)*k->speed*dt;
    k->phase += dt*k->speed*0.06f;
    if (GetRandomValue(0, 1000) < 6) Drop(k->position, 2.2f, 0.12f);     // A swimming fish stirs the surface
}

static void DrawKoi(const Koi *k)
{
    Vector2 dir = { cosf(k->heading), sinf(k->heading) };
    Vector2 side = { -dir.y, dir.x };
    const float radii[5] = { 14.0f, 16.0f, 13.0f, 10.0f, 7.0f };
    Vector2 p[5];
    for (int i = 0; i < 5; i++)
    {
        float sway = sinf(k->phase*4.0f - i*0.9f)*(1.0f + i*1.8f);
        p[i] = Vector2Add(Vector2Subtract(k->position, Vector2Scale(dir, i*9.0f)), Vector2Scale(side, sway));
    }
    Vector2 tailDir = Vector2Normalize(Vector2Subtract(p[4], p[3]));
    Vector2 tailTip = Vector2Add(p[4], Vector2Scale(tailDir, 26.0f));
    Vector2 tailSide = (Vector2){ -tailDir.y, tailDir.x };
    DrawTriangle(Vector2Add(p[4], Vector2Scale(tailSide, -9.0f)), Vector2Add(tailTip, Vector2Scale(tailSide, 3.0f)), p[4], Fade(k->color, 0.85f));
    DrawTriangle(p[4], Vector2Add(tailTip, Vector2Scale(tailSide, -3.0f)), Vector2Add(p[4], Vector2Scale(tailSide, 9.0f)), Fade(k->color, 0.85f));
    DrawTriangle(Vector2Add(p[1], Vector2Scale(side, 11.0f)), Vector2Add(Vector2Add(p[2], Vector2Scale(side, 20.0f)), Vector2Scale(dir, -6.0f)), p[2], Fade(k->color, 0.8f));
    DrawTriangle(p[2], Vector2Add(Vector2Add(p[2], Vector2Scale(side, -20.0f)), Vector2Scale(dir, -6.0f)), Vector2Add(p[1], Vector2Scale(side, -11.0f)), Fade(k->color, 0.8f));
    for (int i = 4; i >= 0; i--) DrawCircleV(p[i], radii[i], k->color);
    DrawCircleV(Vector2Add(p[1], Vector2Scale(side, 4.0f)), 7.0f, k->spot);
    DrawCircleV(Vector2Add(p[2], Vector2Scale(side, -4.0f)), 5.0f, k->spot);
}

// The pool floor: tiles, stones and lily pads, plus the fish, drawn fresh every frame
static void DrawFloor(void)
{
    BeginTextureMode(floorRT);
        DrawTexture(tiles, 0, 0, WHITE);
        const Vector2 pads[4] = { { 150, 90 }, { 640, 330 }, { 690, 80 }, { 110, 360 } };
        for (int i = 0; i < 4; i++)
        {
            DrawCircleV(Vector2Add(pads[i], (Vector2){ 6, 8 }), 38.0f, (Color){ 5, 30, 50, 120 });
            DrawCircleSector(pads[i], 38.0f, 20.0f + i*70.0f, 340.0f + i*70.0f, 28, (Color){ 60, 150, 80, 255 });
            DrawCircleV(Vector2Add(pads[i], (Vector2){ -4, -4 }), 7.0f, (Color){ 255, 170, 200, 255 });
        }
        for (int i = 0; i < KOI_COUNT; i++) DrawKoi(&koi[i]);
    EndTextureMode();
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.1f);
    Vector2 mouse = GetMousePosition();

    if (preview) rain = true;
    else
    {
        if (IsKeyPressed(KEY_SPACE)) rain = !rain;
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) { Drop(mouse, 5.0f, 1.4f); food = mouse; foodTimer = 4.0f; }
        else if (IsMouseButtonDown(MOUSE_BUTTON_LEFT) && Vector2Length(GetMouseDelta()) > 3.0f) { Drop(mouse, 3.0f, 0.5f); food = mouse; foodTimer = 4.0f; }
    }
    rainClock += dt;
    if (rain && rainClock > (preview? 0.45f : 0.6f))
    {
        rainClock = 0.0f;
        Drop((Vector2){ Rand(40, 760), Rand(30, 420) }, Rand(3.0f, 5.0f), Rand(0.6f, 1.2f));
    }
    foodTimer -= dt;
    for (int i = 0; i < KOI_COUNT; i++) UpdateKoi(&koi[i], dt);

    stepClock += dt*STEPS_PER_SECOND;
    for (int n = 0; stepClock >= 1.0f && n < 6; n++) { RipplesStep(); stepClock -= 1.0f; }
    if (stepClock > 6.0f) stepClock = 0.0f;
    RipplesPack(heightPixels);
    UpdateTexture(heightmap, heightPixels);
    float t = (float)GetTime();
    SetShaderValue(shader, GetShaderLocation(shader, "time"), &t, SHADER_UNIFORM_FLOAT);

    BeginDrawing();
        DrawFloor();
        ClearBackground(BLACK);
        BeginShaderMode(shader);
            SetShaderValueTexture(shader, heightLoc, heightmap);        // After BeginShaderMode: the sampler binds to the active program
            DrawTextureRec(floorRT.texture, (Rectangle){ 0, 0, SCREEN_WIDTH, -SCREEN_HEIGHT }, (Vector2){ 0, 0 }, WHITE);
        EndShaderMode();
        if (!preview)
        {
            DrawText("Click or drag: make ripples   Space: rain on/off", 12, 10, 20, WHITE);
            DrawText(rain? "Rain: on" : "Rain: off", 12, 34, 20, WHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: water ripples");

    Image img = GenImageChecked(SCREEN_WIDTH, SCREEN_HEIGHT, 50, 50, (Color){ 22, 96, 128, 255 }, (Color){ 30, 124, 156, 255 });
    for (int i = 0; i <= SCREEN_WIDTH; i += 50) ImageDrawRectangle(&img, i - 1, 0, 2, SCREEN_HEIGHT, (Color){ 12, 60, 86, 255 });
    for (int j = 0; j <= SCREEN_HEIGHT; j += 50) ImageDrawRectangle(&img, 0, j - 1, SCREEN_WIDTH, 2, (Color){ 12, 60, 86, 255 });
    for (int r = 60; r <= 180; r += 40) ImageDrawCircleLines(&img, 400, 225, r, (Color){ 230, 200, 120, 255 });
    ImageDrawCircle(&img, 400, 225, 22, (Color){ 230, 200, 120, 255 });
    ImageDrawCircle(&img, 400, 225, 14, (Color){ 22, 96, 128, 255 });
    tiles = LoadTextureFromImage(img);
    UnloadImage(img);

    floorRT = LoadRenderTexture(SCREEN_WIDTH, SCREEN_HEIGHT);
    SetTextureFilter(floorRT.texture, TEXTURE_FILTER_BILINEAR);
    RipplesInit();
    Image hm = GenImageColor(GRID_W, GRID_H, (Color){ 128, 128, 128, 255 });
    heightmap = LoadTextureFromImage(hm);
    UnloadImage(hm);
    SetTextureFilter(heightmap, TEXTURE_FILTER_BILINEAR);

    shader = LoadShader(NULL, "water.fs.glsl");
    heightLoc = GetShaderLocation(shader, "texture1");

    const Color bodies[KOI_COUNT] = { { 255, 130, 40, 255 }, { 250, 245, 235, 255 }, { 255, 190, 60, 255 }, { 240, 90, 50, 255 }, { 255, 225, 200, 255 } };
    const Color spots[KOI_COUNT] = { { 255, 245, 230, 255 }, { 240, 80, 40, 255 }, { 250, 245, 235, 255 }, { 40, 30, 30, 255 }, { 255, 120, 40, 255 } };
    for (int i = 0; i < KOI_COUNT; i++)
        koi[i] = (Koi){ { Rand(150, 650), Rand(100, 350) }, Rand(0, 6.28f), Rand(45, 70), Rand(0, 6.28f), bodies[i], spots[i] };
    if (preview) rain = true;
    else for (int i = 0; i < 4; i++) Drop((Vector2){ Rand(100, 700), Rand(80, 370) }, 4.0f, 1.0f);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadShader(shader);
    UnloadTexture(tiles);
    UnloadTexture(heightmap);
    UnloadRenderTexture(floorRT);
    CloseWindow();
    return 0;
}
