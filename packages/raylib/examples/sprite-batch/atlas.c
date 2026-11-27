// A 4x4 atlas of white glyph shapes drawn into an Image in code
#include "atlas.h"
#include <math.h>

#define BIG 128                 // Tiles are drawn at 128 px and shrunk to 64 for smooth edges

static void Poly(Image *img, float cx, float cy, float radius, int sides, float rotation)
{
    Vector2 pts[12];
    pts[0] = (Vector2){ cx, cy };
    for (int i = 0; i <= sides; i++)
    {
        float a = rotation + i*2*PI/sides;
        pts[i + 1] = (Vector2){ cx + radius*cosf(a), cy + radius*sinf(a) };
    }
    ImageDrawTriangleFan(img, pts, sides + 2, WHITE);
}

Texture2D MakeAtlas(void)
{
    Image img = GenImageColor(4*BIG, 4*BIG, BLANK);
    for (int t = 0; t < ATLAS_TILES; t++)
    {
        float cx = (t%4)*BIG + BIG/2.0f, cy = (t/4)*BIG + BIG/2.0f, r = BIG*0.42f;
        switch (t)
        {
            case 0: ImageDrawCircleV(&img, (Vector2){ cx, cy }, (int)r, WHITE); break;
            case 1: for (int k = 0; k < 10; k++) ImageDrawCircleLinesV(&img, (Vector2){ cx, cy }, (int)r - k, WHITE); break;
            case 2: Poly(&img, cx, cy, r*1.15f, 4, 0); break;
            case 3: for (int k = 0; k < 8; k++) Poly(&img, cx, cy, (k%2)? r*0.38f : r*1.1f, 4, k*PI/4*0 + (k%2)*PI/4); break;
            case 4: ImageDrawRectangle(&img, (int)(cx - r), (int)(cy - 14), (int)(2*r), 28, WHITE); ImageDrawRectangle(&img, (int)(cx - 14), (int)(cy - r), 28, (int)(2*r), WHITE); break;
            case 5: Poly(&img, cx, cy + 6, r*1.2f, 3, -PI/2); break;
            case 6: ImageDrawRectangle(&img, (int)(cx - r*0.85f), (int)(cy - r*0.85f), (int)(r*1.7f), (int)(r*1.7f), WHITE); break;
            case 7: Poly(&img, cx, cy, r*1.05f, 6, 0); break;
            case 8: ImageDrawCircleGradient(&img, (Vector2){ cx, cy }, r*1.2f, WHITE, (Color){ 255, 255, 255, 0 }); break;
            case 9: ImageDrawLineEx(&img, (Vector2){ cx - r, cy - r }, (Vector2){ cx + r, cy + r }, 24, WHITE); ImageDrawLineEx(&img, (Vector2){ cx - r, cy + r }, (Vector2){ cx + r, cy - r }, 24, WHITE); break;
            case 10: ImageDrawCircleV(&img, (Vector2){ cx, cy }, (int)r, WHITE); ImageDrawCircleV(&img, (Vector2){ cx + r*0.35f, cy }, (int)(r*0.8f), BLANK); break;
            case 11: for (int k = -1; k <= 1; k++) ImageDrawRectangle(&img, (int)(cx - r), (int)(cy + k*r*0.7f - 11), (int)(2*r), 22, WHITE); break;
            case 12: for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) ImageDrawCircleV(&img, (Vector2){ cx + a*r*0.7f, cy + b*r*0.7f }, 14, WHITE); break;
            case 13: Poly(&img, cx, cy - 6, r*1.2f, 3, PI/2); break;
            case 14: ImageDrawLineEx(&img, (Vector2){ cx - r*0.7f, cy - r*0.8f }, (Vector2){ cx + r*0.5f, cy }, 24, WHITE); ImageDrawLineEx(&img, (Vector2){ cx + r*0.5f, cy }, (Vector2){ cx - r*0.7f, cy + r*0.8f }, 24, WHITE); break;
            default: for (int k = 0; k < 3; k++) { ImageDrawCircleV(&img, (Vector2){ cx, cy }, (int)(r*(1 - k*0.33f)), (k%2)? BLANK : WHITE); } break;
        }
    }
    ImageResize(&img, 256, 256);
    Texture2D tex = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureFilter(tex, TEXTURE_FILTER_BILINEAR);
    return tex;
}
