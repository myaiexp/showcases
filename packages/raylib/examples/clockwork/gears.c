// A toothed gear built from raw rlgl triangles, drawn in local space through the matrix stack
#include "gears.h"
#include "rlgl.h"
#include <math.h>

#define MAX_TEETH 48

float GearRadius(int teeth) { return teeth*GEAR_MODULE/2.0f; }

static void Shade(Color c, float k) { rlColor4ub((unsigned char)(c.r*k), (unsigned char)(c.g*k), (unsigned char)(c.b*k), 255); }

static void Vert(float radius, float angle, float z) { rlVertex3f(radius*cosf(angle), radius*sinf(angle), z); }

void DrawGear(int teeth, float thickness, Color body, int spokes)
{
    float r = GearRadius(teeth), tip = r + GEAR_MODULE, root = r - 1.25f*GEAR_MODULE, hole = root*0.72f;
    float step = 2*PI/teeth, h = thickness/2;
    float radii[MAX_TEETH*4], angles[MAX_TEETH*4];
    int count = 0;

    // The outline: four points per tooth (root, tip, tip, root)
    for (int k = 0; k < teeth && k < MAX_TEETH; k++)
    {
        radii[count] = root; angles[count++] = (k - 0.30f)*step;
        radii[count] = tip;  angles[count++] = (k - 0.16f)*step;
        radii[count] = tip;  angles[count++] = (k + 0.16f)*step;
        radii[count] = root; angles[count++] = (k + 0.30f)*step;
    }

    rlBegin(RL_TRIANGLES);
    for (int j = 0; j < count; j++)
    {
        int n = (j + 1)%count;
        float a0 = angles[j], a1 = angles[n] + ((n == 0)? 2*PI : 0);
        float r0 = radii[j], r1 = radii[n];
        // Front and back faces: a ring from the hole out to the outline
        Shade(body, 1.0f);
        Vert(hole, a0, h); Vert(hole, a1, h); Vert(r1, a1, h);
        Vert(hole, a0, h); Vert(r1, a1, h); Vert(r0, a0, h);
        Shade(body, 0.55f);
        Vert(hole, a0, -h); Vert(r1, a1, -h); Vert(hole, a1, -h);
        Vert(hole, a0, -h); Vert(r0, a0, -h); Vert(r1, a1, -h);
        // The edge wall, darker where it faces away from the light
        Shade(body, 0.62f + 0.3f*(0.5f + 0.5f*cosf((a0 + a1)/2 - 1.0f)));
        Vert(r0, a0, -h); Vert(r1, a1, -h); Vert(r1, a1, h);
        Vert(r0, a0, -h); Vert(r1, a1, h); Vert(r0, a0, h);
    }
    rlEnd();

    // Recessed disc behind the ring, so the spokes show against something dark
    rlPushMatrix();
        rlTranslatef(0, 0, -h*0.2f);
        rlBegin(RL_TRIANGLES);
            rlColor4ub(24, 22, 30, 255);
            for (int j = 0; j < 20; j++)
            {
                rlVertex3f(0, 0, 0);
                Vert(hole*1.01f, (j + 1)*2*PI/20, 0);
                Vert(hole*1.01f, j*2*PI/20, 0);
            }
        rlEnd();
        for (int s = 0; s < spokes; s++)
        {
            rlPushMatrix();
                rlRotatef(s*360.0f/spokes, 0, 0, 1);
                rlTranslatef(hole*0.5f, 0, 0);
                DrawCube((Vector3){ 0, 0, 0 }, hole, hole*0.14f + 0.03f, thickness*0.5f, ColorBrightness(body, -0.25f));
            rlPopMatrix();
        }
    rlPopMatrix();

    // Hub: DrawCylinder's axis is y, so turn it onto z first
    rlPushMatrix();
        rlRotatef(90, 1, 0, 0);
        DrawCylinder((Vector3){ 0, -h*1.5f, 0 }, hole*0.28f, hole*0.28f, h*3.0f, 14, (Color){ 120, 120, 130, 255 });
    rlPopMatrix();
}
