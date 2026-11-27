// City generation: window textures painted into Images and box meshes whose UVs follow world size
#ifndef CITY_H
#define CITY_H
#include "raylib.h"

#define WINDOW_CELL_W 1.3f      // world size of one window cell
#define WINDOW_CELL_H 1.7f
#define WINDOW_CELLS 8          // cells per texture tile, both ways

// A tile of WINDOW_CELLS x WINDOW_CELLS windows: `lit` is the share switched on, `warm` mixes warm and cool light
Texture2D MakeWindowTexture(int seed, float lit, float warm, Color wall);
Texture2D MakeRoadTexture(void);

// An upright box (no floor) from (x, 0, z) of size (w, h, d); wall UVs tile the window texture by world size
Model MakeBox(Vector3 corner, Vector3 size, float uvUnitU, float uvUnitV, bool flatTop);

#endif
