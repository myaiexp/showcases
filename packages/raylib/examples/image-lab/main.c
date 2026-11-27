// Image lab: a painted-in-code scene run through the Image* filters, with a before/after slider
#include "raylib.h"
#include "raymath.h"
#include <math.h>
#include <stdio.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define IMG_W 400
#define IMG_H 225
#define VIEW_X 16
#define VIEW_Y 56
#define VIEW_W 560
#define VIEW_H 315
#define OP_COUNT 13

typedef struct Op { const char *name; const char *unit; int min, max, value; } Op;

static Op ops[OP_COUNT] = {
    { "Original", "", 0, 0, 0 },
    { "ColorGrayscale", "", 0, 0, 0 },
    { "ColorContrast", "", -100, 100, 60 },
    { "ColorBrightness", "", -255, 255, 70 },
    { "ColorInvert", "", 0, 0, 0 },
    { "ColorTint (hue)", " deg", 0, 359, 200 },
    { "BlurGaussian", " px", 1, 24, 6 },
    { "Dither", " bits", 1, 5, 2 },
    { "FlipHorizontal", "", 0, 0, 0 },
    { "FlipVertical", "", 0, 0, 0 },
    { "Rotate", " deg", -180, 180, 25 },
    { "Convolution: sharpen", "", 0, 0, 0 },
    { "Convolution: emboss", "", 0, 0, 0 },
};

static Image source;
static Texture2D before, after;
static int current = 6;
static float split = 0.5f;
static bool dragging = false;
static bool preview = false;
static float autoTimer = 0.0f;

// The "photograph": sky, sun, mountains, hills, a lake and trees, all drawn with Image* calls
static Image PaintScene(void)
{
    Image img = GenImageColor(IMG_W, IMG_H, BLACK);
    ImageDrawRectangleGradientEx(&img, (Rectangle){ 0, 0, IMG_W, 150 }, (Color){ 40, 70, 160, 255 }, (Color){ 250, 150, 90, 255 }, (Color){ 255, 220, 140, 255 }, (Color){ 90, 120, 200, 255 });
    ImageDrawCircleGradient(&img, (Vector2){ 290, 100 }, 70, (Color){ 255, 250, 200, 255 }, (Color){ 255, 160, 80, 0 });
    ImageDrawCircle(&img, 290, 100, 20, (Color){ 255, 252, 225, 255 });
    ImageDrawTriangle(&img, (Vector2){ 20, 150 }, (Vector2){ 120, 60 }, (Vector2){ 230, 150 }, (Color){ 90, 90, 130, 255 });
    ImageDrawTriangle(&img, (Vector2){ 150, 150 }, (Vector2){ 250, 80 }, (Vector2){ 380, 150 }, (Color){ 70, 70, 110, 255 });
    ImageDrawTriangle(&img, (Vector2){ 100, 78 }, (Vector2){ 120, 60 }, (Vector2){ 142, 80 }, (Color){ 240, 240, 250, 255 });
    ImageDrawCircle(&img, 80, 230, 110, (Color){ 40, 110, 60, 255 });
    ImageDrawCircle(&img, 300, 250, 130, (Color){ 30, 90, 50, 255 });
    ImageDrawCircle(&img, 190, 270, 120, (Color){ 55, 130, 70, 255 });
    ImageDrawRectangleGradientEx(&img, (Rectangle){ 130, 160, 140, 40 }, (Color){ 250, 190, 130, 255 }, (Color){ 120, 150, 210, 255 }, (Color){ 60, 100, 170, 255 }, (Color){ 250, 190, 130, 255 });
    for (int i = 0; i < 9; i++)
    {
        int x = 20 + i*44 + (i%3)*9, y = 175 + (i%2)*28;
        ImageDrawRectangle(&img, x - 1, y + 10, 3, 8, (Color){ 70, 40, 25, 255 });
        ImageDrawTriangle(&img, (Vector2){ (float)x - 8, (float)y + 12 }, (Vector2){ (float)x, (float)y - 8 }, (Vector2){ (float)x + 8, (float)y + 12 }, (Color){ 15, 60, 35, 255 });
    }
    for (int i = 0; i < 3; i++)
    {
        ImageDrawLine(&img, 60 + i*30, 40 + i*6, 66 + i*30, 36 + i*6, (Color){ 30, 30, 50, 255 });
        ImageDrawLine(&img, 66 + i*30, 36 + i*6, 72 + i*30, 40 + i*6, (Color){ 30, 30, 50, 255 });
    }
    ImageDrawText(&img, "Hillside, 6pm", 8, 8, 10, (Color){ 255, 255, 255, 220 });
    return img;
}

// Copy the source, apply the selected operation, upload the result
static void Apply(void)
{
    Image img = ImageCopy(source);
    int v = ops[current].value;
    const float sharpen[9] = { 0, -1, 0, -1, 5, -1, 0, -1, 0 };
    const float emboss[9] = { -2, -1, 0, -1, 1, 1, 0, 1, 2 };
    switch (current)
    {
        case 1: ImageColorGrayscale(&img); break;
        case 2: ImageColorContrast(&img, v); break;
        case 3: ImageColorBrightness(&img, v); break;
        case 4: ImageColorInvert(&img); break;
        case 5: ImageColorTint(&img, ColorFromHSV((float)v, 0.55f, 1.0f)); break;
        case 6: ImageBlurGaussian(&img, v); break;
        case 7: ImageDither(&img, v, v, v, 8); break;
        case 8: ImageFlipHorizontal(&img); break;
        case 9: ImageFlipVertical(&img); break;
        case 10:
            ImageRotate(&img, v);       // Grows the canvas to fit: crop the middle back
            ImageCrop(&img, (Rectangle){ (img.width - IMG_W)/2.0f, (img.height - IMG_H)/2.0f, IMG_W, IMG_H });
            break;
        case 11: ImageKernelConvolution(&img, sharpen, 9); break;
        case 12: ImageKernelConvolution(&img, emboss, 9); break;
        default: break;
    }
    if (img.width != IMG_W || img.height != IMG_H) ImageResize(&img, IMG_W, IMG_H);
    if (after.id != 0) UnloadTexture(after);
    after = LoadTextureFromImage(img);
    SetTextureFilter(after, TEXTURE_FILTER_BILINEAR);
    UnloadImage(img);
}

static void Select(int op) { current = (op + OP_COUNT)%OP_COUNT; Apply(); }

static void UpdateDrawFrame(void)
{
    Rectangle view = { VIEW_X, VIEW_Y, VIEW_W, VIEW_H };
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        autoTimer += GetFrameTime();
        if (autoTimer > 2.2f) { autoTimer = 0; Select(current + 1); }
        split = 0.5f + 0.4f*sinf((float)GetTime()*1.3f);
    }
    else
    {
        if (IsKeyPressed(KEY_DOWN)) Select(current + 1);
        if (IsKeyPressed(KEY_UP)) Select(current - 1);
        Op *op = &ops[current];
        int step = (int)GetMouseWheelMove() + (IsKeyPressedRepeat(KEY_RIGHT) || IsKeyPressed(KEY_RIGHT)) - (IsKeyPressedRepeat(KEY_LEFT) || IsKeyPressed(KEY_LEFT));
        if (step != 0 && op->max > op->min)
        {
            op->value += step*((op->max - op->min > 100)? 5 : 1);
            if (op->value > op->max) op->value = op->max;
            if (op->value < op->min) op->value = op->min;
            Apply();
        }
        for (int i = 0; i < OP_COUNT; i++)
            if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(mouse, (Rectangle){ 592, 56.0f + i*24, 196, 24 })) Select(i);
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT) && CheckCollisionPointRec(mouse, view)) dragging = true;
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) dragging = false;
        if (dragging) split = Clamp((mouse.x - VIEW_X)/VIEW_W, 0.0f, 1.0f);
    }

    float sx = VIEW_X + split*VIEW_W;
    Rectangle src = { 0, 0, IMG_W, IMG_H };
    BeginDrawing();
        ClearBackground((Color){ 22, 24, 32, 255 });
        DrawText(TextFormat("Image%s", ops[current].name), 16, 14, 28, RAYWHITE);
        DrawTexturePro(after, src, view, (Vector2){ 0, 0 }, 0, WHITE);
        BeginScissorMode(VIEW_X, VIEW_Y, (int)(sx - VIEW_X), VIEW_H);
            DrawTexturePro(before, src, view, (Vector2){ 0, 0 }, 0, WHITE);
        EndScissorMode();
        DrawLineEx((Vector2){ sx, VIEW_Y }, (Vector2){ sx, VIEW_Y + VIEW_H }, 3, RAYWHITE);
        DrawCircleV((Vector2){ sx, VIEW_Y + VIEW_H/2.0f }, 14, RAYWHITE);
        DrawText("<>", (int)sx - 11, VIEW_Y + VIEW_H/2 - 8, 20, DARKGRAY);
        DrawText("before", VIEW_X + 8, VIEW_Y + VIEW_H - 28, 20, RAYWHITE);
        DrawText("after", VIEW_X + VIEW_W - 62, VIEW_Y + VIEW_H - 28, 20, RAYWHITE);
        DrawRectangleLinesEx(view, 2, (Color){ 70, 76, 96, 255 });

        if (!preview)
        {
            for (int i = 0; i < OP_COUNT; i++)
            {
                Rectangle r = { 592, 56.0f + i*24, 196, 24 };
                if (i == current) DrawRectangleRec(r, (Color){ 60, 80, 150, 255 });
                DrawText(ops[i].name, 600, (int)r.y + 3, 18, (i == current)? RAYWHITE : LIGHTGRAY);
            }
            Op *op = &ops[current];
            if (op->max > op->min) DrawText(TextFormat("value: %d%s", op->value, op->unit), 600, 378, 20, SKYBLUE);
            DrawText("Up/Down or click: filter    Left/Right or wheel: value    Drag the image: split", 16, 396, 16, LIGHTGRAY);
            DrawText("Each filter runs on a fresh ImageCopy of the 400x225 scene.", 16, 420, 16, GRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: image lab");
    source = PaintScene();
    before = LoadTextureFromImage(source);
    SetTextureFilter(before, TEXTURE_FILTER_BILINEAR);
    Apply();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadTexture(before);
    UnloadTexture(after);
    UnloadImage(source);
    CloseWindow();
    return 0;
}
