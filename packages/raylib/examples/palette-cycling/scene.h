// Scene: paints a 400x225 landscape as palette indices, and builds the 256-colour palettes it is seen through
#ifndef PALETTE_SCENE_H
#define PALETTE_SCENE_H

#include "raylib.h"

#define SCENE_W 400
#define SCENE_H 225
#define MOOD_COUNT 3

typedef struct Cycle {
    const char *name;
    int start, length;      // The slice of the palette that rotates
    float rate;             // Colours per second
} Cycle;

#define CYCLE_COUNT 6
extern const Cycle cycles[CYCLE_COUNT];
extern const char *moodNames[MOOD_COUNT];

// Red channel = palette index (0-255) of each pixel; the other channels are 255
Image GenIndexImage(void);
void BuildPalette(int mood, Color *palette);
// Which cycle a palette index belongs to, or -1
int CycleOfIndex(int index);

#endif
