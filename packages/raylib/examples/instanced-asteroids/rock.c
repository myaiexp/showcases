// Rock: builds one lumpy, flat-shaded asteroid mesh by hand
#include "rock.h"
#include "raymath.h"
#include <stdlib.h>
#include <string.h>

// Radius of the rock in a direction: a few sines of the direction make lumps that agree wherever vertices meet
static float Radius(Vector3 d, float seed)
{
    return 1.0f + 0.17f*sinf(2.3f*d.x + seed)*cosf(2.9f*d.y + 2.0f*seed)
                + 0.11f*sinf(4.7f*d.z + 5.0f*d.x - seed)
                + 0.07f*sinf(7.1f*d.x + 6.3f*d.y + seed*3.0f)*sinf(5.3f*d.z);
}

static Vector3 Point(int ring, int slice, int rings, int slices, float seed)
{
    float v = PI*ring/rings;
    float u = 2.0f*PI*slice/slices;
    Vector3 d = { sinf(v)*cosf(u), cosf(v), sinf(v)*sinf(u) };
    return Vector3Scale(d, Radius(d, seed)*(1.0f - 0.18f*fabsf(d.y)));      // A little squashed at the poles
}

Mesh GenMeshRock(int rings, int slices, float seed)
{
    Mesh mesh = { 0 };
    int triangles = rings*slices*2;
    mesh.triangleCount = triangles;
    mesh.vertexCount = triangles*3;
    mesh.vertices = (float *)MemAlloc(mesh.vertexCount*3*sizeof(float));
    mesh.normals = (float *)MemAlloc(mesh.vertexCount*3*sizeof(float));
    mesh.texcoords = (float *)MemAlloc(mesh.vertexCount*2*sizeof(float));

    int k = 0;
    for (int r = 0; r < rings; r++)
    {
        for (int s = 0; s < slices; s++)
        {
            Vector3 a = Point(r, s, rings, slices, seed), b = Point(r + 1, s, rings, slices, seed);
            Vector3 c = Point(r + 1, s + 1, rings, slices, seed), d = Point(r, s + 1, rings, slices, seed);
            Vector3 quad[6] = { a, b, c, a, c, d };
            for (int t = 0; t < 2; t++)
            {
                Vector3 *tri = &quad[t*3];
                Vector3 n = Vector3Normalize(Vector3CrossProduct(Vector3Subtract(tri[1], tri[0]), Vector3Subtract(tri[2], tri[0])));
                if (Vector3DotProduct(n, tri[0]) < 0.0f) n = Vector3Negate(n);      // Poles collapse a triangle; keep normals outward
                for (int i = 0; i < 3; i++, k++)
                {
                    mesh.vertices[k*3] = tri[i].x; mesh.vertices[k*3 + 1] = tri[i].y; mesh.vertices[k*3 + 2] = tri[i].z;
                    mesh.normals[k*3] = n.x; mesh.normals[k*3 + 1] = n.y; mesh.normals[k*3 + 2] = n.z;
                    mesh.texcoords[k*2] = 0.0f; mesh.texcoords[k*2 + 1] = 0.0f;
                }
            }
        }
    }
    UploadMesh(&mesh, false);
    return mesh;
}
