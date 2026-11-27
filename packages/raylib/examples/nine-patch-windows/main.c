// Nine-patch windows: draggable, resizable panels stretched from one 48x48 code-drawn frame
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define WINDOWS 4
#define STYLES 3
#define BORDER 10               // Left, right and bottom border of the frame texture
#define TITLE 30                // Top border: the title bar
#define MIN_W 150
#define MIN_H 100

typedef struct Window { Rectangle rect; const char *title; int kind; int style; } Window;

static Texture2D frames[STYLES];
static Window windows[WINDOWS];
static int dragging = -1, resizing = -1;
static Vector2 grabOffset;
static bool preview = false;

// A 48x48 frame: title bar on top, thin borders elsewhere, a plain 28x8 middle that stretches freely
static Texture2D PaintFrame(Color rim, Color barTop, Color barBottom, Color body)
{
    Image img = GenImageColor(48, 48, rim);
    ImageDrawRectangleGradientEx(&img, (Rectangle){ 2, 2, 44, 26 }, barTop, barBottom, barBottom, barTop);
    ImageDrawRectangle(&img, 2, 28, 44, 18, ColorBrightness(rim, 0.25f));
    ImageDrawRectangle(&img, BORDER - 2, TITLE - 2, 48 - 2*BORDER + 4, 48 - TITLE - BORDER + 4, ColorBrightness(rim, -0.5f));
    ImageDrawRectangle(&img, BORDER, TITLE, 48 - 2*BORDER, 48 - TITLE - BORDER, body);
    ImageDrawRectangleLines(&img, 0, 0, 48, 48, BLACK);
    ImageDrawCircle(&img, 5, 14, 2, ColorBrightness(barTop, 0.5f));                 // Rivets in the title bar ends
    ImageDrawCircle(&img, 42, 14, 2, ColorBrightness(barTop, 0.5f));
    ImageDrawCircle(&img, 5, 42, 2, ColorBrightness(rim, 0.6f));
    ImageDrawCircle(&img, 42, 42, 2, ColorBrightness(rim, 0.6f));
    Texture2D tex = LoadTextureFromImage(img);
    UnloadImage(img);
    return tex;
}

static Rectangle Inner(Rectangle r) { return (Rectangle){ r.x + BORDER, r.y + TITLE, r.width - 2*BORDER, r.height - TITLE - BORDER }; }
static Rectangle Handle(Rectangle r) { return (Rectangle){ r.x + r.width - 18, r.y + r.height - 18, 18, 18 }; }

static void DrawContent(Window *w, float t)
{
    Rectangle in = Inner(w->rect);
    BeginScissorMode((int)in.x, (int)in.y, (int)in.width, (int)in.height);
    if (w->kind == 0)           // Swatches
    {
        int cols = (int)(in.width/32);
        for (int i = 0; i < 24; i++)
            DrawRectangle((int)in.x + 6 + (i%cols)*32, (int)in.y + 6 + (i/cols)*32, 28, 28, ColorFromHSV(i*15.0f, 0.7f, 0.95f));
    }
    else if (w->kind == 1)      // Animated meters
    {
        for (int i = 0; i < 5; i++)
        {
            float v = 0.5f + 0.5f*sinf(t*(1.0f + i*0.5f) + i);
            DrawRectangle((int)in.x + 8, (int)in.y + 8 + i*22, (int)(in.width - 16), 16, Fade(BLACK, 0.4f));
            DrawRectangle((int)in.x + 8, (int)in.y + 8 + i*22, (int)((in.width - 16)*v), 16, ColorFromHSV(120.0f - v*110.0f, 0.8f, 0.95f));
        }
    }
    else if (w->kind == 2)      // Text
    {
        DrawText("Stretch me by the", (int)in.x + 8, (int)in.y + 8, 20, RAYWHITE);
        DrawText("lower-right corner.", (int)in.x + 8, (int)in.y + 32, 20, RAYWHITE);
        DrawText(TextFormat("%dx%d px", (int)w->rect.width, (int)w->rect.height), (int)in.x + 8, (int)in.y + 62, 20, YELLOW);
    }
    else                        // A little wave
    {
        for (int x = 0; x < (int)in.width - 12; x += 4)
            DrawCircle((int)in.x + 10 + x, (int)(in.y + in.height/2 + sinf(x*0.06f + t*3)*in.height*0.3f), 3, SKYBLUE);
    }
    EndScissorMode();
}

static void BringToFront(int i)
{
    Window w = windows[i];
    for (int k = i; k < WINDOWS - 1; k++) windows[k] = windows[k + 1];
    windows[WINDOWS - 1] = w;
}

static void UpdateDrawFrame(void)
{
    float t = (float)GetTime();
    Vector2 mouse = GetMousePosition();
    if (preview)
    {
        // Autopilot: windows drift on slow loops and breathe in size
        for (int i = 0; i < WINDOWS; i++)
        {
            Rectangle *r = &windows[i].rect;
            r->x = 60.0f + i*150 + sinf(t*0.7f + i*1.7f)*70;
            r->y = 70.0f + (i%2)*130 + cosf(t*0.5f + i)*35;
            r->width = 200 + sinf(t*0.9f + i*2.3f)*50;
            r->height = 150 + cosf(t*0.8f + i*0.7f)*35;
        }
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        {
            for (int i = WINDOWS - 1; i >= 0; i--)
            {
                Rectangle r = windows[i].rect;
                if (!CheckCollisionPointRec(mouse, r)) continue;
                bool onHandle = CheckCollisionPointRec(mouse, Handle(r));
                bool onTitle = mouse.y < r.y + TITLE;
                BringToFront(i);
                if (onHandle) resizing = WINDOWS - 1;
                else if (onTitle) { dragging = WINDOWS - 1; grabOffset = Vector2Subtract(mouse, (Vector2){ r.x, r.y }); }
                break;
            }
        }
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) dragging = resizing = -1;
        if (dragging >= 0)
        {
            windows[dragging].rect.x = mouse.x - grabOffset.x;
            windows[dragging].rect.y = mouse.y - grabOffset.y;
        }
        if (resizing >= 0)
        {
            Rectangle *r = &windows[resizing].rect;
            r->width = fmaxf(MIN_W, mouse.x - r->x + 6);
            r->height = fmaxf(MIN_H, mouse.y - r->y + 6);
        }
        if (IsKeyPressed(KEY_SPACE))     // Re-skin the front window
            windows[WINDOWS - 1].style = (windows[WINDOWS - 1].style + 1)%STYLES;
    }

    BeginDrawing();
        ClearBackground((Color){ 34, 40, 56, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, (Color){ 28, 34, 60, 255 }, (Color){ 60, 40, 70, 255 });
        for (int x = 0; x < SCREEN_WIDTH; x += 40) DrawLine(x, 0, x, SCREEN_HEIGHT, Fade(WHITE, 0.04f));
        for (int y = 0; y < SCREEN_HEIGHT; y += 40) DrawLine(0, y, SCREEN_WIDTH, y, Fade(WHITE, 0.04f));

        for (int i = 0; i < WINDOWS; i++)
        {
            Window *w = &windows[i];
            NPatchInfo info = { (Rectangle){ 0, 0, 48, 48 }, BORDER, TITLE, BORDER, BORDER, NPATCH_NINE_PATCH };
            DrawTextureNPatch(frames[w->style], info, w->rect, (Vector2){ 0, 0 }, 0.0f, WHITE);
            DrawText(w->title, (int)w->rect.x + 16, (int)w->rect.y + 5, 20, RAYWHITE);
            DrawContent(w, t);
            Rectangle h = Handle(w->rect);
            DrawTriangle((Vector2){ h.x + h.width - 2, h.y + 2 }, (Vector2){ h.x + 2, h.y + h.height - 2 }, (Vector2){ h.x + h.width - 2, h.y + h.height - 2 }, Fade(RAYWHITE, 0.6f));
        }
        if (!preview)
            DrawText("Drag a title bar to move. Drag the corner triangle to resize. Space: re-skin the front window", 12, SCREEN_HEIGHT - 26, 16, LIGHTGRAY);
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: nine-patch windows");

    frames[0] = PaintFrame((Color){ 110, 80, 50, 255 }, (Color){ 220, 160, 80, 255 }, (Color){ 140, 90, 40, 255 }, (Color){ 52, 38, 34, 255 });
    frames[1] = PaintFrame((Color){ 70, 90, 120, 255 }, (Color){ 110, 160, 220, 255 }, (Color){ 50, 80, 150, 255 }, (Color){ 24, 32, 54, 255 });
    frames[2] = PaintFrame((Color){ 100, 60, 110, 255 }, (Color){ 200, 110, 190, 255 }, (Color){ 110, 50, 130, 255 }, (Color){ 40, 24, 50, 255 });
    windows[0] = (Window){ { 40, 60, 230, 180 }, "Palette", 0, 0 };
    windows[1] = (Window){ { 300, 90, 250, 190 }, "Meters", 1, 1 };
    windows[2] = (Window){ { 520, 40, 240, 150 }, "Help", 2, 2 };
    windows[3] = (Window){ { 200, 230, 280, 160 }, "Signal", 3, 1 };

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    for (int i = 0; i < STYLES; i++) UnloadTexture(frames[i]);
    CloseWindow();
    return 0;
}
