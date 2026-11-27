// Sprite sheet for the forest: trees, bushes and soft light dots painted into Images
#ifndef SPRITES_H
#define SPRITES_H
#include "raylib.h"

#define KINDS 5          // pine, oak, birch, bush, grass tuft
#define CELL_W 128
#define CELL_H 192

Texture2D MakeSheet(void);    // KINDS cells of CELL_W x CELL_H side by side
Texture2D MakeGlow(void);     // a soft white disc for flames, smoke and fireflies

#endif
