// Brick breaker: paddle, ball and rows of bricks, with spark particles and an AI paddle in cards
#include "raylib.h"
#include "raymath.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define COLS 12
#define ROWS 6
#define MAX_SPARKS 400

typedef struct Spark { Vector2 pos, vel; float life; Color color; } Spark;

static bool bricks[ROWS][COLS];
static Spark sparks[MAX_SPARKS];
static Rectangle paddle;
static Vector2 ball, ballVel;
static int lives, score, bricksLeft, best;
static bool stuck;              // Ball rests on the paddle until launched
static float shake;
static bool preview = false;

static Rectangle BrickRect(int r, int c)
{
    return (Rectangle){ 26.0f + c*62.0f, 50.0f + r*24.0f, 58, 20 };
}

static Color BrickColor(int r)
{
    return ColorFromHSV(350.0f - r*48.0f, 0.65f, 0.95f);
}

static void Burst(Vector2 at, Color color, int count)
{
    for (int i = 0; i < count; i++)
        for (int s = 0; s < MAX_SPARKS; s++)
            if (sparks[s].life <= 0)
            {
                float a = GetRandomValue(0, 628)/100.0f, sp = (float)GetRandomValue(40, 260);
                sparks[s] = (Spark){ at, { cosf(a)*sp, sinf(a)*sp - 60 }, 0.4f + GetRandomValue(0, 40)/100.0f, color };
                break;
            }
}

static void NewGame(void)
{
    for (int r = 0; r < ROWS; r++) for (int c = 0; c < COLS; c++) bricks[r][c] = true;
    bricksLeft = ROWS*COLS;
    lives = 3; score = 0; stuck = true;
    paddle = (Rectangle){ 350, 420, 100, 12 };
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.033f);
    bool over = (lives <= 0) || (bricksLeft == 0);

    // Paddle: mouse, arrows, or in cards an AI that aims slightly off-centre to vary the bounce
    float target = paddle.x + paddle.width/2;
    if (preview) target = ball.x + sinf((float)GetTime()*1.7f)*30.0f;
    else
    {
        static bool useKeys = false, moved = false;     // The mouse sits at 0,0 until it first moves
        if (GetMouseDelta().x != 0) { useKeys = false; moved = true; }
        if (IsKeyDown(KEY_LEFT) || IsKeyDown(KEY_RIGHT)) useKeys = true;
        target = useKeys? target + (IsKeyDown(KEY_RIGHT) - IsKeyDown(KEY_LEFT))*600.0f*dt : (moved? (float)GetMouseX() : target);
    }
    paddle.x = Clamp(Lerp(paddle.x, target - paddle.width/2, preview? 0.2f : 0.6f), 0, SCREEN_WIDTH - paddle.width);

    bool launch = preview || IsKeyPressed(KEY_SPACE) || IsMouseButtonPressed(MOUSE_BUTTON_LEFT);
    if (over)
    {
        if (score > best) best = score;
        if (preview? (GetRandomValue(0, 90) == 0) : launch) NewGame();
    }
    else if (stuck)
    {
        ball = (Vector2){ paddle.x + paddle.width/2, paddle.y - 8 };
        static float wait = 0;
        wait = preview? wait + dt : 0;
        if (launch && (!preview || wait > 0.6f))
        {
            stuck = false; wait = 0;
            ballVel = (Vector2){ GetRandomValue(-120, 120)*1.0f, -300 };
        }
    }
    else
    {
        float speed = 300.0f + (ROWS*COLS - bricksLeft)*2.5f;
        ballVel = Vector2Scale(Vector2Normalize(ballVel), speed);
        // Two sub-steps keep the fast ball from tunnelling through bricks
        for (int step = 0; step < 2; step++)
        {
            ball = Vector2Add(ball, Vector2Scale(ballVel, dt/2));
            if (ball.x < 8) { ball.x = 8; ballVel.x = fabsf(ballVel.x); }
            if (ball.x > SCREEN_WIDTH - 8) { ball.x = SCREEN_WIDTH - 8; ballVel.x = -fabsf(ballVel.x); }
            if (ball.y < 8) { ball.y = 8; ballVel.y = fabsf(ballVel.y); }

            if (ballVel.y > 0 && CheckCollisionCircleRec(ball, 8, paddle))
            {
                float hit = (ball.x - (paddle.x + paddle.width/2))/(paddle.width/2);   // -1 .. 1
                float angle = Clamp(hit, -0.95f, 0.95f)*(PI/3);
                ballVel = (Vector2){ sinf(angle)*speed, -cosf(angle)*speed };
                ball.y = paddle.y - 8;
                shake = 0.1f;
            }
            for (int r = 0; r < ROWS; r++)
                for (int c = 0; c < COLS; c++)
                {
                    if (!bricks[r][c]) continue;
                    Rectangle b = BrickRect(r, c);
                    if (!CheckCollisionCircleRec(ball, 8, b)) continue;
                    // The overlap of the ball's box with the brick says which face was hit
                    Rectangle o = GetCollisionRec((Rectangle){ ball.x - 8, ball.y - 8, 16, 16 }, b);
                    if (o.width < o.height) ballVel.x = (ball.x < b.x + b.width/2)? -fabsf(ballVel.x) : fabsf(ballVel.x);
                    else ballVel.y = (ball.y < b.y + b.height/2)? -fabsf(ballVel.y) : fabsf(ballVel.y);
                    bricks[r][c] = false; bricksLeft--; score += 10*(ROWS - r);
                    Burst((Vector2){ b.x + b.width/2, b.y + b.height/2 }, BrickColor(r), 14);
                    shake = 0.15f;
                    goto brickDone;
                }
            brickDone:;
        }
        if (ball.y > SCREEN_HEIGHT + 20)
        {
            lives--; stuck = true;
            Burst((Vector2){ ball.x, SCREEN_HEIGHT - 4 }, WHITE, 20);
        }
    }

    for (int i = 0; i < MAX_SPARKS; i++)
        if (sparks[i].life > 0)
        {
            sparks[i].life -= dt;
            sparks[i].vel.y += 500*dt;
            sparks[i].pos = Vector2Add(sparks[i].pos, Vector2Scale(sparks[i].vel, dt));
        }
    shake = fmaxf(0, shake - dt);

    BeginDrawing();
        ClearBackground((Color){ 14, 14, 28, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 24, 22, 52, 255 }, (Color){ 10, 10, 20, 255 });
        Vector2 sh = { GetRandomValue(-100, 100)*shake*0.05f, GetRandomValue(-100, 100)*shake*0.05f };
        for (int r = 0; r < ROWS; r++)
            for (int c = 0; c < COLS; c++)
                if (bricks[r][c])
                {
                    Rectangle b = BrickRect(r, c); b.x += sh.x; b.y += sh.y;
                    DrawRectangleRounded(b, 0.3f, 4, BrickColor(r));
                    DrawRectangleRec((Rectangle){ b.x + 4, b.y + 3, b.width - 8, 3 }, Fade(WHITE, 0.35f));
                }
        for (int i = 0; i < MAX_SPARKS; i++)
            if (sparks[i].life > 0) DrawRectangleV(sparks[i].pos, (Vector2){ 3, 3 }, Fade(sparks[i].color, sparks[i].life*2));
        DrawRectangleRounded(paddle, 0.8f, 6, RAYWHITE);
        DrawCircleGradient(ball, 16, Fade(SKYBLUE, 0.4f), Fade(SKYBLUE, 0));
        DrawCircleV(ball, 8, WHITE);

        DrawText(TextFormat("%05d", score), 12, 10, 28, preview? WHITE : LIGHTGRAY);
        for (int i = 0; i < lives; i++) DrawCircle(SCREEN_WIDTH - 24 - i*24, 24, 8, SKYBLUE);
        if (!preview)
        {
            DrawText("Mouse or arrows move  |  Space or click launches", 190, 12, 20, LIGHTGRAY);
            if (stuck && !over) DrawText("Click to launch", 330, 300, 20, WHITE);
            if (over)
            {
                DrawRectangle(0, 170, SCREEN_WIDTH, 100, Fade(BLACK, 0.7f));
                const char *msg = (bricksLeft == 0)? "Cleared!" : "Game over";
                DrawText(msg, 400 - MeasureText(msg, 40)/2, 180, 40, WHITE);
                DrawText(TextFormat("Score %d   Best %d   (click to play again)", score, best), 190, 232, 20, LIGHTGRAY);
            }
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: brick breaker");
    NewGame();
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
