// Ripples: a damped wave-equation heightfield on the CPU, packed into a texture for the water shader
#include "ripples.h"
#include <math.h>
#include <string.h>

static float heightA[GRID_W*GRID_H];
static float heightB[GRID_W*GRID_H];
static float *now = heightA;        // Surface this step
static float *before = heightB;     // Surface the step before; the next surface overwrites it

static int Clampi(int v, int hi) { return (v < 0)? 0 : (v > hi)? hi : v; }
static float At(const float *h, int x, int y) { return h[Clampi(y, GRID_H - 1)*GRID_W + Clampi(x, GRID_W - 1)]; }

void RipplesInit(void)
{
    memset(heightA, 0, sizeof(heightA));
    memset(heightB, 0, sizeof(heightB));
}

void RipplesDrop(float gx, float gy, float radius, float depth)
{
    for (int y = (int)(gy - radius) - 1; y <= (int)(gy + radius) + 1; y++)
    {
        for (int x = (int)(gx - radius) - 1; x <= (int)(gx + radius) + 1; x++)
        {
            if (x < 0 || y < 0 || x >= GRID_W || y >= GRID_H) continue;
            float d = sqrtf((x - gx)*(x - gx) + (y - gy)*(y - gy));
            if (d < radius) now[y*GRID_W + x] -= depth*0.5f*(1.0f + cosf(3.14159f*d/radius));
        }
    }
}

void RipplesStep(void)
{
    // Each cell is pulled towards the average of its neighbours; the previous surface gives it momentum
    for (int y = 0; y < GRID_H; y++)
    {
        for (int x = 0; x < GRID_W; x++)
        {
            float sum = At(now, x - 1, y) + At(now, x + 1, y) + At(now, x, y - 1) + At(now, x, y + 1);
            float next = sum*0.5f - before[y*GRID_W + x];
            before[y*GRID_W + x] = next*0.992f;
        }
    }
    float *swap = now; now = before; before = swap;
}

void RipplesPack(Color *pixels)
{
    for (int y = 0; y < GRID_H; y++)
    {
        for (int x = 0; x < GRID_W; x++)
        {
            float gx = (At(now, x + 1, y) - At(now, x - 1, y))*0.5f;
            float gy = (At(now, x, y + 1) - At(now, x, y - 1))*0.5f;
            float h = now[y*GRID_W + x];
            Color *p = &pixels[y*GRID_W + x];
            p->r = (unsigned char)(fminf(fmaxf(0.5f + gx*0.8f, 0.0f), 1.0f)*255.0f);
            p->g = (unsigned char)(fminf(fmaxf(0.5f + gy*0.8f, 0.0f), 1.0f)*255.0f);
            p->b = (unsigned char)(fminf(fmaxf(0.5f + h*0.5f, 0.0f), 1.0f)*255.0f);
            p->a = 255;
        }
    }
}
