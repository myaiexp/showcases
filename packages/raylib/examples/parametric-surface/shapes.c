// Parametric shapes: five surfaces P(u, v, t) over the unit square, and a blend of any two
#include "shapes.h"
#include "raymath.h"

const char *shapeNames[SHAPE_COUNT] = { "Ripple sheet", "Lumpy sphere", "Torus", "Moebius strip", "Helicoid" };

static Vector3 Shape(int id, float u, float v, float t)
{
    float th = u*2.0f*PI, ph = v*2.0f*PI;
    switch (id)
    {
        case 0:
        {
            float x = (u - 0.5f)*7.0f, z = (v - 0.5f)*7.0f, r = sqrtf(x*x + z*z);
            return (Vector3){ x, 0.9f*sinf(r*2.2f - t*2.5f)/(1.0f + 0.5f*r), z };
        }
        case 1:
        {
            float p = v*PI, r = 2.0f + 0.4f*sinf(3.0f*th + t*1.5f)*sinf(4.0f*p - t*1.1f);
            return (Vector3){ r*sinf(p)*cosf(th), r*cosf(p), r*sinf(p)*sinf(th) };
        }
        case 2:
        {
            float r = 0.8f + 0.18f*sinf(4.0f*th + ph*2.0f + t*2.0f);
            return (Vector3){ (2.2f + r*cosf(ph))*cosf(th), r*sinf(ph), (2.2f + r*cosf(ph))*sinf(th) };
        }
        case 3:
        {
            float w = (v - 0.5f)*2.0f*(1.0f + 0.2f*sinf(t*1.3f)), half = th/2.0f;
            return (Vector3){ (2.4f + w*cosf(half))*cosf(th), w*sinf(half), (2.4f + w*cosf(half))*sinf(th) };
        }
        default:
        {
            float r = (v - 0.5f)*4.4f, a = th*2.0f + t*0.6f;
            return (Vector3){ r*cosf(a), (u - 0.5f)*4.0f + 0.3f*sinf(r*2.0f + t*2.0f), r*sinf(a) };
        }
    }
}

Vector3 SurfacePoint(int a, int b, float mix, float u, float v, float t)
{
    Vector3 pa = Shape(a, u, v, t);
    return (mix <= 0.0f) ? pa : Vector3Lerp(pa, Shape(b, u, v, t), mix);
}
