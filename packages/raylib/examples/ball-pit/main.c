// Ball pit: elastic balls under tilting gravity, grabbed and thrown with the mouse
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_BALLS 300
#define SUBSTEPS 3

typedef struct Ball { Vector2 pos, vel; float radius, hue; } Ball;

static Ball balls[MAX_BALLS];
static int count = 0;
static int held = -1;           // Index of the ball under the cursor spring
static float tilt = 0;          // Gravity direction, radians from straight down
static Vector2 fakeMouse;
static float flingTimer = 0;
static bool preview = false;

static void AddBall(Vector2 at)
{
    if (count >= MAX_BALLS) return;
    float r = (float)GetRandomValue(10, 18);
    balls[count++] = (Ball){ at, { GetRandomValue(-80, 80)*1.0f, 0 }, r, (float)GetRandomValue(0, 360) };
}

static void Step(float dt, Vector2 mouse)
{
    Vector2 gravity = { sinf(tilt)*1100, cosf(tilt)*1100 };
    for (int i = 0; i < count; i++)
    {
        Ball *b = &balls[i];
        if (i == held)
        {
            // A stiff spring towards the cursor; the speed it leaves with is the throw
            b->vel = Vector2ClampValue(Vector2Scale(Vector2Subtract(mouse, b->pos), 30.0f), 0, 1800);
        }
        else b->vel = Vector2Add(b->vel, Vector2Scale(gravity, dt));
        b->vel = Vector2Scale(b->vel, 1.0f - 0.15f*dt);
        b->pos = Vector2Add(b->pos, Vector2Scale(b->vel, dt));

        if (b->pos.x < b->radius) { b->pos.x = b->radius; b->vel.x = fabsf(b->vel.x)*0.75f; }
        if (b->pos.x > SCREEN_WIDTH - b->radius) { b->pos.x = SCREEN_WIDTH - b->radius; b->vel.x = -fabsf(b->vel.x)*0.75f; }
        if (b->pos.y < b->radius) { b->pos.y = b->radius; b->vel.y = fabsf(b->vel.y)*0.75f; }
        if (b->pos.y > SCREEN_HEIGHT - b->radius) { b->pos.y = SCREEN_HEIGHT - b->radius; b->vel.y = -fabsf(b->vel.y)*0.75f; }
    }

    for (int i = 0; i < count; i++)
        for (int j = i + 1; j < count; j++)
        {
            Ball *a = &balls[i], *b = &balls[j];
            if (!CheckCollisionCircles(a->pos, a->radius, b->pos, b->radius)) continue;
            Vector2 d = Vector2Subtract(b->pos, a->pos);
            float len = fmaxf(Vector2Length(d), 0.001f);
            Vector2 n = Vector2Scale(d, 1.0f/len);
            float ma = a->radius*a->radius, mb = b->radius*b->radius;
            if (i == held) ma *= 40;
            if (j == held) mb *= 40;     // The held ball shoves the others
            float push = a->radius + b->radius - len;
            a->pos = Vector2Subtract(a->pos, Vector2Scale(n, push*mb/(ma + mb)));
            b->pos = Vector2Add(b->pos, Vector2Scale(n, push*ma/(ma + mb)));
            float approach = Vector2DotProduct(Vector2Subtract(a->vel, b->vel), n);
            if (approach > 0)
            {
                float impulse = (1.0f + 0.8f)*approach/(1.0f/ma + 1.0f/mb);
                a->vel = Vector2Subtract(a->vel, Vector2Scale(n, impulse/ma));
                b->vel = Vector2Add(b->vel, Vector2Scale(n, impulse/mb));
            }
        }
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.05f), now = (float)GetTime();
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        tilt = sinf(now*0.5f)*1.3f;
        flingTimer -= dt;
        // The autopilot grabs a ball, drags it across the pit and lets go
        if (flingTimer < 0 && held < 0) { held = GetRandomValue(0, count - 1); fakeMouse = balls[held].pos; flingTimer = 0.5f; }
        if (held >= 0)
        {
            fakeMouse = Vector2Add(fakeMouse, (Vector2){ (400 - fakeMouse.x)*dt*4 + 500*dt*sinf(now), -300*dt });
            if (flingTimer < 0) { held = -1; flingTimer = 1.8f; }
        }
        mouse = fakeMouse;
    }
    else
    {
        tilt = Clamp(tilt + (IsKeyDown(KEY_LEFT) - IsKeyDown(KEY_RIGHT))*2.0f*dt, -PI, PI);
        if (IsKeyPressed(KEY_DOWN)) tilt = 0;
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        {
            held = -1;
            for (int i = count - 1; i >= 0; i--) if (CheckCollisionPointCircle(mouse, balls[i].pos, balls[i].radius + 6)) { held = i; break; }
        }
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) held = -1;
        if (IsKeyDown(KEY_SPACE)) AddBall((Vector2){ GetRandomValue(40, 760)*1.0f, 20 });
        if (IsKeyPressed(KEY_R)) count = 0;
    }
    for (int s = 0; s < SUBSTEPS; s++) Step(dt/SUBSTEPS, mouse);

    BeginDrawing();
        ClearBackground((Color){ 24, 20, 34, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 38, 30, 56, 255 }, (Color){ 18, 16, 28, 255 });
        for (int i = 0; i < count; i++)
        {
            Ball *b = &balls[i];
            float speed = Vector2Length(b->vel);
            Color c = ColorFromHSV(b->hue, 0.65f, 0.7f + fminf(speed/1500.0f, 0.3f));
            DrawCircleV(b->pos, b->radius, c);
            DrawCircleV(Vector2Add(b->pos, (Vector2){ -b->radius*0.3f, -b->radius*0.3f }), b->radius*0.3f, Fade(WHITE, 0.45f));
            DrawCircleLinesV(b->pos, b->radius, Fade(BLACK, 0.35f));
        }
        if (held >= 0)
        {
            DrawLineEx(balls[held].pos, mouse, 3, Fade(WHITE, 0.7f));
            DrawCircleLinesV(balls[held].pos, balls[held].radius + 4, WHITE);
        }
        // Gravity arrow
        Vector2 g = { 400 + sinf(tilt)*28, 30 + cosf(tilt)*28 };
        DrawLineEx((Vector2){ 400, 30 }, g, 4, Fade(WHITE, 0.5f));
        DrawCircleV(g, 5, Fade(WHITE, 0.8f));
        if (!preview)
        {
            DrawText("Drag a ball and let go to throw it  |  Left/Right: tilt  |  Down: level", 12, 10, 18, LIGHTGRAY);
            DrawText("Hold Space: pour more balls  |  R: empty", 12, 32, 18, LIGHTGRAY);
            DrawRectangle(8, SCREEN_HEIGHT - 32, 110, 26, Fade(BLACK, 0.6f));
            DrawText(TextFormat("%d balls", count), 14, SCREEN_HEIGHT - 28, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: ball pit");
    int initial = preview? 150 : 260;
    for (int i = 0; i < initial; i++) AddBall((Vector2){ GetRandomValue(30, 770)*1.0f, GetRandomValue(30, 300)*1.0f });
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
