// Custom blending: three draggable discs mixed by rlSetBlendFactors recipes, with a live swatch of every recipe beside
#include "raylib.h"
#include "raymath.h"
#include "recipes.h"

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450

static const Rectangle stage = { 12, 44, 470, 394 };
static Vector2 discs[3] = { { 0.38f, 0.38f }, { 0.62f, 0.38f }, { 0.5f, 0.62f } };     // Fractions of the stage
static int selected = 1, dragging = -1;
static bool preview = false;
static float elapsed = 0;

static Rectangle SwatchRect(int i) { return (Rectangle){ 498.0f + (i%2)*152.0f, 44.0f + (i/2)*99.0f, 146, 78 }; }

// Draws the three discs into an area with the given recipe; the area is clipped with the scissor test
static void DrawMix(Rectangle area, const Recipe *recipe, float discRadius)
{
    BeginScissorMode((int)area.x, (int)area.y, (int)area.width, (int)area.height);
        DrawRectangleRec(area, recipe->background);
        BeginRecipe(recipe);
            for (int i = 0; i < 3; i++)
            {
                Color inner = DiscColor(recipe, i);
                Color outer = (recipe->identity.a == 0)? Fade(inner, 0.0f) : recipe->identity;     // Fade out to "no change"
                Vector2 centre = { area.x + discs[i].x*area.width, area.y + discs[i].y*area.height };
                DrawCircleGradient(centre, discRadius, inner, outer);
            }
        EndBlendMode();
    EndScissorMode();
}

static void UpdateDrawFrame(void)
{
    float dt = GetFrameTime();
    elapsed += dt;
    Vector2 mouse = GetMousePosition();

    if (preview)
    {
        // The autopilot weaves the discs through each other and changes recipe every few seconds
        for (int i = 0; i < 3; i++)
            discs[i] = (Vector2){ 0.5f + 0.2f*sinf(elapsed*0.9f + i*2.1f), 0.5f + 0.17f*sinf(elapsed*1.3f + i*2.1f + 1.0f) };
        selected = ((int)(elapsed/2.4f))%RECIPE_COUNT;
    }
    else
    {
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT))
        {
            for (int i = 0; i < RECIPE_COUNT; i++) if (CheckCollisionPointRec(mouse, SwatchRect(i))) selected = i;
            float best = 70;
            for (int i = 0; i < 3; i++)
            {
                float d = Vector2Distance(mouse, (Vector2){ stage.x + discs[i].x*stage.width, stage.y + discs[i].y*stage.height });
                if (d < best) { best = d; dragging = i; }
            }
        }
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) dragging = -1;
        if (dragging >= 0)
            discs[dragging] = (Vector2){ Clamp((mouse.x - stage.x)/stage.width, 0.05f, 0.95f), Clamp((mouse.y - stage.y)/stage.height, 0.05f, 0.95f) };
        if (IsKeyPressed(KEY_RIGHT)) selected = (selected + 1)%RECIPE_COUNT;
        if (IsKeyPressed(KEY_LEFT)) selected = (selected + RECIPE_COUNT - 1)%RECIPE_COUNT;
        for (int k = 0; k < RECIPE_COUNT; k++) if (IsKeyPressed(KEY_ONE + k)) selected = k;
    }
    const Recipe *recipe = &recipes[selected];

    BeginDrawing();
        ClearBackground((Color){ 22, 22, 28, 255 });
        if (preview)
        {
            // A card shows one big mix and the recipe's name
            Rectangle full = { 0, 0, SCREEN_WIDTH, SCREEN_HEIGHT };
            DrawMix(full, recipe, 190);
            Color text = (recipe->background.r > 128)? (Color){ 30, 30, 40, 255 } : WHITE;
            DrawText(recipe->name, 24, 20, 56, text);
            DrawText(TextFormat("%s, %s", recipe->srcName, recipe->dstName), 24, SCREEN_HEIGHT - 44, 28, text);
        }
        else
        {
            DrawMix(stage, recipe, 130);
            DrawRectangleLinesEx(stage, 2, (Color){ 90, 94, 120, 255 });
            DrawRectangle((int)stage.x, (int)(stage.y + stage.height - 52), (int)stage.width, 52, (Color){ 12, 12, 18, 215 });
            DrawText(TextFormat("%s: %s", recipe->name, recipe->note), (int)stage.x + 10, (int)(stage.y + stage.height - 46), 18, WHITE);
            DrawText(TextFormat("src %s   dst %s   eq %s", recipe->srcName, recipe->dstName, recipe->eqName), (int)stage.x + 10, (int)(stage.y + stage.height - 24), 16, (Color){ 150, 220, 255, 255 });
            for (int i = 0; i < RECIPE_COUNT; i++)
            {
                Rectangle r = SwatchRect(i);
                DrawMix(r, &recipes[i], 34);
                bool on = (i == selected) || CheckCollisionPointRec(mouse, r);
                DrawRectangleLinesEx(r, (i == selected)? 3 : 1, on? WHITE : (Color){ 90, 94, 120, 255 });
                DrawText(TextFormat("%d %s", i + 1, recipes[i].name), (int)r.x, (int)(r.y + r.height + 4), 16, (i == selected)? WHITE : LIGHTGRAY);
            }
            DrawText("Drag the discs  |  Click a swatch or press 1-8 / Left, Right to change the blend", 12, 14, 18, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: custom blending");
#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif
    CloseWindow();
    return 0;
}
