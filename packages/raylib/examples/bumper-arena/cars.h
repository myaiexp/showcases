// Bumper cars: car state, driving model, drawing, and the arena obstacles they bounce off
#ifndef CARS_H
#define CARS_H
#include "raylib.h"

#define CARS 5
#define HALF 14.0f      // half the arena side
#define CAR_R 1.0f      // collision sphere radius of a car

typedef struct Car {
    Vector2 pos, vel;   // on the floor plane: x, z
    float heading;      // forward is (sin h, cos h)
    float throttle, turn, boostLeft;
    float cooldown, flash, wobble;
    int score;
    bool human;
    float temper;       // how keen an AI car is to chase
    Color color;
    const char *name;
} Car;

typedef struct Pillar { Vector2 pos; float radius; } Pillar;

extern const Pillar pillars[4];
extern const BoundingBox pads[2];

void DriveCar(Car *c, float dt);                 // throttle and turn in, motion out
void SteerAI(Car *c, const Car *all, float dt);  // chase the nearest rival, stay off the walls
void DrawCar(const Car *c, float t);
void DrawArena(float t);

#endif
