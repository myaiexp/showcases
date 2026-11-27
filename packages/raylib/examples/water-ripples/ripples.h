// Ripples: a damped wave-equation heightfield on the CPU, packed into a texture for the water shader
#ifndef RIPPLES_H
#define RIPPLES_H

#include "raylib.h"

#define GRID_W 200
#define GRID_H 113

void RipplesInit(void);
void RipplesDrop(float gx, float gy, float radius, float depth);    // Push the surface down around a grid cell
void RipplesStep(void);                                            // One step of the wave equation
void RipplesPack(Color *pixels);                                   // Gradient in R and G, height in B

#endif
