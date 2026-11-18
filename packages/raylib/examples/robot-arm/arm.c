// Robot arm: a four-joint arm whose links are chained with MatrixMultiply, plus inverse kinematics for its tip
#include "arm.h"
#include "rlgl.h"

// Each link's matrix is its own joint rotation, then a move out along the parent, then the parent's matrix
void ArmUpdateFrames(Arm *a)
{
    a->world[0] = MatrixMultiply(MatrixRotateY(a->base), MatrixTranslate(0, BASE_H, 0));
    a->world[1] = MatrixMultiply(MatrixRotateZ(a->shoulder), a->world[0]);
    a->world[2] = MatrixMultiply(MatrixMultiply(MatrixRotateZ(a->elbow), MatrixTranslate(0, LEN_1, 0)), a->world[1]);
    a->world[3] = MatrixMultiply(MatrixMultiply(MatrixRotateZ(a->wrist), MatrixTranslate(0, LEN_2, 0)), a->world[2]);
    a->world[4] = MatrixMultiply(MatrixRotateY(a->roll), a->world[3]);
    a->joint[0] = Vector3Transform(Vector3Zero(), a->world[1]);
    a->joint[1] = Vector3Transform(Vector3Zero(), a->world[2]);
    a->joint[2] = Vector3Transform(Vector3Zero(), a->world[3]);
    a->joint[3] = Vector3Transform((Vector3){ 0, LEN_3, 0 }, a->world[4]);
}

// Two links in the arm's vertical plane, the hand held pointing straight down
bool ArmSolveIK(Arm *a, Vector3 tip)
{
    float r = sqrtf(tip.x*tip.x + tip.z*tip.z);
    if (r > 0.05f) a->base = atan2f(-tip.z, tip.x);       // RotateY turns local +X to (cos, 0, -sin)
    float dy = tip.y + LEN_3 - BASE_H, d = sqrtf(r*r + dy*dy);
    bool reachable = d <= LEN_1 + LEN_2 - 0.02f && d > fabsf(LEN_1 - LEN_2) + 0.05f;
    d = Clamp(d, fabsf(LEN_1 - LEN_2) + 0.05f, LEN_1 + LEN_2 - 0.02f);
    float alpha = acosf(Clamp((LEN_1*LEN_1 + d*d - LEN_2*LEN_2)/(2.0f*LEN_1*d), -1.0f, 1.0f));
    float gamma = acosf(Clamp((LEN_1*LEN_1 + LEN_2*LEN_2 - d*d)/(2.0f*LEN_1*LEN_2), -1.0f, 1.0f));
    float lean1 = atan2f(r, dy) - alpha;                   // upper arm's tilt from vertical, towards +X
    float lean2 = lean1 + PI - gamma;                      // forearm's tilt
    a->shoulder = -lean1;                                  // RotateZ tilts +Y towards -X, so tilts are negated
    a->elbow = -(lean2 - lean1);
    a->wrist = -(PI - lean2);
    return reachable;
}

static void Link(Vector3 from, Vector3 to, float r0, float r1, Color c)
{
    DrawCylinderEx(from, to, r0, r1, 14, c);
}

void ArmDraw(const Arm *a)
{
    const Color steel = { 150, 158, 172, 255 }, paint = { 240, 140, 40, 255 }, dark = { 50, 54, 64, 255 };
    DrawCylinder((Vector3){ 0, 0, 0 }, 1.5f, 1.7f, 0.5f, 28, dark);
    DrawCylinder((Vector3){ 0, 0.5f, 0 }, 0.9f, 1.1f, BASE_H - 0.5f, 24, steel);
    DrawSphere(a->joint[0], 0.62f, dark);
    Link(a->joint[0], a->joint[1], 0.42f, 0.34f, paint);
    DrawSphere(a->joint[1], 0.46f, dark);
    Link(a->joint[1], a->joint[2], 0.32f, 0.24f, paint);
    DrawSphere(a->joint[2], 0.34f, dark);

    // The hand is drawn in its own frame: push the roll matrix, then plain cubes
    rlPushMatrix();
        rlMultMatrixf(MatrixToFloat(a->world[4]));
        DrawCubeV((Vector3){ 0, 0.25f, 0 }, (Vector3){ 0.9f, 0.3f, 0.4f }, steel);
        float gap = 0.12f + 0.38f*(1.0f - a->grip);
        for (int s = -1; s <= 1; s += 2)
        {
            DrawCubeV((Vector3){ s*(gap + 0.07f), 0.65f, 0 }, (Vector3){ 0.14f, 0.8f, 0.3f }, dark);
            DrawCubeV((Vector3){ s*(gap - 0.01f), 0.9f, 0 }, (Vector3){ 0.06f, 0.3f, 0.3f }, GRAY);
        }
    rlPopMatrix();
}
