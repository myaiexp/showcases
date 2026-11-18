// Robot arm: a jointed arm built from chained matrices; drive it by hand or watch it stack blocks
#include "raylib.h"
#include "raymath.h"
#include "arm.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define BLOCKS 5
#define TABLE_Y 0.0f
#define SIZE 0.8f

typedef struct Block { Vector3 pos; float vy; Color color; } Block;
typedef enum { S_HOVER_SRC, S_DOWN_SRC, S_GRAB, S_UP_SRC, S_HOVER_DST, S_DOWN_DST, S_DROP, S_UP_DST } Step;

static bool preview = false, routine = true;
static Camera3D camera = { 0 };
static Arm arm = { 0 };
static Block blocks[BLOCKS];
static int held = -1;
static float yaw = 0.8f, pitch = 0.42f, distance = 14.5f;
static Step step = S_HOVER_SRC;
static int current = 0, direction = 1;       // which block, and whether the pile moves right (+1) or left (-1)
static Vector3 goal = { 0 }, tip = { 4, 4, 0 };
static float wait = 0.0f, gripTarget = 0.0f;

static Vector3 Rest(int i, int side)         // where block i sits when stacked on a side of the table (side -1 left, +1 right)
{
    return (Vector3){ side*5.0f, TABLE_Y + SIZE/2 + i*SIZE, 1.0f };
}

static void ResetBlocks(void)
{
    static const Color colors[BLOCKS] = { { 230, 70, 70, 255 }, { 70, 160, 240, 255 }, { 245, 200, 60, 255 }, { 110, 210, 120, 255 }, { 190, 110, 230, 255 } };
    for (int i = 0; i < BLOCKS; i++) blocks[i] = (Block){ Rest(i, -1), 0, colors[i] };
    held = -1; current = 0; direction = 1; step = S_HOVER_SRC;
}

// The routine: carry the top block of one stack to the other, five times, then go back the other way
static void RoutineGoal(void)
{
    int fromSide = -direction, toSide = direction;
    int srcIndex = BLOCKS - 1 - current, dstIndex = current;
    Vector3 src = Rest(srcIndex, fromSide), dst = Rest(dstIndex, toSide);
    switch (step)
    {
        case S_HOVER_SRC: case S_UP_SRC: goal = (Vector3){ src.x, 4.6f, src.z }; break;
        case S_DOWN_SRC: case S_GRAB: goal = src; break;
        case S_HOVER_DST: case S_UP_DST: goal = (Vector3){ dst.x, 4.6f, dst.z }; break;
        default: goal = dst;
    }
    gripTarget = (step >= S_GRAB && step <= S_DOWN_DST) ? 1.0f : 0.0f;
}

static void Advance(void)
{
    step = (Step)(step + 1);
    wait = (step == S_GRAB || step == S_DROP) ? 0.5f : 0.0f;
    if (step == S_UP_SRC) held = BLOCKS - 1 - current;
    if (step == S_DROP) held = -1;
    if (step == S_UP_DST + 1)
    {
        step = S_HOVER_SRC; current++;
        if (current >= BLOCKS) { current = 0; direction = -direction; }
    }
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    if (!preview && IsKeyPressed(KEY_P)) { routine = !routine; if (routine) { ResetBlocks(); } }

    if (routine)
    {
        RoutineGoal();
        Vector3 to = Vector3Subtract(goal, tip);
        float dist = Vector3Length(to);
        if (wait > 0.0f) wait -= dt;
        else if (dist < 0.08f) Advance();
        else tip = Vector3Add(tip, Vector3Scale(to, fminf(1.0f, (3.8f*dt + dist*2.0f*dt)/dist)));
        ArmSolveIK(&arm, tip);
    }
    else
    {
        arm.base += (IsKeyDown(KEY_A) - IsKeyDown(KEY_D))*1.4f*dt;
        arm.shoulder = Clamp(arm.shoulder + (IsKeyDown(KEY_S) - IsKeyDown(KEY_W))*1.2f*dt, -1.9f, 1.9f);
        arm.elbow = Clamp(arm.elbow + (IsKeyDown(KEY_DOWN) - IsKeyDown(KEY_UP))*1.4f*dt, -2.7f, 2.7f);
        arm.wrist = Clamp(arm.wrist + (IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT))*1.6f*dt, -2.2f, 2.2f);
        arm.roll += (IsKeyDown(KEY_E) - IsKeyDown(KEY_Q))*2.0f*dt;
        if (IsKeyPressed(KEY_SPACE)) gripTarget = (gripTarget > 0.5f) ? 0.0f : 1.0f;
    }
    arm.grip = Lerp(arm.grip, gripTarget, Clamp(dt*10.0f, 0.0f, 1.0f));
    ArmUpdateFrames(&arm);
    if (!routine) tip = arm.joint[3];

    if (!routine)      // closing the fingers around a block picks it up, opening drops it
    {
        if (gripTarget > 0.5f && held < 0)
            for (int i = 0; i < BLOCKS; i++) if (Vector3Distance(blocks[i].pos, arm.joint[3]) < 0.9f) { held = i; break; }
        if (gripTarget < 0.5f) held = -1;
    }
    for (int i = 0; i < BLOCKS; i++)
    {
        Block *b = &blocks[i];
        if (i == held) { b->pos = Vector3Add(arm.joint[3], (Vector3){ 0, -0.1f, 0 }); b->vy = 0; continue; }
        float floor = TABLE_Y + SIZE/2;
        for (int j = 0; j < BLOCKS; j++)       // land on top of a block below
            if (j != i && j != held && fabsf(blocks[j].pos.x - b->pos.x) < SIZE && fabsf(blocks[j].pos.z - b->pos.z) < SIZE && blocks[j].pos.y < b->pos.y - SIZE*0.5f)
                floor = fmaxf(floor, blocks[j].pos.y + SIZE);
        b->vy -= 20.0f*dt;
        b->pos.y = fmaxf(b->pos.y + b->vy*dt, floor);
        if (b->pos.y <= floor) b->vy = 0;
    }

    if (preview) yaw = 0.8f + 0.25f*sinf((float)GetTime()*0.3f);
    else if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) { Vector2 d = GetMouseDelta(); yaw -= d.x*0.008f; pitch = Clamp(pitch + d.y*0.008f, 0.05f, 1.4f); }
    if (!preview) distance = Clamp(distance - GetMouseWheelMove(), 9.0f, 28.0f);
    camera.position = (Vector3){ distance*cosf(pitch)*sinf(yaw), 2.5f + distance*sinf(pitch), distance*cosf(pitch)*cosf(yaw) };

    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 30, 36, 52, 255 }, (Color){ 74, 84, 108, 255 });
        BeginMode3D(camera);
            DrawCubeV((Vector3){ 0, -0.6f, 0 }, (Vector3){ 16.0f, 1.2f, 9.0f }, (Color){ 90, 96, 110, 255 });
            DrawCubeV((Vector3){ 0, 0.01f, 0 }, (Vector3){ 15.8f, 0.04f, 8.8f }, (Color){ 120, 128, 144, 255 });
            for (int s = -1; s <= 1; s += 2) DrawCubeV((Vector3){ s*5.0f, 0.03f, 1.0f }, (Vector3){ 1.6f, 0.05f, 1.6f }, s < 0 ? (Color){ 230, 120, 50, 255 } : (Color){ 60, 170, 230, 255 });
            ArmDraw(&arm);
            for (int i = 0; i < BLOCKS; i++)
            {
                DrawCubeV(blocks[i].pos, (Vector3){ SIZE, SIZE, SIZE }, blocks[i].color);
                DrawCubeWiresV(blocks[i].pos, (Vector3){ SIZE, SIZE, SIZE }, Fade(BLACK, 0.5f));
            }
            DrawCircle3D((Vector3){ arm.joint[3].x, 0.06f, arm.joint[3].z }, 0.4f, (Vector3){ 1, 0, 0 }, 90.0f, Fade(WHITE, 0.6f));     // where the fingers are
        EndMode3D();
        if (!preview)
        {
            DrawText(routine ? "Playing the routine | P to take over" : "A/D turn, W/S shoulder, Up/Down elbow", 12, 10, 20, LIGHTGRAY);
            DrawText(routine ? "Drag orbit | wheel zoom" : "Left/Right wrist, Q/E roll, Space grip | P routine", 12, 34, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: robot arm");

    camera.target = (Vector3){ 0.0f, 2.5f, 0.0f };
    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 45.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    ResetBlocks();
    ArmSolveIK(&arm, tip);
    ArmUpdateFrames(&arm);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
