// Sprite animation: an 8-frame walk cycle painted into one Image, played with DrawTextureRec
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define FRAMES 8
#define FW 32
#define FH 48
#define GROUND 318.0f

static Texture2D sheet;
static float heroX = 300.0f;
static int facing = 1;              // 1 faces right, -1 left
static float speed = 1.0f;          // 0 stands still, 3 runs
static float frameClock = 0.0f;
static bool preview = false;

// Draw a limb as a thick line from the hip or shoulder, swung by angle degrees from straight down
static Vector2 Limb(Image *img, Vector2 from, float length, float angle, int thick, Color color)
{
    Vector2 to = { from.x + sinf(angle*DEG2RAD)*length, from.y + cosf(angle*DEG2RAD)*length };
    ImageDrawLineEx(img, from, to, thick, color);
    return to;
}

static void PaintFrame(Image *sheetImg, int frame)
{
    Image f = GenImageColor(FW, FH, BLANK);
    float p = (float)frame/FRAMES*2.0f*PI;
    float swing = sinf(p)*38.0f;
    int bob = (int)(fabsf(cosf(p))*-2.0f + 2.0f);
    Vector2 hip = { 15, (float)(29 + bob) }, shoulder = { 15, (float)(19 + bob) };

    // Far limbs first, darker
    Color farSkin = (Color){ 190, 140, 105, 255 }, farPants = (Color){ 30, 40, 80, 255 };
    Vector2 foot = Limb(&f, hip, 15, swing, 5, farPants);
    ImageDrawRectangle(&f, (int)foot.x - 2, (int)foot.y - 1, 7, 3, (Color){ 60, 30, 30, 255 });
    Limb(&f, shoulder, 12, -swing*0.9f, 4, farSkin);

    ImageDrawRectangle(&f, 10, 18 + bob, 11, 13, (Color){ 210, 70, 70, 255 });         // Shirt
    ImageDrawRectangle(&f, 10, 28 + bob, 11, 3, (Color){ 90, 50, 30, 255 });           // Belt
    ImageDrawCircle(&f, 16, 10 + bob, 7, (Color){ 235, 185, 145, 255 });               // Head
    ImageDrawRectangle(&f, 9, 3 + bob, 14, 5, (Color){ 80, 50, 30, 255 });             // Hair
    ImageDrawRectangle(&f, 8, 6 + bob, 4, 7, (Color){ 80, 50, 30, 255 });
    ImageDrawRectangle(&f, 20, 9 + bob, 2, 3, (Color){ 30, 30, 40, 255 });             // Eye

    // Near limbs on top, lit
    foot = Limb(&f, hip, 15, -swing, 5, (Color){ 55, 70, 140, 255 });
    ImageDrawRectangle(&f, (int)foot.x - 2, (int)foot.y - 1, 7, 3, (Color){ 90, 45, 40, 255 });
    Limb(&f, shoulder, 12, swing*0.9f, 4, (Color){ 235, 185, 145, 255 });

    ImageDrawImage(sheetImg, f, frame*FW, 0, WHITE);
    UnloadImage(f);
}

static int CurrentFrame(void) { return (speed > 0.0f)? ((int)frameClock)%FRAMES : 0; }

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    if (preview)
    {
        // Autopilot: pace back and forth, varying the speed
        speed = 1.4f + 0.9f*sinf((float)GetTime()*0.5f);
        if (heroX > 650) facing = -1;
        if (heroX < 150) facing = 1;
    }
    else
    {
        if (IsKeyPressed(KEY_LEFT)) facing = -1;
        if (IsKeyPressed(KEY_RIGHT)) facing = 1;
        if (IsKeyPressed(KEY_SPACE) || IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) facing = -facing;
        if (IsKeyDown(KEY_UP)) speed += dt*1.5f;
        if (IsKeyDown(KEY_DOWN)) speed -= dt*1.5f;
        speed = Clamp(speed + GetMouseWheelMove()*0.2f, 0.0f, 3.0f);
        if (heroX > 700) facing = -1;
        if (heroX < 100) facing = 1;
    }
    speed = Clamp(speed, 0.0f, 3.0f);
    frameClock += dt*speed*8.0f;       // One cycle per second at speed 1
    heroX += facing*speed*96.0f*dt;

    int frame = CurrentFrame();
    float scale = 5.0f;
    Rectangle src = { (float)frame*FW, 0, (float)(FW*facing), FH };     // A negative width flips the sprite
    Rectangle dst = { heroX, GROUND, FW*scale, FH*scale };

    BeginDrawing();
        ClearBackground((Color){ 120, 190, 235, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, (int)GROUND, (Color){ 90, 150, 230, 255 }, (Color){ 250, 220, 190, 255 });
        DrawRectangle(0, (int)GROUND, SCREEN_WIDTH, SCREEN_HEIGHT - (int)GROUND, (Color){ 70, 120, 70, 255 });
        for (int x = -((int)(heroX*0.0f)); x < SCREEN_WIDTH; x += 40) DrawRectangle(x, (int)GROUND, 20, 4, (Color){ 90, 150, 90, 255 });
        DrawEllipse((int)heroX, (int)GROUND, FW*scale*0.35f, 9, Fade(BLACK, 0.3f));
        DrawTexturePro(sheet, src, (Rectangle){ dst.x, dst.y, dst.width, dst.height }, (Vector2){ FW*scale/2, FH*scale }, 0.0f, WHITE);

        // The whole sheet, with the playing frame marked
        for (int i = 0; i < FRAMES; i++)
        {
            Vector2 pos = { 20.0f + i*50, 358 };
            DrawRectangle((int)pos.x - 2, (int)pos.y - 2, FW + 4, FH + 4, (i == frame)? (Color){ 255, 220, 90, 255 } : (Color){ 40, 80, 50, 255 });
            DrawRectangle((int)pos.x, (int)pos.y, FW, FH, (Color){ 50, 95, 60, 255 });
            DrawTextureRec(sheet, (Rectangle){ (float)i*FW, 0, FW, FH }, pos, WHITE);
        }
        if (preview) DrawText(TextFormat("frame %d / 8", frame + 1), 14, 12, 28, WHITE);
        else
        {
            DrawText("Left/Right or click: turn    Up/Down or wheel: speed    Space: turn", 12, 12, 18, (Color){ 20, 30, 50, 255 });
            DrawText(TextFormat("speed %.1f   frame %d/8   facing %s", speed, frame + 1, (facing > 0)? "right" : "left"), 440, 380, 20, WHITE);
            DrawText("DrawTextureRec: one 32x48 cell of the sheet", 440, 410, 16, (Color){ 220, 240, 220, 255 });
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: walk cycle");

    Image img = GenImageColor(FW*FRAMES, FH, BLANK);
    for (int i = 0; i < FRAMES; i++) PaintFrame(&img, i);
    sheet = LoadTextureFromImage(img);
    SetTextureFilter(sheet, TEXTURE_FILTER_POINT);
    UnloadImage(img);

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadTexture(sheet);
    CloseWindow();
    return 0;
}
