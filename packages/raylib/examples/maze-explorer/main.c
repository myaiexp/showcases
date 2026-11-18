// Maze explorer: a generated maze meshed by GenMeshCubicmap, walked in first person with wall collision and a minimap
#include "raylib.h"
#include "raymath.h"
#include "maze.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define CELL 2.0f          // world size of one image pixel
#define RADIUS 0.5f        // player collision radius

static bool preview = false;
static Camera3D camera = { 0 };
static Maze maze;
static Model model = { 0 };
static Texture2D atlas = { 0 }, minimap = { 0 };
static Shader shader = { 0 };
static Vector2 pos = { 0 };        // player on the ground plane (world x, z)
static float yaw = 0.0f, walked = 0.0f, clock = 0.0f, doneTimer = 0.0f;
static int mazeNumber = 0, waypoint = 0;
static bool won = false, showHint = false;
static bool visited[MH][MW];

static bool Solid(float wx, float wz)
{
    int ix = (int)floorf(wx/CELL + 0.5f), iz = (int)floorf(wz/CELL + 0.5f);
    return ix < 0 || iz < 0 || ix >= MW || iz >= MH || maze.wall[iz][ix];
}

static bool Blocked(float x, float z)
{
    return Solid(x - RADIUS, z - RADIUS) || Solid(x + RADIUS, z - RADIUS) || Solid(x - RADIUS, z + RADIUS) || Solid(x + RADIUS, z + RADIUS);
}

static void NewMaze(void)
{
    if (model.meshCount > 0) UnloadModel(model);
    if (minimap.id > 0) UnloadTexture(minimap);
    MazeGenerate(&maze, 1000 + mazeNumber*7919);
    mazeNumber++;

    Image cubes = MazeToImage(&maze);
    model = LoadModelFromMesh(GenMeshCubicmap(cubes, (Vector3){ CELL, CELL, CELL }));
    model.materials[0].maps[MATERIAL_MAP_DIFFUSE].texture = atlas;
    model.materials[0].shader = shader;
    ImageColorReplace(&cubes, WHITE, (Color){ 30, 34, 48, 255 });     // the minimap: walls dark, floor light
    ImageColorReplace(&cubes, BLACK, (Color){ 214, 206, 180, 255 });
    minimap = LoadTextureFromImage(cubes);
    UnloadImage(cubes);

    pos = (Vector2){ 1*CELL, 1*CELL };
    walked = 0.0f; clock = 0.0f; doneTimer = 0.0f; waypoint = 1; won = false;
    for (int z = 0; z < MH; z++) for (int x = 0; x < MW; x++) visited[z][x] = false;
    yaw = atan2f((float)(maze.pathX[1] - 1), (float)(maze.pathZ[1] - 1));
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f);
    float forward = 0.0f, strafe = 0.0f;

    if (!won) clock += dt;
    if (preview)
    {
        // The autopilot follows the solution, turning smoothly towards each waypoint
        if (!won)
        {
            Vector2 goal = { maze.pathX[waypoint]*CELL, maze.pathZ[waypoint]*CELL };
            Vector2 to = Vector2Subtract(goal, pos);
            float want = atan2f(to.x, to.y), diff = Wrap(want - yaw, -PI, PI);
            yaw += Clamp(diff, -6.0f*dt, 6.0f*dt);
            forward = fabsf(diff) < 0.5f ? 1.0f : 0.0f;
            if (Vector2Length(to) < 0.5f && waypoint < maze.pathLen - 1) waypoint++;
        }
    }
    else
    {
        if (IsMouseButtonDown(MOUSE_BUTTON_LEFT)) yaw -= GetMouseDelta().x*0.006f;
        yaw += (IsKeyDown(KEY_LEFT) - IsKeyDown(KEY_RIGHT))*2.4f*dt;
        yaw += (IsKeyDown(KEY_Q) - IsKeyDown(KEY_E))*2.4f*dt;
        forward = (float)(IsKeyDown(KEY_W) || IsKeyDown(KEY_UP)) - (float)(IsKeyDown(KEY_S) || IsKeyDown(KEY_DOWN));
        strafe = (float)IsKeyDown(KEY_D) - (float)IsKeyDown(KEY_A);
        if (IsKeyPressed(KEY_H)) showHint = !showHint;
        if (IsKeyPressed(KEY_R)) NewMaze();
    }

    if (!won)
    {
        Vector2 ahead = { sinf(yaw), cosf(yaw) }, side = { -cosf(yaw), sinf(yaw) };
        Vector2 step = Vector2Scale(Vector2Add(Vector2Scale(ahead, forward), Vector2Scale(side, strafe)), 3.2f*dt);
        if (!Blocked(pos.x + step.x, pos.y)) pos.x += step.x;      // axes separately, so walls are slid along
        if (!Blocked(pos.x, pos.y + step.y)) pos.y += step.y;
        walked += Vector2Length(step);
        int cx = (int)floorf(pos.x/CELL + 0.5f), cz = (int)floorf(pos.y/CELL + 0.5f);
        if (cx >= 0 && cz >= 0 && cx < MW && cz < MH) visited[cz][cx] = true;
        if (cx == MW - 2 && cz == MH - 2) won = true;
    }
    else
    {
        doneTimer += dt;
        if (IsKeyPressed(KEY_ENTER) || (preview && doneTimer > 1.5f)) NewMaze();
    }

    camera.position = (Vector3){ pos.x, 1.0f + 0.05f*sinf(walked*5.0f), pos.y };
    camera.target = (Vector3){ pos.x + sinf(yaw), camera.position.y - 0.04f, pos.y + cosf(yaw) };

    float t = (float)GetTime();
    BeginDrawing();
        ClearBackground((Color){ 5, 10, 14, 255 });
        BeginMode3D(camera);
            DrawModel(model, Vector3Zero(), 1.0f, WHITE);
            Vector3 exit = { (MW - 2)*CELL, 0.8f + 0.15f*sinf(t*2.0f), (MH - 2)*CELL };
            DrawSphere(exit, 0.45f, GOLD);
            DrawCylinderEx((Vector3){ exit.x, 0, exit.z }, (Vector3){ exit.x, 2.0f, exit.z }, 0.12f, 0.02f, 8, Fade(GOLD, 0.6f));
        EndMode3D();

        // Minimap: the cubicmap image itself, with breadcrumbs, exit and the player's heading
        int s = preview ? 5 : 6, mx = SCREEN_WIDTH - MW*s - 10, my = 10;
        DrawRectangle(mx - 3, my - 3, MW*s + 6, MH*s + 6, Fade(BLACK, 0.7f));
        DrawTextureEx(minimap, (Vector2){ (float)mx, (float)my }, 0.0f, (float)s, WHITE);
        for (int z = 0; z < MH; z++) for (int x = 0; x < MW; x++)
            if (visited[z][x]) DrawRectangle(mx + x*s + s/3, my + z*s + s/3, s/2 + 1, s/2 + 1, Fade(SKYBLUE, 0.8f));
        if (showHint) for (int i = 0; i < maze.pathLen; i++) DrawRectangle(mx + maze.pathX[i]*s + s/3, my + maze.pathZ[i]*s + s/3, s/2 + 1, s/2 + 1, Fade(GOLD, 0.8f));
        DrawRectangle(mx + (MW - 2)*s, my + (MH - 2)*s, s, s, GOLD);
        Vector2 pm = { mx + (pos.x/CELL + 0.5f)*s, my + (pos.y/CELL + 0.5f)*s };
        DrawLineEx(pm, (Vector2){ pm.x + sinf(yaw)*s*2.0f, pm.y + cosf(yaw)*s*2.0f }, 2.0f, RED);
        DrawCircleV(pm, 3.0f, RED);

        if (!preview)
        {
            DrawText("W/S walk, A/D strafe, arrows or drag turn", 12, 10, 20, LIGHTGRAY);
            DrawText(TextFormat("H hint   R new maze   time %.0fs", clock), 12, 34, 20, LIGHTGRAY);
        }
        if (won)
        {
            const char *msg = TextFormat("Out in %.0f seconds", clock);
            DrawRectangle(0, 170, SCREEN_WIDTH, 100, Fade(BLACK, 0.6f));
            DrawText(msg, (SCREEN_WIDTH - MeasureText(msg, 40))/2, 185, 40, GOLD);
            if (!preview) DrawText("Enter for a new maze", (SCREEN_WIDTH - MeasureText("Enter for a new maze", 20))/2, 235, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: maze explorer");

    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 70.0f;
    camera.projection = CAMERA_PERSPECTIVE;

    shader = LoadShader("maze.vs.glsl", "maze.fs.glsl");
    Image img = MakeAtlas();
    atlas = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureFilter(atlas, TEXTURE_FILTER_BILINEAR);
    NewMaze();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadModel(model);
    UnloadTexture(minimap);
    UnloadTexture(atlas);
    UnloadShader(shader);
    CloseWindow();
    return 0;
}
