// The little town the cameras watch: buildings, a car on a ring road, a knot and a bobbing sphere
#ifndef WORLD_H
#define WORLD_H

#include "raylib.h"

#define ROAD_RADIUS 2.1f

void WorldInit(void);
void WorldUnload(void);
void DrawWorld(float t);
Vector3 CarPosition(float t);       // The car's spot on the ring road
Vector3 CarHeading(float t);        // Unit vector it is driving along
Vector3 BallPosition(float t);

#endif
