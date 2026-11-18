// Bumper arena: 3D bumper cars with sphere and box collision tests and simple bounce physics; you drive the white-ringed one
#include "raylib.h"
#include "raymath.h"
#include "cars.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define ROUND_TIME 60.0f

static bool preview = false;
static Camera3D camera = { 0 };
static Car cars[CARS];
static float roundClock = ROUND_TIME, endTimer = 0.0f, shake = 0.0f, padCool[CARS] = { 0 };
static const BoundingBox walls[4] = {
    { { -HALF - 2, 0, -HALF - 2 }, { -HALF, 1.2f, HALF + 2 } }, { { HALF, 0, -HALF - 2 }, { HALF + 2, 1.2f, HALF + 2 } },
    { { -HALF - 2, 0, -HALF - 2 }, { HALF + 2, 1.2f, -HALF } }, { { -HALF - 2, 0, HALF }, { HALF + 2, 1.2f, HALF + 2 } },
};
static const Vector2 wallNormals[4] = { { 1, 0 }, { -1, 0 }, { 0, 1 }, { 0, -1 } };    // each wall pushes inwards

static void StartRound(void)
{
    static const Color colors[CARS] = { { 235, 235, 240, 255 }, { 230, 70, 80, 255 }, { 70, 160, 240, 255 }, { 245, 190, 50, 255 }, { 120, 210, 110, 255 } };
    static const char *names[CARS] = { "You", "Red", "Blue", "Gold", "Green" };
    for (int i = 0; i < CARS; i++)
    {
        float a = 2.0f*PI*i/CARS + 0.4f;
        cars[i] = (Car){ .pos = { 9.0f*sinf(a), 9.0f*cosf(a) }, .heading = a + PI, .boostLeft = 1.0f, .human = (i == 0) && !preview,
                         .temper = 0.7f + 0.06f*i, .color = colors[i], .name = names[i] };
    }
    roundClock = ROUND_TIME; endTimer = 0.0f;
}

static Vector3 CarCenter(const Car *c) { return (Vector3){ c->pos.x, 0.5f, c->pos.y }; }

// Push the car out along the normal and bounce its velocity off, keeping some energy
static void Bounce(Car *c, Vector2 normal, float overlap, float restitution)
{
    c->pos = Vector2Add(c->pos, Vector2Scale(normal, overlap));
    float vn = Vector2DotProduct(c->vel, normal);
    if (vn < 0.0f) c->vel = Vector2Subtract(c->vel, Vector2Scale(normal, (1.0f + restitution)*vn));
}

static void Collide(float dt)
{
    for (int i = 0; i < CARS; i++)
    {
        Car *c = &cars[i];
        for (int w = 0; w < 4; w++)
            if (CheckCollisionBoxSphere(walls[w], CarCenter(c), CAR_R))
            {
                float depth = (w < 2) ? (w == 0 ? -HALF + CAR_R - c->pos.x : c->pos.x - (HALF - CAR_R)) : (w == 2 ? -HALF + CAR_R - c->pos.y : c->pos.y - (HALF - CAR_R));
                Bounce(c, wallNormals[w], fmaxf(depth, 0.0f), 0.6f);
                if (depth > 0.0f && Vector2Length(c->vel) > 2.0f) c->flash = 0.5f;
            }
        for (int p = 0; p < 4; p++)
        {
            Vector3 pc = { pillars[p].pos.x, 0.5f, pillars[p].pos.y };
            if (CheckCollisionSpheres(CarCenter(c), CAR_R, pc, pillars[p].radius))
            {
                Vector2 away = Vector2Subtract(c->pos, pillars[p].pos);
                float d = Vector2Length(away);
                Bounce(c, Vector2Scale(away, 1.0f/fmaxf(d, 0.01f)), CAR_R + pillars[p].radius - d, 1.25f);   // bumper posts kick back
                c->flash = 1.0f; shake = fmaxf(shake, 0.15f);
            }
        }
        BoundingBox box = { { c->pos.x - 1.0f, 0, c->pos.y - 1.0f }, { c->pos.x + 1.0f, 1.0f, c->pos.y + 1.0f } };
        padCool[i] = fmaxf(padCool[i] - dt, 0.0f);
        for (int p = 0; p < 2; p++)
            if (padCool[i] <= 0.0f && CheckCollisionBoxes(box, pads[p]))
            {
                c->vel = Vector2Add(c->vel, (Vector2){ sinf(c->heading)*9.0f, cosf(c->heading)*9.0f });
                padCool[i] = 1.0f;
            }
        for (int j = i + 1; j < CARS; j++)
        {
            Car *o = &cars[j];
            if (!CheckCollisionSpheres(CarCenter(c), CAR_R, CarCenter(o), CAR_R)) continue;
            Vector2 d = Vector2Subtract(o->pos, c->pos);
            float dist = fmaxf(Vector2Length(d), 0.01f);
            Vector2 n = Vector2Scale(d, 1.0f/dist);
            c->pos = Vector2Subtract(c->pos, Vector2Scale(n, (2.0f*CAR_R - dist)/2.0f));
            o->pos = Vector2Add(o->pos, Vector2Scale(n, (2.0f*CAR_R - dist)/2.0f));
            float rel = Vector2DotProduct(Vector2Subtract(c->vel, o->vel), n);     // closing speed along the normal
            if (rel > 0.0f)
            {
                Vector2 impulse = Vector2Scale(n, rel*0.9f);
                c->vel = Vector2Subtract(c->vel, impulse);
                o->vel = Vector2Add(o->vel, impulse);
                if (rel > 3.0f && c->cooldown <= 0.0f && o->cooldown <= 0.0f)
                {
                    // the faster car, measured along the line between them, gets the point
                    Car *winner = Vector2DotProduct(c->vel, n) < Vector2DotProduct(o->vel, n) ? o : c;
                    winner->score++;
                    c->cooldown = o->cooldown = 0.6f;
                    c->flash = o->flash = 1.0f;
                    shake = fmaxf(shake, fminf(rel*0.04f, 0.5f));
                }
            }
        }
    }
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f), t = (float)GetTime();
    if (roundClock > 0.0f)
    {
        roundClock -= dt;
        for (int i = 0; i < CARS; i++)
        {
            if (cars[i].human)
            {
                cars[i].throttle = (float)(IsKeyDown(KEY_W) || IsKeyDown(KEY_UP)) - (float)(IsKeyDown(KEY_S) || IsKeyDown(KEY_DOWN));
                cars[i].turn = (float)(IsKeyDown(KEY_A) || IsKeyDown(KEY_LEFT)) - (float)(IsKeyDown(KEY_D) || IsKeyDown(KEY_RIGHT));
            }
            else SteerAI(&cars[i], cars, dt);
            DriveCar(&cars[i], dt);
        }
        Collide(dt);
    }
    else
    {
        endTimer += dt;
        if (preview ? endTimer > 2.0f : IsKeyPressed(KEY_ENTER)) StartRound();
    }
    if (!preview && IsKeyPressed(KEY_R)) StartRound();

    shake = fmaxf(shake - dt, 0.0f);
    Vector2 follow = Vector2Scale(cars[0].pos, 0.25f);
    camera.target = (Vector3){ follow.x, 0, follow.y };
    camera.position = (Vector3){ follow.x + (preview ? 5.0f*sinf(t*0.3f) : 0.0f) + GetRandomValue(-100, 100)*0.004f*shake, 33.0f, 27.0f + follow.y };

    int leader = 0;
    for (int i = 1; i < CARS; i++) if (cars[i].score > cars[leader].score) leader = i;
    BeginDrawing();
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 20, 14, 40, 255 }, (Color){ 60, 30, 70, 255 });
        BeginMode3D(camera);
            DrawArena(t);
            for (int i = 0; i < CARS; i++) DrawCar(&cars[i], t);
        EndMode3D();

        for (int i = 0; i < CARS; i++)      // scoreboard strip
        {
            int x = 10 + i*(preview ? 128 : 112);
            DrawRectangle(x, 8, preview ? 120 : 106, preview ? 34 : 28, Fade(BLACK, 0.55f));
            DrawRectangle(x, 8, 6, preview ? 34 : 28, cars[i].color);
            DrawText(TextFormat("%s %d", cars[i].name, cars[i].score), x + 12, preview ? 14 : 12, preview ? 22 : 18, i == leader ? YELLOW : WHITE);
        }
        DrawText(TextFormat("%.0f", fmaxf(roundClock, 0.0f)), SCREEN_WIDTH - 60, SCREEN_HEIGHT - 52, 40, WHITE);
        if (!preview)
        {
            DrawText("W/S drive, A/D steer, Space boost, R restart", 12, SCREEN_HEIGHT - 30, 20, LIGHTGRAY);
            DrawRectangle(12, SCREEN_HEIGHT - 50, 120, 10, Fade(BLACK, 0.6f));
            DrawRectangle(12, SCREEN_HEIGHT - 50, (int)(120*cars[0].boostLeft), 10, SKYBLUE);
        }
        if (roundClock <= 0.0f)
        {
            const char *msg = TextFormat("%s wins with %d", cars[leader].name, cars[leader].score);
            DrawRectangle(0, 170, SCREEN_WIDTH, 100, Fade(BLACK, 0.65f));
            DrawText(msg, (SCREEN_WIDTH - MeasureText(msg, 44))/2, 190, 44, cars[leader].color);
            if (!preview) DrawText("Enter for another round", (SCREEN_WIDTH - MeasureText("Enter for another round", 20))/2, 240, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: bumper arena");
    SetRandomSeed(5);

    camera.up = (Vector3){ 0.0f, 1.0f, 0.0f };
    camera.fovy = 38.0f;
    camera.projection = CAMERA_PERSPECTIVE;
    StartRound();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
