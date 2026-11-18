// Flags: three flag designs painted into images with raylib's Image drawing functions
#include "flags.h"

const char *flagNames[FLAG_COUNT] = { "Sunrise", "Compass", "Finish line" };

Texture2D GenFlagTexture(int design)
{
    const int w = 512, h = 320;
    Image img = GenImageColor(w, h, WHITE);
    if (design == 0)
    {
        // Horizontal bands and a rising sun
        const Color bands[5] = { { 18, 52, 96, 255 }, { 38, 112, 140, 255 }, { 244, 232, 200, 255 }, { 240, 150, 60, 255 }, { 200, 60, 50, 255 } };
        for (int i = 0; i < 5; i++) ImageDrawRectangle(&img, 0, i*h/5, w, h/5 + 1, bands[i]);
        ImageDrawCircle(&img, w/2, h*3/5, 100, (Color){ 255, 214, 90, 255 });
        ImageDrawCircle(&img, w/2, h*3/5, 70, (Color){ 255, 236, 150, 255 });
        ImageDrawRectangle(&img, 0, h*3/5, w, h*2/5, (Color){ 200, 60, 50, 255 });
        ImageDrawRectangle(&img, 0, h*3/5, w, 8, (Color){ 244, 232, 200, 255 });
        for (int i = 0; i < 12; i++)
        {
            float a = PI*(1.0f + i/11.0f);
            ImageDrawLineEx(&img, (Vector2){ w/2.0f + cosf(a)*110.0f, h*0.6f + sinf(a)*110.0f }, (Vector2){ w/2.0f + cosf(a)*150.0f, h*0.6f + sinf(a)*150.0f }, 5, (Color){ 255, 214, 90, 255 });
        }
    }
    else if (design == 1)
    {
        // A white cross and a gold star on a deep blue field
        ImageClearBackground(&img, (Color){ 28, 44, 120, 255 });
        ImageDrawRectangle(&img, 0, h/2 - 26, w, 52, (Color){ 240, 240, 250, 255 });
        ImageDrawRectangle(&img, 150, 0, 52, h, (Color){ 240, 240, 250, 255 });
        ImageDrawRectangle(&img, 0, h/2 - 12, w, 24, (Color){ 210, 40, 60, 255 });
        ImageDrawRectangle(&img, 164, 0, 24, h, (Color){ 210, 40, 60, 255 });
        Vector2 c = { 360.0f, 160.0f };
        for (int i = 0; i < 5; i++)
        {
            float a0 = -PI/2 + i*2.0f*PI/5, a1 = a0 + 4.0f*PI/5;
            ImageDrawTriangle(&img, c, (Vector2){ c.x + cosf(a0)*70.0f, c.y + sinf(a0)*70.0f }, (Vector2){ c.x + cosf(a1)*70.0f, c.y + sinf(a1)*70.0f }, (Color){ 255, 210, 70, 255 });
        }
        ImageDrawCircle(&img, (int)c.x, (int)c.y, 24, (Color){ 255, 210, 70, 255 });
    }
    else
    {
        // A chequered finish flag, white and charcoal
        UnloadImage(img);
        img = GenImageChecked(w, h, 8, 5, (Color){ 245, 245, 245, 255 }, (Color){ 30, 30, 36, 255 });
    }
    Texture2D t = LoadTextureFromImage(img);
    UnloadImage(img);
    SetTextureFilter(t, TEXTURE_FILTER_BILINEAR);
    return t;
}
