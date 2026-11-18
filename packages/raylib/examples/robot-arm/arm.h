// Robot arm: a four-joint arm whose links are chained with MatrixMultiply, plus inverse kinematics for its tip
#ifndef ARM_H
#define ARM_H
#include "raylib.h"
#include "raymath.h"

#define BASE_H 1.0f     // height of the shoulder above the floor
#define LEN_1 3.6f      // upper arm
#define LEN_2 3.2f      // forearm
#define LEN_3 1.0f      // wrist to the fingertips

typedef struct Arm {
    float base, shoulder, elbow, wrist, roll;   // joint angles in radians
    float grip;                                 // 0 open .. 1 closed
    Matrix world[5];                            // base, upper arm, forearm, hand, and the roll frame
    Vector3 joint[5];                           // shoulder, elbow, wrist, tip, and the shoulder again
} Arm;

void ArmUpdateFrames(Arm *arm);                  // chain the joint matrices into world matrices
bool ArmSolveIK(Arm *arm, Vector3 tip);          // set base, shoulder, elbow, wrist so the tip reaches the point
void ArmDraw(const Arm *arm);

#endif
