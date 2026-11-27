// Heightmap terrain: a Perlin island meshed with GenMeshHeightmap, coloured by a ramp texture made from the same image
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define RES 128
#define SPAN 56.0f
#define PEAK 11.0f

static bool preview = false;
static Camera3D camera = { 0 };
static Model terrain = { 0 };
static Texture2D ramp = { 0 };
static float heights[RES*RES];
static int seed = 0;
static float waterLevel = 0.3f;     // fraction of PEAK
static float orbit = 0.0f;
static float switchTimer = 0.0f;

static Color Mix(Color a, Color b, float t)
{
    return (Color){ (unsigned char)Lerp(a.r, b.r, t), (unsigned char)Lerp(a.g, b.g, t), (unsigned char)Lerp(a.b, b.b, t), 255 };
}

// Colour for a height fraction: deep water floor, sand, grass, rock, snow
static Color RampColor(float h)
{
    if (h < 0.26f) return Mix((Color){ 20, 60, 100, 255 }, (Color){ 60, 120, 140, 255 }, h/0.26f);
    if (h < 0.34f) return (Color){ 226, 208, 150, 255 };
    if (h < 0.55f) return Mix((Color){ 70, 140, 64, 255 }, (Color){ 40, 95, 50, 255 }, (h - 0.34f)/0.21f);
    if (h < 0.78f) return Mix((Color){ 110, 100, 92, 255 }, (Color){ 150, 142, 136, 255 }, (h - 0.55f)/0.23f);
    return Mix((Color){ 225, 230, 238, 255 }, WHITE, (h - 0.78f)/0.22f);
}

static void BuildTerrain(void)
{
    if (terrain.meshCount > 0) UnloadModel(terrain);
    if (ramp.id > 0) UnloadTexture(ramp);

    // Perlin noise, stretched to the full range and pulled into an island by a radial mask
    Image noise = GenImagePerlinNoise(RES, RES, seed*37, seed*61, 5.0f);
    Color *px = LoadImageColors(noise);
    float lo = 255, hi = 0;
    for (int i = 0; i < RES*RES; i++) { if (px[i].r < lo) lo = px[i].r; if (px[i].r > hi) hi = px[i].r; }
    for (int y = 0; y < RES; y++)
    {
        for (int x = 0; x < RES; x++)
        {
            float v = (px[y*RES + x].r - lo)/(hi - lo);
            float d = Vector2Length((Vector2){ x/(RES - 1.0f)*2.0f - 1.0f, y/(RES - 1.0f)*2.0f - 1.0f });
            float mask = 1.0f - Clamp((d - 0.45f)/0.5f, 0.0f, 1.0f);
            float h = Clamp(powf(v, 1.3f)*(0.25f + 0.75f*mask) + 0.35f*mask - 0.2f, 0.0f, 1.0f);
            heights[y*RES + x] = h;
            unsigned char g = (unsigned char)(h*255.0f);
            ImageDrawPixel(&noise, x, y, (Color){ g, g, g, 255 });
        }
    }
    UnloadImageColors(px);

    // The colour ramp texture: same pixels, mapped through RampColor and shaded by slope
    Image colors = GenImageColor(RES, RES, BLACK);
    for (int y = 0; y < RES; y++)
    {
        for (int x = 0; x < RES; x++)
        {
            float h = heights[y*RES + x];
            float west = heights[y*RES + (x > 0 ? x - 1 : x)], east = heights[y*RES + (x < RES - 1 ? x + 1 : x)];
            float shade = Clamp(1.0f + (west - east)*14.0f, 0.55f, 1.35f);
            Color c = RampColor(h);
            ImageDrawPixel(&colors, x, y, (Color){ (unsigned char)Clamp(c.r*shade, 0, 255), (unsigned char)Clamp(c.g*shade, 0, 255),
                                                  (unsigned char)Clamp(c.b*shade, 0, 255), 255 });
        }
    }
    ramp = LoadTextureFromImage(colors);
    SetTextureFilter(ramp, TEXTURE_FILTER_BILINEAR);

    terrain = LoadModelFromMesh(GenMeshHeightmap(noise, (Vector3){ SPAN, PEAK, SPAN }));
    terrain.materials[0].maps[MATERIAL_MAP_DIFFUSE].texture = ramp;
    UnloadImage(noise);
    UnloadImage(colors);
}

static float GroundAt(float x, float z)
{
    int ix = (int)Clamp((x/SPAN + 0.5f)*(RES - 1), 0, RES - 1), iz = (int)Clamp((z/SPAN + 0.5f)*(RES - 1), 0, RES - 1);
    return heights[iz*RES + ix]*PEAK;
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    float t = (float)GetTime();

    if (preview)
    {
        orbit += dt*0.22f;
        camera.position = (Vector3){ 30.0f*sinf(orbit), 16.0f + 3.0f*sinf(t*0.5f), 30.0f*cosf(orbit) };
        camera.target = (Vector3){ 0, 2.5f, 0 };
        switchTimer += dt;
        if (switchTimer > 12.0f) { switchTimer = 0; seed++; BuildTerrain(); }
    }
    else
    {
        float speed = (IsKeyDown(KEY_LEFT_SHIFT) ? 24.0f : 10.0f)*dt;
        Vector3 move = { (IsKeyDown(KEY_W) - IsKeyDown(KEY_S))*speed, (IsKeyDown(KEY_D) - IsKeyDown(KEY_A))*speed,
                         (IsKeyDown(KEY_E) - IsKeyDown(KEY_Q))*speed };
        Vector3 look = { 0 };
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { Vector2 d = GetMouseDelta(); look = (Vector3){ d.x*0.2f, d.y*0.2f, 0 }; }
        UpdateCameraPro(&camera, move, look, 0.0f);
        float floor = fmaxf(GroundAt(camera.position.x, camera.position.z), waterLevel*PEAK) + 1.0f;
        if (camera.position.y < floor) { camera.target.y += floor - camera.position.y; camera.position.y = floor; }
        if (IsKeyDown(KEY_UP)) waterLevel = Clamp(waterLevel + dt*0.15f, 0.05f, 0.6f);
        if (IsKeyDown(KEY_DOWN)) waterLevel = Clamp(waterLevel - dt*0.15f, 0.05f, 0.6f);
        if (IsKeyPressed(KEY_R)) { seed++; BuildTerrain(); }
    }

    float level = waterLevel*PEAK + 0.12f*sinf(t*1.3f);
    BeginDrawing();
        ClearBackground((Color){ 150, 190, 225, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 70, 120, 200, 255 }, (Color){ 200, 225, 240, 255 });
        BeginMode3D(camera);
            DrawModel(terrain, (Vector3){ -SPAN/2, 0, -SPAN/2 }, 1.0f, WHITE);
            DrawPlane((Vector3){ 0, level, 0 }, (Vector2){ 400.0f, 400.0f }, Fade((Color){ 40, 130, 200, 255 }, 0.55f));
            DrawPlane((Vector3){ 0, level + 0.05f, 0 }, (Vector2){ 400.0f, 400.0f }, Fade((Color){ 140, 210, 240, 255 }, 0.12f + 0.08f*sinf(t*2.0f)));
        EndMode3D();
        if (!preview)
        {
            DrawText("WASD fly, Q/E down/up, Shift fast, drag to look", 12, 10, 20, WHITE);
            DrawText(TextFormat("Up/Down water level %.1f   R new island", level), 12, 34, 20, WHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: heightmap terrain");

    camera.position = (Vector3){ 0.0f, 14.0f, 30.0f };
    camera.target = (Vector3){ 0.0f, 3.0f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 55.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    BuildTerrain();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadModel(terrain);
    UnloadTexture(ramp);
    CloseWindow();
    return 0;
}
