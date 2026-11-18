// Scene: paints a 400x225 landscape as palette indices, and builds the 256-colour palettes it is seen through
#include "scene.h"
#include <math.h>
#include <stdlib.h>

// Colours rotate in these slices of the palette. Every other index is static.
const Cycle cycles[CYCLE_COUNT] = {
    { "waterfall", 64, 32, 14.0f }, { "river", 96, 32, 5.0f }, { "fire", 128, 32, 20.0f },
    { "aurora and clouds", 160, 32, 3.0f }, { "stars", 192, 8, 7.0f }, { "sparkle", 208, 16, 9.0f },
};
const char *moodNames[MOOD_COUNT] = { "Dusk", "Day", "Night" };

int CycleOfIndex(int index)
{
    for (int i = 0; i < CYCLE_COUNT; i++) if (index >= cycles[i].start && index < cycles[i].start + cycles[i].length) return i;
    return -1;
}

// Colours are blended along a list of stops, filling `count` palette entries from `start`
static void Fill(Color *pal, int start, int count, const Color *stops, int n)
{
    for (int i = 0; i < count; i++)
    {
        float f = (n > 1)? (float)i/(count - 1)*(n - 1) : 0.0f;
        int a = (int)f;
        if (a >= n - 1) a = n - 2;
        pal[start + i] = ColorLerp(stops[a], stops[a + 1], f - a);
    }
}

#define C(r, g, b) (Color){ r, g, b, 255 }
#define FILL(start, count, ...) do { const Color s_[] = { __VA_ARGS__ }; Fill(pal, start, count, s_, (int)(sizeof(s_)/sizeof(s_[0]))); } while (0)

void BuildPalette(int mood, Color *pal)
{
    for (int i = 0; i < 256; i++) pal[i] = C(255, 0, 255);
    // Fire and its colours do not depend on the hour
    FILL(128, 32, C(20, 0, 0), C(130, 12, 0), C(235, 65, 10), C(255, 160, 20), C(255, 235, 130), C(255, 160, 20), C(215, 50, 5), C(70, 0, 0), C(20, 0, 0));
    if (mood == 0)       // Dusk
    {
        FILL(0, 32, C(30, 20, 70), C(150, 60, 110), C(255, 150, 90));
        FILL(32, 16, C(120, 62, 112), C(76, 42, 92));
        FILL(48, 16, C(96, 52, 74), C(36, 24, 46));
        FILL(64, 32, C(40, 70, 140), C(150, 190, 245), C(245, 250, 255), C(150, 190, 245), C(40, 70, 140));
        FILL(96, 32, C(50, 40, 100), C(185, 90, 110), C(255, 165, 100), C(185, 90, 110), C(50, 40, 100));
        FILL(160, 32, C(250, 140, 130), C(205, 90, 140), C(250, 140, 130));
        FILL(192, 8, C(150, 110, 170), C(70, 44, 105), C(150, 110, 170));
        FILL(208, 16, C(80, 55, 110), C(255, 225, 190), C(80, 55, 110));
        FILL(224, 16, C(30, 24, 40), C(235, 125, 55));
        FILL(240, 16, C(20, 14, 30), C(10, 8, 18));
    }
    else if (mood == 1)  // Day
    {
        FILL(0, 32, C(60, 130, 225), C(130, 190, 240), C(225, 240, 250));
        FILL(32, 16, C(140, 170, 205), C(105, 135, 175));
        FILL(48, 16, C(125, 135, 112), C(60, 80, 68));
        FILL(64, 32, C(30, 110, 190), C(170, 220, 250), C(255, 255, 255), C(170, 220, 250), C(30, 110, 190));
        FILL(96, 32, C(30, 100, 170), C(95, 175, 225), C(30, 100, 170));
        FILL(160, 32, C(250, 252, 255), C(200, 222, 246), C(250, 252, 255));
        FILL(192, 8, C(62, 132, 226), C(66, 136, 228), C(62, 132, 226));
        FILL(208, 16, C(40, 120, 190), C(255, 255, 240), C(40, 120, 190));
        FILL(224, 16, C(72, 112, 62), C(130, 160, 80));
        FILL(240, 16, C(22, 62, 42), C(10, 40, 30));
    }
    else                 // Night
    {
        FILL(0, 32, C(4, 6, 24), C(14, 20, 60), C(40, 52, 104));
        FILL(32, 16, C(34, 40, 78), C(18, 22, 48));
        FILL(48, 16, C(30, 34, 60), C(8, 10, 22));
        FILL(64, 32, C(14, 30, 90), C(110, 140, 210), C(190, 215, 250), C(110, 140, 210), C(14, 30, 90));
        FILL(96, 32, C(8, 14, 50), C(36, 55, 115), C(8, 14, 50));
        FILL(160, 32, C(10, 70, 70), C(40, 230, 150), C(120, 80, 210), C(10, 70, 70));
        FILL(192, 8, C(255, 255, 255), C(60, 70, 120), C(255, 255, 255));
        FILL(208, 16, C(10, 16, 56), C(205, 225, 255), C(10, 16, 56));
        FILL(224, 16, C(8, 10, 18), C(240, 140, 60));
        FILL(240, 16, C(4, 6, 12), C(2, 3, 8));
    }
}

static Color *noise = NULL;
static float N(int x, int y)
{
    if (x < 0) x = 0;
    if (x >= SCENE_W) x = SCENE_W - 1;
    if (y < 0) y = 0;
    if (y >= SCENE_H) y = SCENE_H - 1;
    return noise[y*SCENE_W + x].r/255.0f;
}

static int Clampi(int v, int lo, int hi) { return (v < lo)? lo : (v > hi)? hi : v; }

Image GenIndexImage(void)
{
    Image img = GenImageColor(SCENE_W, SCENE_H, WHITE);
    Image perlin = GenImagePerlinNoise(SCENE_W, SCENE_H, 0, 0, 5.0f);
    noise = LoadImageColors(perlin);
    UnloadImage(perlin);
    Color *px = (Color *)img.data;
    #define PUT(x, y, v) do { if ((x) >= 0 && (x) < SCENE_W && (y) >= 0 && (y) < SCENE_H) px[(y)*SCENE_W + (x)] = (Color){ (unsigned char)(v), 255, 255, 255 }; } while (0)

    for (int y = 0; y < SCENE_H; y++)
    {
        for (int x = 0; x < SCENE_W; x++)
        {
            int idx = Clampi(y*31/140, 0, 31);                                   // Sky
            if (y > 14 && y < 95 && N(x, y/2 + 20) > 0.56f)                      // Aurora curtains and clouds
                idx = 160 + ((x + y*2 + (int)(N(x, y)*40.0f))%32);
            int farRidge = 98 + (int)(60.0f*(N(x, 5) - 0.35f));
            int nearRidge = 128 + (int)(70.0f*(N(x, 70) - 0.4f)) - (x > 215 && x < 300? 30 : 0);
            if (y >= farRidge) idx = 32 + Clampi((y - farRidge)/6 + (N(x, y) > 0.62f), 0, 15);
            if (y >= nearRidge) idx = 48 + Clampi((y - nearRidge)/5 + (int)(N(x, y)*7.0f) - 3, 0, 15);
            if (y >= 166 && y < 205) idx = 96 + (x/2 + (int)(11.0f*y + 6.0f*sinf(y*0.8f)))%32;              // River
            if (y >= 205) idx = 224 + (N(x, y) > 0.55f);                                                       // Bank
            PUT(x, y, idx);
        }
    }
    // Stars
    SetRandomSeed(11);
    for (int i = 0; i < 90; i++)
    {
        int x = GetRandomValue(0, SCENE_W - 1), y = GetRandomValue(0, 75);
        if (px[y*SCENE_W + x].r < 32) PUT(x, y, 192 + GetRandomValue(0, 7));
    }
    // The cliff, and the waterfall down its face. Colours rotate by index, so the index falls as y grows
    for (int y = 84; y < 168; y++)
    {
        for (int x = 226; x < 292; x++)
        {
            int top = 84 + (int)(10.0f*N(x, 30));
            if (y < top) continue;
            PUT(x, y, 48 + Clampi((int)(N(x, y)*12.0f) + (x - 226)/12 - 2, 0, 15));
        }
    }
    for (int y = 88; y < 168; y++)
    {
        int left = 247 - (y > 150? (y - 150)/3 : 0), right = 267 + (y > 150? (y - 150)/2 : 0);
        for (int x = left; x < right; x++)
        {
            int column = (x*7)%11;
            PUT(x, y, 64 + (((-y*3 - column*5) % 32) + 32)%32);
        }
    }
    // Pines
    const int treeX[5] = { 22, 58, 340, 372, 150 }, treeH[5] = { 96, 70, 100, 76, 52 };
    for (int t = 0; t < 5; t++)
    {
        for (int r = 0; r < treeH[t]; r++)
        {
            int y = 214 - r;
            int half = 3 + (int)((treeH[t] - r)*0.2f) - ((r/12)%2)*3 + (r < 10? 0 : 4)*(r%12 < 6);
            for (int x = treeX[t] - half; x <= treeX[t] + half; x++) PUT(x, y, 240 + ((x + y + t)%4 == 0? 2 : 0) + (x < treeX[t]? 0 : 1) + (r/16));
        }
    }
    // Fire glow on the bank, the logs, and the flames
    for (int y = 205; y < SCENE_H; y++)
    {
        for (int x = 20; x < 180; x++)
        {
            float d = sqrtf((float)((x - 95)*(x - 95)) + 3.0f*(y - 212)*(y - 212));
            if (d < 70.0f && px[y*SCENE_W + x].r >= 224) PUT(x, y, 224 + Clampi((int)(16.0f*(1.0f - d/70.0f)) + (N(x, y) > 0.6f), 0, 15));
        }
    }
    for (int i = -16; i <= 16; i++) { PUT(95 + i, 213 + abs(i)/6, 50); PUT(95 + i, 214 + abs(i)/6, 52); PUT(95 + i, 212 + abs(i)/6, 49); }
    for (int y = 166; y < 213; y++)
    {
        float up = (212.0f - y)/46.0f;
        float width = 15.0f*powf(1.0f - up, 1.2f) + 2.0f;
        for (int x = 70; x < 120; x++)
        {
            float wobble = 6.0f*(N(x, y) - 0.5f);
            if (fabsf(x - 95.0f + wobble) < width) PUT(x, y, 128 + (((int)(30.0f - up*28.0f*1.4f + N(x, y)*16.0f))%32 + 32)%32);
        }
    }
    // Glints on the river
    for (int i = 0; i < 160; i++) PUT(GetRandomValue(0, SCENE_W - 1), GetRandomValue(168, 203), 208 + GetRandomValue(0, 15));

    UnloadImageColors(noise);
    noise = NULL;
    return img;
}
