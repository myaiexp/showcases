// Flags: three flag designs painted into images with raylib's Image drawing functions
#ifndef FLAGS_H
#define FLAGS_H

#include "raylib.h"
#include <math.h>

#define FLAG_COUNT 3

extern const char *flagNames[FLAG_COUNT];

Texture2D GenFlagTexture(int design);

#endif
