// City generation: window textures painted into Images and box meshes whose UVs follow world size
#include "city.h"

Texture2D MakeWindowTexture(int seed, float lit, float warm, Color wall)
{
    SetRandomSeed((unsigned int)seed);
    const int cell = 16, size = cell*WINDOW_CELLS;
    Image img = GenImageColor(size, size, wall);
    for (int cy = 0; cy < WINDOW_CELLS; cy++)
    {
        for (int cx = 0; cx < WINDOW_CELLS; cx++)
        {
            bool on = GetRandomValue(0, 99) < (int)(lit*100.0f);
            Color c = (Color){ 18, 22, 34, 255 };
            if (on)
            {
                int pick = GetRandomValue(0, 99);
                c = pick < (int)(warm*100.0f) ? (Color){ 255, (unsigned char)GetRandomValue(190, 225), (unsigned char)GetRandomValue(110, 150), 255 }
                                              : (Color){ (unsigned char)GetRandomValue(150, 190), (unsigned char)GetRandomValue(210, 240), 255, 255 };
            }
            ImageDrawRectangle(&img, cx*cell + 3, cy*cell + 3, cell - 6, cell - 5, c);
            if (on && GetRandomValue(0, 3) == 0) ImageDrawRectangle(&img, cx*cell + 3, cy*cell + 3, cell - 6, 3, (Color){ 40, 40, 50, 255 });   // a blind
        }
    }
    Texture2D tex = LoadTextureFromImage(img);
    SetTextureWrap(tex, TEXTURE_WRAP_REPEAT);
    SetTextureFilter(tex, TEXTURE_FILTER_BILINEAR);
    UnloadImage(img);
    return tex;
}

Texture2D MakeRoadTexture(void)
{
    SetRandomSeed(3);
    Image img = GenImageColor(160, 160, (Color){ 24, 25, 32, 255 });
    ImageDrawRectangle(&img, 32, 32, 96, 96, (Color){ 52, 54, 64, 255 });     // the block's pavement sits in the middle, streets on the edges
    ImageDrawRectangleLines(&img, 32, 32, 96, 96, (Color){ 80, 82, 92, 255 });
    for (int i = 0; i < 160; i += 16)                                           // dashed lane lines down both streets
    {
        ImageDrawRectangle(&img, i, 0, 9, 2, (Color){ 230, 190, 60, 255 });
        ImageDrawRectangle(&img, 0, i, 2, 9, (Color){ 230, 190, 60, 255 });
    }
    for (int i = 0; i < 300; i++) ImageDrawPixel(&img, GetRandomValue(0, 159), GetRandomValue(0, 159), (Color){ 60, 62, 72, 255 });
    Texture2D tex = LoadTextureFromImage(img);
    SetTextureWrap(tex, TEXTURE_WRAP_REPEAT);
    SetTextureFilter(tex, TEXTURE_FILTER_BILINEAR);
    UnloadImage(img);
    return tex;
}

Model MakeBox(Vector3 c, Vector3 s, float uvU, float uvV, bool flatTop)
{
    // Corner positions at the four bottom and four top corners of the footprint
    Vector3 p[8] = { { c.x, 0, c.z }, { c.x + s.x, 0, c.z }, { c.x + s.x, 0, c.z + s.z }, { c.x, 0, c.z + s.z },
                     { c.x, s.y, c.z }, { c.x + s.x, s.y, c.z }, { c.x + s.x, s.y, c.z + s.z }, { c.x, s.y, c.z + s.z } };
    // Faces as bottom-left, bottom-right, top-right, top-left (seen from outside), with outward normals
    const int faces[5][4] = { { 1, 0, 4, 5 }, { 2, 1, 5, 6 }, { 3, 2, 6, 7 }, { 0, 3, 7, 4 }, { 4, 7, 6, 5 } };
    const Vector3 normals[5] = { { 0, 0, -1 }, { 1, 0, 0 }, { 0, 0, 1 }, { -1, 0, 0 }, { 0, 1, 0 } };
    Mesh m = { 0 };
    m.vertexCount = 20; m.triangleCount = 10;
    m.vertices = MemAlloc(20*3*sizeof(float)); m.normals = MemAlloc(20*3*sizeof(float));
    m.texcoords = MemAlloc(20*2*sizeof(float)); m.indices = MemAlloc(30*sizeof(unsigned short));
    for (int f = 0; f < 5; f++)
    {
        float run = (f == 0 || f == 2) ? s.x : s.z, along = (f == 0) ? c.x : (f == 1) ? c.z : (f == 2) ? c.x : c.z;
        float u0 = along/uvU, u1 = (along + run)/uvU, v0 = s.y/uvV;
        float us[4] = { u0, u1, u1, u0 }, vs[4] = { v0, v0, 0, 0 };
        for (int k = 0; k < 4; k++)
        {
            int i = f*4 + k;
            m.vertices[i*3] = p[faces[f][k]].x; m.vertices[i*3 + 1] = p[faces[f][k]].y; m.vertices[i*3 + 2] = p[faces[f][k]].z;
            m.normals[i*3] = normals[f].x; m.normals[i*3 + 1] = normals[f].y; m.normals[i*3 + 2] = normals[f].z;
            m.texcoords[i*2] = (f == 4 && flatTop) ? 0.004f : us[k];      // the roof reads a dark corner of the tile
            m.texcoords[i*2 + 1] = (f == 4 && flatTop) ? 0.004f : vs[k];
        }
        unsigned short b = (unsigned short)(f*4);
        unsigned short idx[6] = { b, (unsigned short)(b + 1), (unsigned short)(b + 2), b, (unsigned short)(b + 2), (unsigned short)(b + 3) };
        for (int k = 0; k < 6; k++) m.indices[f*6 + k] = idx[k];
    }
    UploadMesh(&m, false);
    return LoadModelFromMesh(m);
}
