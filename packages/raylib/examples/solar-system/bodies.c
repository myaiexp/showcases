// Solar system data: the planets and moons, and the generated textures for them
#include "bodies.h"
#include "raymath.h"

const Body bodies[BODY_COUNT] = {
    { "Sun",      3.0f,  0.0f,     1.0f, 0.0f, -1, 3, { 255, 190, 60, 255 }, { 255, 90, 20, 255 }, false },
    { "Mercury",  0.6f, 6.5f,     88.0f, 0.5f, 0, 0, { 120, 112, 104, 255 }, { 190, 180, 170, 255 }, false },
    { "Venus",    0.95f, 9.0f,     225.0f, 2.1f, 0, 0, { 200, 150, 80, 255 }, { 240, 214, 150, 255 }, false },
    { "Earth",    1.0f, 12.2f,    365.0f, 4.0f, 0, 2, { 30, 80, 170, 255 }, { 60, 150, 70, 255 }, false },
    { "Moon",     0.28f, 2.0f,     27.3f, 0.0f, 3, 0, { 110, 110, 112, 255 }, { 190, 190, 190, 255 }, false },
    { "Mars",     0.75f, 15.3f,    687.0f, 1.0f, 0, 0, { 150, 70, 40, 255 }, { 220, 130, 80, 255 }, false },
    { "Jupiter",  2.7f, 21.0f,    4333.0f, 3.3f, 0, 1, { 190, 130, 90, 255 }, { 240, 220, 190, 255 }, false },
    { "Io",       0.3f, 4.2f,     1.77f, 0.0f, 6, 0, { 200, 180, 70, 255 }, { 240, 220, 120, 255 }, false },
    { "Europa",   0.28f, 5.0f,     3.55f, 1.5f, 6, 0, { 190, 170, 150, 255 }, { 240, 230, 220, 255 }, false },
    { "Ganymede", 0.42f, 5.9f,     7.15f, 3.0f, 6, 0, { 110, 100, 90, 255 }, { 180, 170, 160, 255 }, false },
    { "Callisto", 0.4f, 6.9f,     16.7f, 4.5f, 6, 0, { 70, 64, 60, 255 }, { 130, 120, 110, 255 }, false },
    { "Saturn",   2.3f, 28.5f,    10759.0f, 5.5f, 0, 1, { 200, 170, 110, 255 }, { 240, 224, 170, 255 }, true },
    { "Titan",    0.42f, 6.8f,     15.9f, 2.0f, 11, 0, { 190, 130, 60, 255 }, { 230, 180, 100, 255 }, false },
    { "Uranus",   1.5f, 34.0f,    30687.0f, 0.2f, 0, 1, { 120, 190, 200, 255 }, { 170, 230, 235, 255 }, false },
    { "Neptune",  1.45f, 39.0f,    60190.0f, 3.9f, 0, 1, { 40, 80, 200, 255 }, { 90, 140, 240, 255 }, false },
};

static Color Mix(Color a, Color b, float t)
{
    t = Clamp(t, 0.0f, 1.0f);
    return (Color){ (unsigned char)Lerp(a.r, b.r, t), (unsigned char)Lerp(a.g, b.g, t), (unsigned char)Lerp(a.b, b.b, t), 255 };
}

Texture2D MakePlanetTexture(const Body *body, int seed)
{
    const int w = 128, h = 64;
    Image noise = GenImagePerlinNoise(w, h, seed*53, seed*29, 4.0f);
    Image img = GenImageColor(w, h, body->a);
    for (int y = 0; y < h; y++)
    {
        for (int x = 0; x < w; x++)
        {
            float n = GetImageColor(noise, x, y).r/255.0f;
            float u = (n - 0.25f)*2.0f;
            Color c;
            if (body->style == 1) c = Mix(body->a, body->b, 0.5f + 0.5f*sinf(y*0.55f + n*5.0f));
            else if (body->style == 2)
            {
                float pole = fabsf(y - h/2.0f)/(h/2.0f);
                c = u < 0.55f ? Mix((Color){ 20, 60, 150, 255 }, body->a, u*1.5f + 0.2f) : Mix(body->b, (Color){ 190, 170, 110, 255 }, (u - 0.55f)*2.5f);
                if (pole > 0.88f - 0.1f*n) c = (Color){ 240, 244, 250, 255 };
            }
            else if (body->style == 3) c = Mix(body->a, body->b, u*1.4f);
            else c = Mix(body->a, body->b, u);
            ImageDrawPixel(&img, x, y, c);
        }
    }
    Texture2D tex = LoadTextureFromImage(img);
    SetTextureFilter(tex, TEXTURE_FILTER_BILINEAR);
    SetTextureWrap(tex, TEXTURE_WRAP_REPEAT);
    UnloadImage(noise);
    UnloadImage(img);
    return tex;
}
