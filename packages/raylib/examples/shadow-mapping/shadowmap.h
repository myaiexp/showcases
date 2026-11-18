// Shadow map: a depth-only framebuffer built with rlgl, wrapped as a RenderTexture so Begin/EndTextureMode can draw to it
#ifndef SHADOWMAP_H
#define SHADOWMAP_H

#include "raylib.h"

RenderTexture2D LoadShadowMap(int size);    // The depth texture is `depth` in the result; id 0 on failure
void UnloadShadowMap(RenderTexture2D map);

#endif
