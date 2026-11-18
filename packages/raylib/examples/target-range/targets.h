// Shooting-gallery targets: pop-ups, friends, clay discs and a rail target, with their motion and drawing
#ifndef TARGETS_H
#define TARGETS_H
#include "raylib.h"

#define MAX_TARGETS 18

typedef enum { T_POPUP, T_FRIEND, T_CLAY, T_RAIL } TargetKind;

typedef struct Target {
    bool active;
    TargetKind kind;
    Vector3 base, vel;     // pop-ups stand at base; clay flies from base with vel
    float radius, age, life;
    Vector3 pos;           // centre, updated each frame
} Target;

void SpawnTarget(Target *list, TargetKind kind, float spread);
void UpdateTargets(Target *list, float dt, float time);
void DrawTargets(const Target *list, float time);
int TargetPoints(const Target *t);        // negative for friends

#endif
