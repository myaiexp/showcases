// Clockwork: gears, a rocker, a crank-slider and a pendulum, every part placed through rlPushMatrix/rlTranslatef/rlRotatef
#include "raylib.h"
#include "raymath.h"
#include "rlgl.h"
#include "gears.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define GEAR_COUNT 6
#define ESCAPE_TEETH 20
#define BRASS (Color){ 214, 168, 78, 255 }
#define STEEL (Color){ 150, 160, 178, 255 }

typedef struct GearSpec {
    int teeth;
    int parent;             // Index of the gear it meshes with (or shares an axle with); -1 for the escape wheel
    float angle;            // Degrees: direction from the parent's centre to this centre (meshing gears)
    bool sameAxle;          // Turns with the parent, in a different layer
    float z;
    Color color;
    int spokes;
} GearSpec;

static const GearSpec specs[GEAR_COUNT] = {
    { ESCAPE_TEETH, -1, 0, false, 0.0f, STEEL, 5 },
    { 40, 0, 190, false, 0.0f, BRASS, 6 },
    { 14, 1, 0, true, 0.5f, STEEL, 3 },
    { 36, 2, -130, false, 0.5f, BRASS, 6 },
    { 16, 3, 0, true, -0.5f, STEEL, 4 },
    { 24, 4, -20, false, -0.5f, BRASS, 5 },
};
static const Vector2 escapeCentre = { 1.6f, 1.0f };
static const Vector2 pendulumPivot = { 1.6f, 2.5f };

static Vector2 centres[GEAR_COUNT];
static float rotations[GEAR_COUNT];     // Degrees, counter-clockwise
static bool preview = false, paused = false;
static float clockTime = 0, tempo = 1.0f, yaw = 0.0f, pitch = 0.12f, distance = 12.5f;
static float pendulumAngle = 0;
static Camera3D camera = { 0 };

// Place every gear and turn it so teeth meet gaps where a pair touches
static void SolveTrain(float escapeDegrees)
{
    rotations[0] = -escapeDegrees; centres[0] = escapeCentre;
    for (int i = 1; i < GEAR_COUNT; i++)
    {
        const GearSpec *g = &specs[i], *p = &specs[g->parent];
        if (g->sameAxle) { centres[i] = centres[g->parent]; rotations[i] = rotations[g->parent]; continue; }
        float theta = g->angle*DEG2RAD, d = GearRadius(p->teeth) + GearRadius(g->teeth);
        centres[i] = Vector2Add(centres[g->parent], (Vector2){ d*cosf(theta), d*sinf(theta) });
        float parentRot = rotations[g->parent]*DEG2RAD;
        float rot = theta + PI - PI/g->teeth + (theta - parentRot)*p->teeth/g->teeth;
        rotations[i] = rot*RAD2DEG;
    }
}

static void DrawBar(Vector3 size, Color color) { DrawCube((Vector3){ 0, 0, 0 }, size.x, size.y, size.z, color); }

// Pendulum with its anchor: one nested transform chain, pivot -> rod -> bob
static void DrawPendulum(void)
{
    rlPushMatrix();
        rlTranslatef(pendulumPivot.x, pendulumPivot.y, 0);
        rlRotatef(pendulumAngle*RAD2DEG, 0, 0, 1);

        // The anchor in front, straddling the escape wheel
        for (int side = -1; side <= 1; side += 2)
        {
            rlPushMatrix();
                rlRotatef(side*-32.0f, 0, 0, 1);
                rlTranslatef(0, -0.5f, 0);
                DrawBar((Vector3){ 0.1f, 1.0f, 0.12f }, STEEL);
                rlTranslatef(0, -0.5f, 0);
                DrawBar((Vector3){ 0.3f, 0.12f, 0.2f }, (Color){ 230, 90, 80, 255 });
            rlPopMatrix();
        }
        DrawBar((Vector3){ 0.5f, 0.14f, 0.12f }, STEEL);

        // The rod and bob sit behind the wheel
        rlTranslatef(0, 0, -0.9f);
        rlTranslatef(0, -2.9f, 0);
        DrawBar((Vector3){ 0.1f, 5.8f, 0.08f }, STEEL);
        rlTranslatef(0, -2.1f, 0);
        rlPushMatrix();
            rlRotatef(90, 1, 0, 0);
            DrawCylinder((Vector3){ 0, -0.1f, 0 }, 0.62f, 0.62f, 0.2f, 28, BRASS);
            DrawCylinder((Vector3){ 0, -0.12f, 0 }, 0.3f, 0.3f, 0.24f, 20, (Color){ 240, 205, 120, 255 });
        rlPopMatrix();
    rlPopMatrix();
}

// Crank on gear 5 pushing a block along a rail: x = pin + sqrt(L^2 - dy^2)
static void DrawCrankSlider(void)
{
    const float crank = 0.62f, rod = 2.7f;
    Vector2 c = centres[5];
    float a = rotations[5]*DEG2RAD;
    Vector2 pin = { c.x + crank*cosf(a), c.y + crank*sinf(a) };
    float slideX = pin.x + sqrtf(rod*rod - (pin.y - c.y)*(pin.y - c.y));

    DrawCube((Vector3){ c.x + 3.0f, c.y - 0.45f, -0.5f }, 5.2f, 0.12f, 0.5f, (Color){ 70, 74, 90, 255 });       // Rail
    rlPushMatrix();
        rlTranslatef(pin.x, pin.y, -0.25f);
        rlRotatef(atan2f(c.y - pin.y, slideX - pin.x)*RAD2DEG, 0, 0, 1);
        rlTranslatef(rod/2, 0, 0);
        DrawBar((Vector3){ rod, 0.14f, 0.1f }, (Color){ 230, 230, 240, 255 });
    rlPopMatrix();
    rlPushMatrix();
        rlTranslatef(slideX, c.y, -0.5f);
        DrawBar((Vector3){ 0.9f, 0.7f, 0.5f }, BRASS);
        rlTranslatef(0.55f, 0, 0);
        DrawBar((Vector3){ 0.3f, 0.3f, 0.3f }, (Color){ 230, 90, 80, 255 });
    rlPopMatrix();
}

// A rocker arm swung by gear 3, with a weight on a nested hinge
static void DrawRocker(void)
{
    rlPushMatrix();
        rlTranslatef(-4.0f, 2.8f, 0.5f);
        rlRotatef(28.0f*sinf(rotations[3]*DEG2RAD), 0, 0, 1);
        rlTranslatef(1.1f, 0, 0);
        DrawBar((Vector3){ 2.4f, 0.16f, 0.14f }, STEEL);
        rlTranslatef(1.2f, 0, 0);
        rlRotatef(-28.0f*sinf(rotations[3]*DEG2RAD) + 18.0f*sinf(clockTime*2.2f), 0, 0, 1);
        rlTranslatef(0, -0.45f, 0);
        DrawBar((Vector3){ 0.06f, 0.9f, 0.06f }, (Color){ 230, 230, 240, 255 });
        rlTranslatef(0, -0.55f, 0);
        DrawSphere((Vector3){ 0, 0, 0 }, 0.26f, (Color){ 230, 90, 80, 255 });
    rlPopMatrix();
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (preview) { yaw = 0.45f*sinf(GetTime()*0.45f); pitch = 0.14f + 0.08f*sinf(GetTime()*0.3f); }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { Vector2 d = GetMouseDelta(); yaw -= d.x*0.006f; pitch = Clamp(pitch + d.y*0.006f, -0.5f, 1.2f); }
        distance = Clamp(distance - GetMouseWheelMove()*0.6f, 7.0f, 18.0f);
        if (IsKeyPressed(KEY_SPACE)) paused = !paused;
        if (IsKeyPressed(KEY_UP)) tempo = fminf(tempo + 0.25f, 3.0f);
        if (IsKeyPressed(KEY_DOWN)) tempo = fmaxf(tempo - 0.25f, 0.25f);
    }
    if (!paused) clockTime += dt*tempo;

    // The pendulum swings once every 1.6 s; each half swing lets the escape wheel advance one tooth
    float phase = clockTime/0.8f, f = phase - floorf(phase);
    float eased = Clamp(f*2.4f, 0, 1); eased = eased*eased*(3 - 2*eased);
    pendulumAngle = 0.3f*sinf(PI*phase);
    SolveTrain((floorf(phase) + eased)*360.0f/ESCAPE_TEETH);

    camera.position = (Vector3){ distance*cosf(pitch)*sinf(yaw), 0.3f + distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) };

    BeginDrawing();
        ClearBackground((Color){ 18, 16, 24, 255 });
        BeginMode3D(camera);
            DrawCube((Vector3){ -0.5f, 0, -1.4f }, 11.5f, 8.6f, 0.2f, (Color){ 58, 42, 38, 255 });
            for (int i = 0; i < 4; i++)
            {
                rlPushMatrix();
                    rlTranslatef((i%2)? 5.0f : -6.0f, (i/2)? 3.8f : -3.8f, -1.28f);
                    rlRotatef(90, 1, 0, 0);
                    DrawCylinder((Vector3){ 0, 0, 0 }, 0.18f, 0.18f, 0.12f, 12, (Color){ 190, 190, 200, 255 });
                rlPopMatrix();
            }
            for (int i = 0; i < GEAR_COUNT; i++)
            {
                rlPushMatrix();
                    rlTranslatef(centres[i].x, centres[i].y, specs[i].z);
                    rlRotatef(rotations[i], 0, 0, 1);
                    DrawGear(specs[i].teeth, (specs[i].teeth > 30)? 0.22f : 0.3f, specs[i].color, specs[i].spokes);
                rlPopMatrix();
            }
            DrawCrankSlider();
            DrawRocker();
            DrawPendulum();
        EndMode3D();

        if (!preview)
        {
            DrawText("Drag: orbit  |  Wheel: zoom  |  Space: stop the clock  |  Up/Down: tempo", 12, 12, 18, LIGHTGRAY);
            DrawText(TextFormat("tempo x%.2f   ticks %d", tempo, (int)floorf(phase)), 12, SCREEN_HEIGHT - 28, 18, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: clockwork");
    camera.target = (Vector3){ -0.5f, 0.2f, 0 };
    camera.up = (Vector3){ 0, 1, 0 };
    camera.fovy = 45.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    if (preview) { tempo = 1.6f; distance = 9.0f; }
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
