// Parametric shapes: five surfaces P(u, v, t) over the unit square, and a blend of any two
#ifndef SHAPES_H
#define SHAPES_H
#include "raylib.h"

#define SHAPE_COUNT 5
extern const char *shapeNames[SHAPE_COUNT];

// Position on shape `a` blended towards shape `b` by `mix` (0..1) at parameters u, v
Vector3 SurfacePoint(int a, int b, float mix, float u, float v, float t);

#endif
