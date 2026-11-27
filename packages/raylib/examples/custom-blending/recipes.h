// The blend recipes: factors, equations and the colours each one is meant to mix
#ifndef RECIPES_H
#define RECIPES_H

#include "raylib.h"

#define RECIPE_COUNT 8

typedef struct Recipe {
    const char *name;
    const char *note;
    const char *srcName, *dstName, *eqName;     // For the readout
    int src, dst, eq;                           // OpenGL factors and equation (rlgl.h RL_*)
    bool separate;                              // Use rlSetBlendFactorsSeparate for the alpha channel too
    int srcAlpha, dstAlpha, eqAlpha;
    Color background;                           // What the discs are mixed on
    Color identity;                             // What a disc fades out to: the colour that changes nothing
    bool inks;                                  // Cyan, magenta and yellow instead of red, green and blue
} Recipe;

extern const Recipe recipes[RECIPE_COUNT];

// Sets the recipe's factors and starts BLEND_CUSTOM or BLEND_CUSTOM_SEPARATE; end with EndBlendMode()
void BeginRecipe(const Recipe *recipe);
Color DiscColor(const Recipe *recipe, int disc);

#endif
