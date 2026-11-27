// Card shuffler: LoadRandomSequence deals a deck, and the same SetRandomSeed brings the same shuffle back
#include "raylib.h"
#include "raymath.h"
#include <math.h>

#if defined(PLATFORM_WEB)
    #include <emscripten/emscripten.h>
#endif

#define SCREEN_WIDTH 800
#define SCREEN_HEIGHT 450
#define DECK 52
#define DEALT 10
#define CARD_W 56.0f
#define CARD_H 80.0f
#define STEP 0.11f
#define FLIGHT 0.45f

static bool preview = false;            // Gallery card: deals again and again, alternating same and different seeds
static unsigned int seed = 42;
static bool sameSeed = true;            // Whether the second row is shuffled with the same seed
static int *rows[2] = { NULL, NULL };   // Each a permutation of 0..51 from LoadRandomSequence
static float dealClock = 0.0f, cycle = 0.0f;
static const Color suitColor[4] = { { 224, 64, 80, 255 }, { 232, 90, 70, 255 }, { 34, 38, 54, 255 }, { 34, 38, 54, 255 } };
static const Color chipColor[4] = { { 236, 80, 96, 255 }, { 245, 160, 70, 255 }, { 70, 190, 150, 255 }, { 110, 120, 230, 255 } };
static const char *rankName[13] = { "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K" };

static void Shuffle(void)
{
    for (int r = 0; r < 2; r++)
    {
        if (rows[r]) UnloadRandomSequence(rows[r]);
        SetRandomSeed((r == 1 && !sameSeed)? seed + 1 : seed);       // The same seed puts the generator in the same state...
        rows[r] = LoadRandomSequence(DECK, 0, DECK - 1);             // ...so the same sequence comes out
    }
    dealClock = 0.0f;
}

static void DrawSuit(int suit, Vector2 c, float s, Color col)
{
    switch (suit)
    {
        case 0:
            DrawCircleV((Vector2){ c.x - 0.25f*s, c.y - 0.15f*s }, 0.27f*s, col); DrawCircleV((Vector2){ c.x + 0.25f*s, c.y - 0.15f*s }, 0.27f*s, col);
            DrawTriangle((Vector2){ c.x - 0.5f*s, c.y - 0.02f*s }, (Vector2){ c.x, c.y + 0.55f*s }, (Vector2){ c.x + 0.5f*s, c.y - 0.02f*s }, col); break;
        case 1: DrawPoly(c, 4, 0.58f*s, 0.0f, col); break;
        case 2:
            DrawCircleV((Vector2){ c.x, c.y - 0.25f*s }, 0.26f*s, col); DrawCircleV((Vector2){ c.x - 0.28f*s, c.y + 0.1f*s }, 0.26f*s, col); DrawCircleV((Vector2){ c.x + 0.28f*s, c.y + 0.1f*s }, 0.26f*s, col);
            DrawTriangle((Vector2){ c.x, c.y }, (Vector2){ c.x - 0.15f*s, c.y + 0.55f*s }, (Vector2){ c.x + 0.15f*s, c.y + 0.55f*s }, col); break;
        default:
            DrawCircleV((Vector2){ c.x - 0.25f*s, c.y + 0.1f*s }, 0.27f*s, col); DrawCircleV((Vector2){ c.x + 0.25f*s, c.y + 0.1f*s }, 0.27f*s, col);
            DrawTriangle((Vector2){ c.x, c.y - 0.55f*s }, (Vector2){ c.x - 0.5f*s, c.y + 0.02f*s }, (Vector2){ c.x + 0.5f*s, c.y + 0.02f*s }, col);
            DrawTriangle((Vector2){ c.x, c.y + 0.1f*s }, (Vector2){ c.x - 0.15f*s, c.y + 0.58f*s }, (Vector2){ c.x + 0.15f*s, c.y + 0.58f*s }, col); break;
    }
}

// A card centred on c, `flip` from 0 (back up) to 1 (face up), turning about its vertical axis
static void DrawCard(int card, Vector2 c, float flip, float lift)
{
    float w = CARD_W*fabsf(cosf(flip*PI)), h = CARD_H;
    Rectangle r = { c.x - w/2.0f, c.y - h/2.0f - lift, w, h };
    DrawRectangleRounded((Rectangle){ r.x + 3, r.y + 5 + lift, r.width, r.height }, 0.12f, 6, Fade(BLACK, 0.3f));
    if (flip < 0.5f)
    {
        DrawRectangleRounded(r, 0.12f, 6, RAYWHITE);
        Rectangle in = { r.x + w*0.1f, r.y + 5, w*0.8f, h - 10 };
        DrawRectangleRounded(in, 0.12f, 6, (Color){ 70, 84, 190, 255 });
        for (int i = 1; i < 5; i++) DrawLineEx((Vector2){ in.x, in.y + i*in.height/5 }, (Vector2){ in.x + in.width, in.y + i*in.height/5 - 8 }, 2.0f, Fade(WHITE, 0.25f));
    }
    else
    {
        int suit = card/13, rank = card%13;
        DrawRectangleRounded(r, 0.12f, 6, (Color){ 250, 248, 240, 255 });
        if (w > 30.0f)
        {
            DrawText(rankName[rank], (int)(c.x - w/2.0f) + 5, (int)(r.y) + 4, 20, suitColor[suit]);
            DrawSuit(suit, (Vector2){ c.x, c.y - lift + 12.0f }, 24.0f*(w/CARD_W), suitColor[suit]);
        }
    }
}

static void UpdateDrawFrame(void)
{
    float dt = fminf(GetFrameTime(), 0.1f);
    if (preview)
    {
        cycle += dt;
        if (cycle > 7.5f) { cycle = 0.0f; seed++; sameSeed = (seed%2 == 0); Shuffle(); }
    }
    else
    {
        if (IsKeyPressed(KEY_SPACE) || IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) Shuffle();
        if (IsKeyPressed(KEY_UP) || IsKeyPressed(KEY_N)) { seed++; Shuffle(); }
        if (IsKeyPressed(KEY_DOWN) && seed > 0) { seed--; Shuffle(); }
        if (IsKeyPressed(KEY_D)) { sameSeed = !sameSeed; Shuffle(); }
    }
    dealClock += dt;

    int matches = 0;
    for (int i = 0; i < DECK; i++) if (rows[0][i] == rows[1][i]) matches++;

    BeginDrawing();
        ClearBackground((Color){ 18, 74, 54, 255 });
        DrawRectangleGradientV(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, Fade(BLACK, 0.0f), Fade(BLACK, 0.35f));
        DrawEllipse(SCREEN_WIDTH/2, 170, 390, 130, (Color){ 22, 88, 64, 255 });
        for (int r = 0; r < 2; r++)
        {
            float y = 82.0f + r*112.0f;
            DrawText(TextFormat("%s  seed %u", r == 0? "Shuffle" : (sameSeed? "Reshuffle" : "Other seed"), (r == 1 && !sameSeed)? seed + 1 : seed), 122, (int)y - 26, 20, (r == 1 && !sameSeed)? ORANGE : RAYWHITE);
        }
        // The deck, and the cards flying out of it in turn, one row at a time
        for (int i = 0; i < 4; i++) DrawCard(0, (Vector2){ 52.0f - i*2.0f, 174.0f - i*2.0f }, 0.0f, 0.0f);
        for (int n = 0; n < DEALT*2; n++)
        {
            int r = n%2, i = n/2;
            float t = dealClock - n*STEP;
            if (t < 0.0f) continue;
            float u = Clamp(t/FLIGHT, 0.0f, 1.0f), e = 1.0f - powf(1.0f - u, 3.0f);
            Vector2 from = { 52.0f, 174.0f }, to = { 152.0f + i*66.0f, 122.0f + r*112.0f };
            Vector2 p = Vector2Lerp(from, to, e);
            float flip = Clamp((t - FLIGHT)/0.3f, 0.0f, 1.0f);
            DrawCard(rows[r][i], p, flip, sinf(u*PI)*26.0f);
        }

        // The whole order of each shuffle, one chip per card: a red frame wherever the two differ
        DrawText("Full 52-card order", 20, 296, 20, LIGHTGRAY);
        for (int r = 0; r < 2; r++)
            for (int i = 0; i < DECK; i++)
            {
                int card = rows[r][i]; Rectangle c = { 18.0f + i*14.7f, 326.0f + r*28.0f, 12.0f, 22.0f };
                DrawRectangleRec(c, ColorBrightness(chipColor[card/13], -0.45f + 0.7f*(card%13)/12.0f));
                if (rows[0][i] != rows[1][i]) DrawRectangleLinesEx(c, 2.0f, RED);
            }
        bool same = (matches == DECK);
        const char *verdict = same? "Identical: same seed, same shuffle" : TextFormat("Different: %d of 52 positions match", matches);
        DrawText(verdict, 20, 388, preview? 30 : 24, same? (Color){ 150, 255, 170, 255 } : ORANGE);
        if (!preview)
        {
            DrawText("Space: deal again   Up/Down: seed   D: other seed in row 2", 20, 420, 20, LIGHTGRAY);
            DrawText(TextFormat("LoadRandomSequence(52, 0, 51) after SetRandomSeed(%u)", seed), 20, 20, 20, LIGHTGRAY);
        }
    EndDrawing();
}

int main(int argc, char *argv[])
{
    preview = (argc > 1) && TextIsEqual(argv[1], "--preview");
    InitWindow(SCREEN_WIDTH, SCREEN_HEIGHT, "raylib: card shuffler");
    Shuffle();

#if defined(PLATFORM_WEB)
    emscripten_set_main_loop(UpdateDrawFrame, 0, 1);
#else
    SetTargetFPS(60);
    while (!WindowShouldClose()) UpdateDrawFrame();
#endif

    UnloadRandomSequence(rows[0]);
    UnloadRandomSequence(rows[1]);
    CloseWindow();
    return 0;
}
