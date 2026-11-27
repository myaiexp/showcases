// A toothed gear built from raw rlgl triangles, drawn in local space through the matrix stack
#ifndef GEARS_H
#define GEARS_H

#include "raylib.h"

#define GEAR_MODULE 0.1f        // Pitch radius = teeth*GEAR_MODULE/2, so equal modules always mesh

float GearRadius(int teeth);
// Draws a gear centred on the current matrix origin, axis along z, from -thickness/2 to +thickness/2
void DrawGear(int teeth, float thickness, Color body, int spokes);

#endif
