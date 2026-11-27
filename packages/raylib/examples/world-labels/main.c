// World-space labels: name tags on a little 3D town, placed with GetWorldToScreen and faded by distance and cover
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <stdlib.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_BUILDINGS 28
#define FADE_NEAR 18.0f
#define FADE_FAR 42.0f

typedef struct { Vector3 center; Vector3 size; Color color; char name[24]; BoundingBox box; } Building;
typedef struct { int index; float dist, alpha; Vector2 at; bool hidden; } Tag;

static bool preview = false;            // Gallery card: the camera orbits by itself
static Building town[MAX_BUILDINGS];
static int townCount = 0;
static Camera3D camera = { 0 };
static float yaw = 0.6f, pitch = 0.55f, distance = 32.0f;
static const char *prefixes[] = { "Old", "Moss", "Fern", "Lantern", "Copper", "Hollow", "Tide", "Pine", "Salt", "Ember", "Wren", "Cinder" };
static const char *suffixes[] = { "Mill", "Hall", "Bakery", "Tower", "Inn", "Forge", "Library", "Market", "Chapel", "Clinic" };

static void BuildTown(void)
{
    SetRandomSeed(11);
    for (int gx = -3; gx <= 3; gx++)
        for (int gz = -2; gz <= 2; gz++)
        {
            if ((gx == 0 && gz == 0) || GetRandomValue(0, 5) == 0 || townCount == MAX_BUILDINGS) continue;
            Building *b = &town[townCount++];
            float w = GetRandomValue(18, 32)/10.0f, d = GetRandomValue(18, 32)/10.0f, h = GetRandomValue(12, 56)/10.0f;
            b->center = (Vector3){ gx*6.0f + GetRandomValue(-4, 4)/10.0f, h/2.0f, gz*6.0f + GetRandomValue(-4, 4)/10.0f };
            b->size = (Vector3){ w, h, d };
            b->color = ColorFromHSV((float)GetRandomValue(0, 359), 0.35f, 0.9f);
            b->box = (BoundingBox){ Vector3Subtract(b->center, Vector3Scale(b->size, 0.5f)), Vector3Add(b->center, Vector3Scale(b->size, 0.5f)) };
            TextCopy(b->name, TextFormat("%s %s", prefixes[GetRandomValue(0, 11)], suffixes[GetRandomValue(0, 9)]));
        }
}

static int CompareTags(const void *a, const void *b)
{
    float d = ((const Tag *)b)->dist - ((const Tag *)a)->dist;     // Far first, so near tags sit on top
    return (d > 0) - (d < 0);
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.1f);
    if (preview) { yaw += dt*0.22f; pitch = 0.5f + 0.12f*sinf((float)GetTime()*0.35f); distance = 30.0f + 6.0f*sinf((float)GetTime()*0.2f); }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { Vector2 d = GetMouseDelta(); yaw -= d.x*0.006f; pitch = Clamp(pitch + d.y*0.006f, 0.08f, 1.45f); }
        distance = Clamp(distance - GetMouseWheelMove()*2.0f, 6.0f, 50.0f);
        if (IsKeyDown(KEY_LEFT)) yaw -= dt*1.2f;
        if (IsKeyDown(KEY_RIGHT)) yaw += dt*1.2f;
        if (IsKeyDown(KEY_UP)) distance = fmaxf(distance - dt*14.0f, 6.0f);
        if (IsKeyDown(KEY_DOWN)) distance = fminf(distance + dt*14.0f, 50.0f);
    }
    camera.position = (Vector3){ sinf(yaw)*cosf(pitch)*distance, sinf(pitch)*distance, cosf(yaw)*cosf(pitch)*distance };
    camera.target = (Vector3){ 0.0f, 1.5f, 0.0f };

    // Place a tag over every building: skip what is behind the camera, dim what a building covers
    Vector3 forward = Vector3Normalize(Vector3Subtract(camera.target, camera.position));
    Tag tags[MAX_BUILDINGS]; int tagCount = 0;
    for (int i = 0; i < townCount; i++)
    {
        Vector3 anchor = Vector3Add(town[i].center, (Vector3){ 0.0f, town[i].size.y/2.0f + 0.9f, 0.0f });
        Vector3 toAnchor = Vector3Subtract(anchor, camera.position);
        if (Vector3DotProduct(toAnchor, forward) <= 0.1f) continue;      // Behind: the projection would mirror it
        Tag t = { i, Vector3Length(toAnchor), 0.0f, GetWorldToScreen(anchor, camera), false };
        t.alpha = 1.0f - Clamp((t.dist - FADE_NEAR)/(FADE_FAR - FADE_NEAR), 0.0f, 1.0f);
        if (t.alpha <= 0.02f || t.at.x < -100 || t.at.x > SCREEN_WIDTH + 100 || t.at.y < -20 || t.at.y > SCREEN_HEIGHT + 20) continue;
        Ray ray = { camera.position, Vector3Normalize(toAnchor) };
        for (int j = 0; j < townCount && !t.hidden; j++)
        {
            if (j == i) continue;
            RayCollision hit = GetRayCollisionBox(ray, town[j].box);
            if (hit.hit && hit.distance < t.dist - 0.5f) t.hidden = true;
        }
        tags[tagCount++] = t;
    }
    qsort(tags, (size_t)tagCount, sizeof(Tag), CompareTags);

    BeginDrawing();
        ClearBackground((Color){ 150, 190, 230, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 90, 130, 200, 255 }, (Color){ 235, 214, 190, 255 });
        BeginMode3D(camera);
            DrawPlane((Vector3){ 0, 0, 0 }, (Vector2){ 70, 70 }, (Color){ 96, 128, 98, 255 });
            for (int i = -3; i <= 2; i++) DrawCubeV((Vector3){ i*6.0f + 3.0f, 0.02f, 0.0f }, (Vector3){ 1.6f, 0.04f, 36.0f }, (Color){ 74, 76, 86, 255 });
            for (int i = -2; i <= 1; i++) DrawCubeV((Vector3){ 0.0f, 0.03f, i*6.0f + 3.0f }, (Vector3){ 44.0f, 0.04f, 1.6f }, (Color){ 74, 76, 86, 255 });
            for (int i = 0; i < townCount; i++)
            {
                DrawCubeV(town[i].center, town[i].size, town[i].color);
                DrawCubeV((Vector3){ town[i].center.x, town[i].size.y + 0.1f, town[i].center.z }, (Vector3){ town[i].size.x + 0.3f, 0.2f, town[i].size.z + 0.3f }, ColorBrightness(town[i].color, -0.35f));
                DrawCubeWiresV(town[i].center, town[i].size, Fade(BLACK, 0.35f));
            }
            DrawCylinder((Vector3){ 0, 0, 0 }, 0.4f, 0.4f, 1.0f, 12, GRAY);                   // The fountain in the square
            DrawSphere((Vector3){ 0, 1.3f, 0 }, 0.5f, SKYBLUE);
        EndMode3D();

        Vector2 mouse = GetMousePosition();
        int hover = -1;
        for (int k = 0; k < tagCount; k++)
        {
            Tag *t = &tags[k];
            float scale = Remap(t->dist, 8.0f, 40.0f, 1.25f, 0.8f);
            int size = (int)Clamp(20.0f*scale, 18.0f, 26.0f);
            int w = MeasureText(town[t->index].name, size) + 16;
            float a = t->alpha*(t->hidden? 0.3f : 1.0f);
            Rectangle r = { t->at.x - w/2.0f, t->at.y - size - 12.0f, (float)w, size + 8.0f };
            DrawLineEx(t->at, (Vector2){ t->at.x, r.y + r.height }, 2.0f, Fade(WHITE, a));
            DrawRectangleRounded(r, 0.4f, 6, Fade((Color){ 20, 24, 40, 255 }, 0.85f*a));
            DrawText(town[t->index].name, (int)r.x + 8, (int)r.y + 4, size, Fade(t->hidden? LIGHTGRAY : RAYWHITE, a));
            if (!preview && !t->hidden && CheckCollisionPointRec(mouse, r)) hover = k;
        }
        if (hover >= 0)
        {
            Tag *t = &tags[hover]; Building *b = &town[t->index];
            DrawText(TextFormat("%s: %.1f m tall, %.1f m away", b->name, b->size.y, t->dist), 20, SCREEN_HEIGHT - 34, 20, GOLD);
        }
        if (!preview)
        {
            DrawText("Drag: orbit   Wheel or Up/Down: zoom   Left/Right: turn", 20, 20, 20, LIGHTGRAY);
            DrawText(TextFormat("%d of %d tags shown", tagCount, townCount), SCREEN_WIDTH - 190, SCREEN_HEIGHT - 34, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: world-space labels");
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 50.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    BuildTown();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
