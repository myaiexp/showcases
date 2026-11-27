// The blend recipes: factors, equations and the colours each one is meant to mix
#include "recipes.h"
#include "rlgl.h"

const Recipe recipes[RECIPE_COUNT] = {
    { "Alpha", "Normal over-compositing", "SRC_ALPHA", "ONE_MINUS_SRC_ALPHA", "FUNC_ADD",
      RL_SRC_ALPHA, RL_ONE_MINUS_SRC_ALPHA, RL_FUNC_ADD, false, 0, 0, 0, { 34, 36, 52, 255 }, { 0, 0, 0, 0 }, false },
    { "Light", "Coloured lights add up to white", "SRC_ALPHA", "ONE", "FUNC_ADD",
      RL_SRC_ALPHA, RL_ONE, RL_FUNC_ADD, false, 0, 0, 0, { 0, 0, 0, 255 }, { 0, 0, 0, 0 }, false },
    { "Screen", "Brightens but never clips", "ONE", "ONE_MINUS_SRC_COLOR", "FUNC_ADD",
      RL_ONE, RL_ONE_MINUS_SRC_COLOR, RL_FUNC_ADD, false, 0, 0, 0, { 14, 10, 30, 255 }, { 0, 0, 0, 255 }, false },
    { "Multiply", "Inks darken what is below", "DST_COLOR", "ZERO", "FUNC_ADD",
      RL_DST_COLOR, RL_ZERO, RL_FUNC_ADD, false, 0, 0, 0, { 250, 248, 240, 255 }, { 255, 255, 255, 255 }, true },
    { "Subtract", "Each disc removes its colour", "ONE", "ONE", "FUNC_REVERSE_SUBTRACT",
      RL_ONE, RL_ONE, RL_FUNC_REVERSE_SUBTRACT, false, 0, 0, 0, { 245, 245, 245, 255 }, { 0, 0, 0, 255 }, false },
    { "Darken", "Keeps the smaller channel", "ONE", "ONE", "MIN",
      RL_ONE, RL_ONE, RL_MIN, false, 0, 0, 0, { 250, 248, 240, 255 }, { 255, 255, 255, 255 }, true },
    { "Exclusion", "Overlaps cancel back out", "ONE_MINUS_DST_COLOR", "ONE_MINUS_SRC_COLOR", "FUNC_ADD",
      RL_ONE_MINUS_DST_COLOR, RL_ONE_MINUS_SRC_COLOR, RL_FUNC_ADD, false, 0, 0, 0, { 20, 24, 40, 255 }, { 0, 0, 0, 255 }, false },
    { "Glow (separate)", "Colour adds, alpha stays 1", "SRC_ALPHA | ZERO", "ONE | ONE", "ADD | ADD",
      RL_SRC_ALPHA, RL_ONE, RL_FUNC_ADD, true, RL_ZERO, RL_ONE, RL_FUNC_ADD, { 8, 20, 30, 255 }, { 0, 0, 0, 0 }, true },
};

void BeginRecipe(const Recipe *recipe)
{
    if (recipe->separate)
    {
        rlSetBlendFactorsSeparate(recipe->src, recipe->dst, recipe->srcAlpha, recipe->dstAlpha, recipe->eq, recipe->eqAlpha);
        BeginBlendMode(BLEND_CUSTOM_SEPARATE);
    }
    else
    {
        rlSetBlendFactors(recipe->src, recipe->dst, recipe->eq);
        BeginBlendMode(BLEND_CUSTOM);
    }
}

Color DiscColor(const Recipe *recipe, int disc)
{
    static const Color lights[3] = { { 255, 50, 50, 255 }, { 40, 255, 90, 255 }, { 60, 90, 255, 255 } };
    static const Color inks[3] = { { 0, 220, 255, 255 }, { 255, 0, 190, 255 }, { 255, 235, 0, 255 } };
    return recipe->inks? inks[disc] : lights[disc];
}
