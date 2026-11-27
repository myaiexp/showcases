// The little town the cameras watch: buildings, a car on a ring road, a knot and a bobbing sphere
#include "world.h"
#include "raymath.h"
#include "rlgl.h"

static Model knot;

void WorldInit(void)
{
    knot = LoadModelFromMesh(GenMeshKnot(0.5f, 0.17f, 48, 10));
}

void WorldUnload(void) { UnloadModel(knot); }

Vector3 CarPosition(float t) { float a = t*0.8f; return (Vector3){ ROAD_RADIUS*cosf(a), 0.12f, ROAD_RADIUS*sinf(a) }; }
Vector3 CarHeading(float t) { float a = t*0.8f; return (Vector3){ -sinf(a), 0, cosf(a) }; }
Vector3 BallPosition(float t) { return (Vector3){ 1.0f*sinf(t*0.6f), 1.3f + 0.4f*sinf(t*1.7f), 1.0f*cosf(t*0.6f) }; }

static void Building(float x, float z, float w, float h, Color c)
{
    DrawCube((Vector3){ x, h/2, z }, w, h, w, c);
    DrawCubeWires((Vector3){ x, h/2, z }, w, h, w, Fade(BLACK, 0.5f));
    DrawCube((Vector3){ x, h + 0.03f, z }, w*0.8f, 0.06f, w*0.8f, ColorBrightness(c, 0.3f));
}

void DrawWorld(float t)
{
    // Ground and road
    DrawCylinder((Vector3){ 0, -0.2f, 0 }, 3.4f, 3.4f, 0.2f, 40, (Color){ 52, 90, 70, 255 });
    DrawCylinder((Vector3){ 0, -0.005f, 0 }, ROAD_RADIUS + 0.28f, ROAD_RADIUS + 0.28f, 0.01f, 40, (Color){ 60, 62, 72, 255 });
    DrawCylinder((Vector3){ 0, 0.0f, 0 }, ROAD_RADIUS - 0.28f, ROAD_RADIUS - 0.28f, 0.012f, 40, (Color){ 52, 90, 70, 255 });

    // Buildings inside and outside the ring
    Building(-2.9f, -1.0f, 0.6f, 1.5f, (Color){ 220, 120, 100, 255 });
    Building(-2.6f, 1.6f, 0.7f, 0.9f, (Color){ 240, 190, 90, 255 });
    Building(2.7f, -1.5f, 0.7f, 1.2f, (Color){ 110, 160, 230, 255 });
    Building(0.2f, -2.9f, 0.8f, 1.9f, (Color){ 170, 130, 220, 255 });
    Building(1.6f, 2.8f, 0.6f, 0.7f, (Color){ 120, 210, 170, 255 });
    Building(-1.0f, 0.2f, 0.5f, 0.5f, (Color){ 240, 240, 240, 255 });

    // The car
    Vector3 p = CarPosition(t), h = CarHeading(t);
    rlPushMatrix();
        rlTranslatef(p.x, p.y, p.z);
        rlRotatef(-atan2f(h.z, h.x)*RAD2DEG, 0, 1, 0);
        DrawCube((Vector3){ 0, 0.06f, 0 }, 0.5f, 0.16f, 0.26f, (Color){ 250, 80, 70, 255 });
        DrawCube((Vector3){ -0.04f, 0.2f, 0 }, 0.26f, 0.14f, 0.22f, (Color){ 250, 230, 230, 255 });
        DrawCube((Vector3){ 0.26f, 0.08f, 0 }, 0.04f, 0.06f, 0.2f, (Color){ 255, 240, 120, 255 });
    rlPopMatrix();

    // A turning knot on a plinth, and a ball floating around it
    DrawCylinder((Vector3){ 0, 0, 0 }, 0.35f, 0.35f, 0.7f, 16, (Color){ 90, 90, 110, 255 });
    DrawModelEx(knot, (Vector3){ 0, 1.0f, 0 }, (Vector3){ 0.3f, 1, 0 }, t*60, (Vector3){ 1, 1, 1 }, (Color){ 255, 210, 110, 255 });
    DrawSphere(BallPosition(t), 0.2f, (Color){ 100, 220, 255, 255 });
}
