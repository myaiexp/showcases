// Particle swarm: 3000 particles chase the cursor, drawn with additive blending
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define MAX_PARTICLES 3000

typedef struct Particle {
    Vector2 position;
    Vector2 velocity;
    float hue;
} Particle;

static Particle particles[MAX_PARTICLES];
static bool preview = false;    // In a gallery card: no input, so an autopilot steers
static bool scatter = false;    // Left button held: particles flee instead

// Where the swarm heads: the cursor, or a slow figure-eight in preview
static Vector2 Target(void)
{
    if (!preview) return GetMousePosition();
    float t = (float)GetTime();
    return (Vector2){ SCREEN_WIDTH/2.0f + 300.0f*sinf(t*0.7f), SCREEN_HEIGHT/2.0f + 140.0f*sinf(t*1.4f) };
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    Vector2 target = Target();
    scatter = !preview && IsMouseButtonDown(MOUSE_BUTTON_LEFT);

    for (int i = 0; i < MAX_PARTICLES; i++)
    {
        Particle *p = &particles[i];
        Vector2 toTarget = Vector2Subtract(target, p->position);
        float distance = fmaxf(Vector2Length(toTarget), 8.0f);
        Vector2 pull = Vector2Scale(toTarget, (scatter? -90000.0f : 2400.0f)/(distance*distance));

        p->velocity = Vector2Add(p->velocity, Vector2Scale(pull, dt));
        p->velocity = Vector2Scale(p->velocity, 1.0f - 0.9f*dt);     // Drag keeps the swarm from exploding
        p->position = Vector2Add(p->position, Vector2Scale(p->velocity, dt));

        // Bounce off the screen edges, losing a little speed
        if ((p->position.x < 0) || (p->position.x > SCREEN_WIDTH)) p->velocity.x *= -0.8f;
        if ((p->position.y < 0) || (p->position.y > SCREEN_HEIGHT)) p->velocity.y *= -0.8f;
        p->position = Vector2Clamp(p->position, (Vector2){ 0, 0 }, (Vector2){ SCREEN_WIDTH, SCREEN_HEIGHT });
    }

    BeginDrawing();
        ClearBackground((Color){ 8, 10, 20, 255 });

        BeginBlendMode(BLEND_ADDITIVE);
            for (int i = 0; i < (preview? 450 : MAX_PARTICLES); i++)    // Cards: fewer, bigger, brighter
            {
                float speed = Vector2Length(particles[i].velocity);
                Color color = ColorFromHSV(particles[i].hue + speed*0.2f, 0.75f, 1.0f);
                if (preview) DrawCircleV(particles[i].position, 5.0f + fminf(speed*0.01f, 4.0f), ColorAlpha(color, 0.75f));
                else DrawCircleV(particles[i].position, 1.5f + fminf(speed*0.004f, 1.5f), ColorAlpha(color, 0.35f));
            }
        EndBlendMode();

        DrawCircleLinesV(target, preview? 12 : 6, scatter? RED : RAYWHITE);
        if (!preview)
        {
            DrawText("Move the mouse to lead the swarm, hold the left button to scatter it", 12, 12, 16, LIGHTGRAY);
            DrawFPS(SCREEN_WIDTH - 90, SCREEN_HEIGHT - 28);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");

    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: particle swarm");

    for (int i = 0; i < MAX_PARTICLES; i++)
    {
        particles[i].position = (Vector2){ (float)GetRandomValue(0, SCREEN_WIDTH), (float)GetRandomValue(0, SCREEN_HEIGHT) };
        particles[i].velocity = (Vector2){ (float)GetRandomValue(-60, 60), (float)GetRandomValue(-60, 60) };
        particles[i].hue = (float)GetRandomValue(180, 300);
    }

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    CloseWindow();
    return 0;
}
