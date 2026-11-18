// Wireframe helper: draws a mesh's triangle edges with DrawLine3D
#ifndef WIRE_H
#define WIRE_H
#include "raylib.h"

// DrawModelWires() needs glPolygonMode, which WebGL lacks, so edges are drawn as lines
void DrawMeshEdges(Mesh mesh, Vector3 position, Vector3 scale, Color color);

#endif
