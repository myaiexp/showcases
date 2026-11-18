// Wireframe helper: draws a mesh's triangle edges with DrawLine3D
#include "wire.h"

void DrawMeshEdges(Mesh mesh, Vector3 position, Vector3 scale, Color color)
{
    for (int t = 0; t < mesh.triangleCount; t++)
    {
        Vector3 p[3];
        for (int k = 0; k < 3; k++)
        {
            int i = mesh.indices ? mesh.indices[t*3 + k] : t*3 + k;
            p[k] = (Vector3){ position.x + mesh.vertices[i*3]*scale.x,
                              position.y + mesh.vertices[i*3 + 1]*scale.y,
                              position.z + mesh.vertices[i*3 + 2]*scale.z };
        }
        DrawLine3D(p[0], p[1], color);
        DrawLine3D(p[1], p[2], color);
        if (!mesh.indices || (t & 1) == 0) DrawLine3D(p[2], p[0], color);
    }
}
