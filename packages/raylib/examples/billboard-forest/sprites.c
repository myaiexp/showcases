// Sprite sheet for the forest: trees, bushes and soft light dots painted into Images
#include "sprites.h"

static Color Green(int v, int shade) { return (Color){ (unsigned char)(24 + v/3 + shade/3), (unsigned char)(80 + v + shade), (unsigned char)(44 + v/2), 255 }; }

static void Trunk(Image *img, int ox, int w, int top, Color c)
{
    ImageDrawRectangle(img, ox + 64 - w/2, top, w, CELL_H - top, c);
    ImageDrawRectangle(img, ox + 64 - w/2, top, w/3, CELL_H - top, (Color){ (unsigned char)(c.r*0.7f), (unsigned char)(c.g*0.7f), (unsigned char)(c.b*0.7f), 255 });
}

static void Pine(Image *img, int ox)
{
    Trunk(img, ox, 12, 130, (Color){ 96, 64, 40, 255 });
    for (int tier = 0; tier < 4; tier++)
    {
        int base = 150 - tier*34, top = base - 64, half = 54 - tier*9;
        Color c = Green(10 + tier*8, 0);
        ImageDrawTriangle(img, (Vector2){ (float)ox + 64, (float)top }, (Vector2){ (float)ox + 64 - half, (float)base }, (Vector2){ (float)ox + 64 + half, (float)base }, c);
        ImageDrawTriangle(img, (Vector2){ (float)ox + 64, (float)top }, (Vector2){ (float)ox + 64 - half, (float)base }, (Vector2){ (float)ox + 64 - half/3, (float)base }, Green(0, -16));
    }
}

static void Blob(Image *img, int cx, int cy, int r, int tone)
{
    ImageDrawCircle(img, cx, cy, r, Green(tone, -10));
    ImageDrawCircle(img, cx - r/6, cy - r/5, r*4/5, Green(tone, 8));
    ImageDrawCircle(img, cx - r/4, cy - r/3, r/2, Green(tone, 22));
}

static void Oak(Image *img, int ox)
{
    Trunk(img, ox, 18, 100, (Color){ 104, 70, 44, 255 });
    ImageDrawLine(img, ox + 64, 110, ox + 38, 80, (Color){ 104, 70, 44, 255 });
    ImageDrawLine(img, ox + 64, 110, ox + 92, 78, (Color){ 104, 70, 44, 255 });
    Blob(img, ox + 36, 78, 30, 14); Blob(img, ox + 92, 76, 30, 20); Blob(img, ox + 64, 52, 38, 28); Blob(img, ox + 64, 90, 28, 6);
}

static void Birch(Image *img, int ox)
{
    Trunk(img, ox, 10, 60, (Color){ 228, 226, 214, 255 });
    for (int y = 70; y < CELL_H - 6; y += 14) ImageDrawRectangle(img, ox + 59 + (y%3)*2, y, 5 + (y%2)*2, 3, (Color){ 30, 30, 30, 255 });
    Blob(img, ox + 64, 44, 34, 50); Blob(img, ox + 40, 70, 22, 44); Blob(img, ox + 88, 68, 24, 56);
}

static void Bush(Image *img, int ox)
{
    Blob(img, ox + 36, 150, 24, 4); Blob(img, ox + 92, 152, 22, 12); Blob(img, ox + 64, 140, 32, 22);
    for (int i = 0; i < 7; i++) ImageDrawCircle(img, ox + 34 + i*10, 140 + (i*37)%28, 3, (Color){ 220, 60, 70, 255 });
}

static void Tuft(Image *img, int ox)
{
    for (int i = 0; i < 9; i++)
    {
        float x = 30.0f + i*8.5f;
        ImageDrawLineEx(img, (Vector2){ (float)ox + x, CELL_H - 2 }, (Vector2){ (float)ox + x + (i - 4)*5, (float)CELL_H - 40 - (i%3)*14 }, 3, Green(20 + i*5, i*4));
    }
}

Texture2D MakeSheet(void)
{
    Image sheet = GenImageColor(CELL_W*KINDS, CELL_H, BLANK);
    Pine(&sheet, 0); Oak(&sheet, CELL_W); Birch(&sheet, CELL_W*2); Bush(&sheet, CELL_W*3); Tuft(&sheet, CELL_W*4);
    Texture2D tex = LoadTextureFromImage(sheet);
    SetTextureFilter(tex, TEXTURE_FILTER_BILINEAR);
    UnloadImage(sheet);
    return tex;
}

Texture2D MakeGlow(void)
{
    Image img = GenImageColor(64, 64, BLANK);
    ImageDrawCircleGradient(&img, (Vector2){ 32, 32 }, 31.0f, WHITE, BLANK);
    Texture2D tex = LoadTextureFromImage(img);
    SetTextureFilter(tex, TEXTURE_FILTER_BILINEAR);
    UnloadImage(img);
    return tex;
}
