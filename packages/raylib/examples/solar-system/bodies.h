// Solar system data: the planets and moons, and the generated textures for them
#ifndef BODIES_H
#define BODIES_H
#include "raylib.h"

typedef struct Body {
    const char *name;
    float radius;       // drawn size
    float orbit;        // distance from its parent
    float period;       // orbital period in days
    float phase;        // starting angle
    int parent;         // index of the body it circles, or -1 for the sun
    int style;          // texture recipe: see MakePlanetTexture
    Color a, b;
    bool ring;
} Body;

#define BODY_COUNT 15
extern const Body bodies[BODY_COUNT];

// style 0: blend a to b by noise; 1: latitude bands; 2: oceans and land; 3: fiery
Texture2D MakePlanetTexture(const Body *body, int seed);

#endif
