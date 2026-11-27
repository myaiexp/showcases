// 2D lights: point lights and shadow polygons cast from crates, added together into a light texture
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_LIGHTS 9
#define BOX_COUNT 9

typedef struct Light {
    Vector2 home;               // Where it hovers
    Vector2 sway;               // How far it wanders from there
    Vector2 rate;               // How fast, in x and y
    float radius;
    Color color;
    Vector2 position;
} Light;

static bool preview = false;
static RenderTexture2D lightRT, lightMap;      // One light's picture, and all of them added up (half size)
static Texture2D glow, floorTexture;
static Rectangle boxes[BOX_COUNT];
static Light lights[MAX_LIGHTS];
static int lightCount = 0;
static int dragging = -1;
static Vector2 dragOffset;
static const Camera2D halfCam = { .zoom = 0.5f };      // The light textures are half size: draw them with the world at half scale

// Triangles are one-sided: put the vertices in the winding the renderer wants, whichever way round they came
static void DrawTri(Vector2 a, Vector2 b, Vector2 c, Color color)
{
    if (Vector2CrossProduct(Vector2Subtract(b, a), Vector2Subtract(c, a)) > 0.0f) DrawTriangle(a, c, b, color);
    else DrawTriangle(a, b, c, color);
}

// Everything behind one box edge, as seen from the light, is hidden: that is a quad pushed far away from the light
static void DrawShadowOf(Rectangle r, Vector2 lightPos)
{
    Vector2 corners[4] = { { r.x, r.y }, { r.x + r.width, r.y }, { r.x + r.width, r.y + r.height }, { r.x, r.y + r.height } };
    for (int i = 0; i < 4; i++)
    {
        Vector2 a = corners[i], b = corners[(i + 1)%4];
        Vector2 far_a = Vector2Add(a, Vector2Scale(Vector2Normalize(Vector2Subtract(a, lightPos)), 2500.0f));
        Vector2 far_b = Vector2Add(b, Vector2Scale(Vector2Normalize(Vector2Subtract(b, lightPos)), 2500.0f));
        DrawTri(a, b, far_b, BLACK);
        DrawTri(a, far_b, far_a, BLACK);
    }
}

static void AddLight(Vector2 at, float radius, Color color, Vector2 sway, Vector2 rate)
{
    if (lightCount < MAX_LIGHTS) lights[lightCount++] = (Light){ at, sway, rate, radius, color, at };
}

static void UpdateDrawFrame(void)
{
    float t = (float)GetTime();
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        // Autopilot: the cursor light walks a loop, and a crate slides back and forth
        mouse = (Vector2){ 400.0f + 280.0f*sinf(t*0.7f), 225.0f + 150.0f*sinf(t*1.1f) };
        boxes[0].x = 130.0f + 60.0f*sinf(t*0.5f);
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        {
            dragging = -1;
            for (int i = 0; i < BOX_COUNT; i++)
                if (CheckCollisionPointRec(mouse, boxes[i])) { dragging = i; dragOffset = (Vector2){ mouse.x - boxes[i].x, mouse.y - boxes[i].y }; }
            if (dragging < 0 && lightCount < MAX_LIGHTS)
            {
                const Color extra[3] = { { 255, 120, 80, 255 }, { 80, 220, 255, 255 }, { 190, 255, 110, 255 } };
                AddLight(mouse, 260.0f, extra[lightCount%3], (Vector2){ 0, 0 }, (Vector2){ 0, 0 });
            }
        }
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) dragging = -1;
        if (dragging >= 0)
        {
            boxes[dragging].x = Clamp(mouse.x - dragOffset.x, 0.0f, SCREEN_WIDTH - boxes[dragging].width);
            boxes[dragging].y = Clamp(mouse.y - dragOffset.y, 0.0f, SCREEN_HEIGHT - boxes[dragging].height);
        }
        if (IsMouseButtonPressed(MOUSE_BUTTON_RIGHT) && lightCount > 4) lightCount--;      // Light 0 is the cursor's; 1-3 are the starting ones
    }
    for (int i = 1; i < lightCount; i++)
    {
        lights[i].position = (Vector2){ lights[i].home.x + lights[i].sway.x*sinf(t*lights[i].rate.x + i), lights[i].home.y + lights[i].sway.y*cosf(t*lights[i].rate.y + 2*i) };
    }
    lights[0].position = mouse;

    BeginDrawing();
        // Light map: start from dim ambient light, then add every light's own picture
        BeginTextureMode(lightMap);
            ClearBackground((Color){ 22, 22, 34, 255 });
        EndTextureMode();
        for (int i = 0; i < lightCount; i++)
        {
            const Light *l = &lights[i];
            BeginTextureMode(lightRT);
                ClearBackground(BLACK);
                BeginMode2D(halfCam);
                    DrawTexturePro(glow, (Rectangle){ 0, 0, (float)glow.width, (float)glow.height },
                                   (Rectangle){ l->position.x - l->radius, l->position.y - l->radius, l->radius*2.0f, l->radius*2.0f }, (Vector2){ 0, 0 }, 0.0f, l->color);
                    for (int b = 0; b < BOX_COUNT; b++)
                        if (!CheckCollisionPointRec(l->position, boxes[b])) DrawShadowOf(boxes[b], l->position);
                    // The crates themselves are lit from above, by how near the light is
                    for (int b = 0; b < BOX_COUNT; b++)
                    {
                        Vector2 nearest = { Clamp(l->position.x, boxes[b].x, boxes[b].x + boxes[b].width), Clamp(l->position.y, boxes[b].y, boxes[b].y + boxes[b].height) };
                        float k = Clamp(1.0f - Vector2Distance(nearest, l->position)/l->radius, 0.0f, 1.0f);
                        DrawRectangleRec(boxes[b], ColorFromNormalized((Vector4){ l->color.r/255.0f*k*k, l->color.g/255.0f*k*k, l->color.b/255.0f*k*k, 1.0f }));
                    }
                EndMode2D();
            EndTextureMode();
            BeginTextureMode(lightMap);
                BeginBlendMode(BLEND_ADDITIVE);
                    DrawTexturePro(lightRT.texture, (Rectangle){ 0, 0, (float)lightRT.texture.width, -(float)lightRT.texture.height },
                                   (Rectangle){ 0, 0, (float)lightMap.texture.width, (float)lightMap.texture.height }, (Vector2){ 0, 0 }, 0.0f, WHITE);
                EndBlendMode();
            EndTextureMode();
        }

        // The world, then multiplied by the light map, plus a faint additive pass so lights glow
        ClearBackground(BLACK);
        DrawTexture(floorTexture, 0, 0, WHITE);
        for (int i = 0; i < BOX_COUNT; i++)
        {
            Rectangle r = boxes[i];
            DrawRectangleRec(r, (Color){ 200, 150, 100, 255 });
            DrawRectangleLinesEx(r, 4.0f, (Color){ 120, 80, 50, 255 });
            DrawLineEx((Vector2){ r.x + 4, r.y + 4 }, (Vector2){ r.x + r.width - 4, r.y + r.height - 4 }, 3.0f, (Color){ 120, 80, 50, 255 });
            DrawLineEx((Vector2){ r.x + r.width - 4, r.y + 4 }, (Vector2){ r.x + 4, r.y + r.height - 4 }, 3.0f, (Color){ 120, 80, 50, 255 });
        }
        Rectangle src = { 0, 0, (float)lightMap.texture.width, -(float)lightMap.texture.height };
        Rectangle dst = { 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT };
        BeginBlendMode(BLEND_MULTIPLIED);
            DrawTexturePro(lightMap.texture, src, dst, (Vector2){ 0, 0 }, 0.0f, WHITE);
        EndBlendMode();
        BeginBlendMode(BLEND_ADDITIVE);
            DrawTexturePro(lightMap.texture, src, dst, (Vector2){ 0, 0 }, 0.0f, (Color){ 255, 255, 255, 40 });
        EndBlendMode();
        for (int i = 0; i < lightCount; i++) DrawCircleV(lights[i].position, 5.0f, Fade(WHITE, 0.9f));

        if (!preview)
        {
            DrawText("Move: your light   Click the floor: drop a light", 12, 10, 20, WHITE);
            DrawText(TextFormat("Drag a crate   Right-click: remove a light   (%d lights)", lightCount), 12, 34, 20, WHITE);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: 2D lights");

    lightRT = LoadRenderTexture(SCREEN_WIDTH/2, SCREEN_HEIGHT/2);
    lightMap = LoadRenderTexture(SCREEN_WIDTH/2, SCREEN_HEIGHT/2);
    SetTextureFilter(lightRT.texture, TEXTURE_FILTER_BILINEAR);
    SetTextureFilter(lightMap.texture, TEXTURE_FILTER_BILINEAR);

    Image g = GenImageGradientRadial(256, 256, 0.0f, WHITE, BLACK);
    glow = LoadTextureFromImage(g);
    UnloadImage(g);
    Image floorImage = GenImageChecked(SCREEN_WIDTH, SCREEN_HEIGHT, 50, 50, (Color){ 176, 170, 190, 255 }, (Color){ 196, 190, 210, 255 });
    ImageDrawRectangle(&floorImage, 300, 150, 200, 150, (Color){ 150, 60, 70, 255 });
    ImageDrawRectangleLines(&floorImage, 310, 160, 180, 130, (Color){ 230, 200, 150, 255 });
    floorTexture = LoadTextureFromImage(floorImage);
    UnloadImage(floorImage);

    const Rectangle layout[BOX_COUNT] = {
        { 130, 80, 60, 60 }, { 330, 60, 50, 90 }, { 560, 90, 90, 50 }, { 90, 280, 90, 60 }, { 330, 330, 120, 40 },
        { 600, 260, 60, 100 }, { 470, 190, 40, 40 }, { 220, 190, 40, 40 }, { 700, 380, 50, 50 },
    };
    for (int i = 0; i < BOX_COUNT; i++) boxes[i] = layout[i];

    AddLight((Vector2){ 400, 225 }, 330.0f, (Color){ 255, 245, 220, 255 }, (Vector2){ 0, 0 }, (Vector2){ 0, 0 });
    AddLight((Vector2){ 200, 150 }, 280.0f, (Color){ 255, 110, 70, 255 }, (Vector2){ 90, 60 }, (Vector2){ 0.6f, 0.9f });
    AddLight((Vector2){ 600, 300 }, 280.0f, (Color){ 70, 160, 255, 255 }, (Vector2){ 110, 70 }, (Vector2){ 0.8f, 0.5f });
    AddLight((Vector2){ 420, 380 }, 260.0f, (Color){ 120, 255, 130, 255 }, (Vector2){ 150, 30 }, (Vector2){ 0.5f, 1.1f });

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadTexture(glow);
    UnloadTexture(floorTexture);
    UnloadRenderTexture(lightRT);
    UnloadRenderTexture(lightMap);
    CloseWindow();
    return 0;
}
