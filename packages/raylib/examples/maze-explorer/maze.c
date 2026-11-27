// Maze data: a recursive-backtracker maze, its solution and the images made from it
#include "maze.h"

void MazeGenerate(Maze *m, int seed)
{
    SetRandomSeed((unsigned int)seed);
    for (int z = 0; z < MH; z++) for (int x = 0; x < MW; x++) m->wall[z][x] = true;

    // Carve with a depth-first walk over the odd cells, knocking out the wall between neighbours
    int stack[MW*MH][2], top = 0;
    stack[top][0] = 1; stack[top][1] = 1; top++;
    m->wall[1][1] = false;
    while (top > 0)
    {
        int cx = stack[top - 1][0], cz = stack[top - 1][1];
        int options[4], count = 0;
        static const int dx[4] = { 2, -2, 0, 0 }, dz[4] = { 0, 0, 2, -2 };
        for (int d = 0; d < 4; d++)
        {
            int nx = cx + dx[d], nz = cz + dz[d];
            if (nx > 0 && nz > 0 && nx < MW - 1 && nz < MH - 1 && m->wall[nz][nx]) options[count++] = d;
        }
        if (count == 0) { top--; continue; }
        int d = options[GetRandomValue(0, count - 1)];
        m->wall[cz + dz[d]/2][cx + dx[d]/2] = false;
        m->wall[cz + dz[d]][cx + dx[d]] = false;
        stack[top][0] = cx + dx[d]; stack[top][1] = cz + dz[d]; top++;
    }
    // A few extra doors so there is more than one way round
    for (int i = 0; i < 8; i++)
    {
        int x = GetRandomValue(2, MW - 3), z = GetRandomValue(2, MH - 3);
        if (m->wall[z][x] && ((x & 1) != (z & 1))) m->wall[z][x] = false;
    }

    // Breadth-first search from the exit back to the entrance, then walk the parents forward
    static int parent[MH][MW];
    static int queue[MW*MH];
    for (int z = 0; z < MH; z++) for (int x = 0; x < MW; x++) parent[z][x] = -1;
    int head = 0, tail = 0, goal = (MH - 2)*MW + (MW - 2);
    queue[tail++] = goal; parent[MH - 2][MW - 2] = goal;
    while (head < tail && parent[1][1] < 0)
    {
        int cur = queue[head++], cx = cur%MW, cz = cur/MW;
        static const int ox[4] = { 1, -1, 0, 0 }, oz[4] = { 0, 0, 1, -1 };
        for (int d = 0; d < 4; d++)
        {
            int nx = cx + ox[d], nz = cz + oz[d];
            if (nx < 0 || nz < 0 || nx >= MW || nz >= MH || m->wall[nz][nx] || parent[nz][nx] >= 0) continue;
            parent[nz][nx] = cur;
            queue[tail++] = nz*MW + nx;
        }
    }
    m->pathLen = 0;
    int cur = MW + 1;
    while (cur != goal)
    {
        m->pathX[m->pathLen] = cur%MW; m->pathZ[m->pathLen] = cur/MW; m->pathLen++;
        cur = parent[cur/MW][cur%MW];
    }
    m->pathX[m->pathLen] = goal%MW; m->pathZ[m->pathLen] = goal/MW; m->pathLen++;
}

Image MazeToImage(const Maze *m)
{
    Image img = GenImageColor(MW, MH, BLACK);
    for (int z = 0; z < MH; z++) for (int x = 0; x < MW; x++) if (m->wall[z][x]) ImageDrawPixel(&img, x, z, WHITE);
    return img;
}

static void Bricks(Image *img, int ox, int oy, Color mortar, int hueShift)
{
    ImageDrawRectangle(img, ox, oy, 128, 128, mortar);
    for (int row = 0; row < 8; row++)
    {
        int shift = (row & 1) ? 16 : 0;
        for (int col = -1; col < 4; col++)
        {
            int v = GetRandomValue(-18, 18);
            Color c = { (unsigned char)(150 + v + hueShift), (unsigned char)(70 + v/2), (unsigned char)(55 + v/2 - hueShift), 255 };
            int x = col*32 + shift;
            ImageDrawRectangle(img, ox + (x < 0 ? 0 : x), oy + row*16 + 1, (x < 0 ? 32 + x : (x + 31 > 128 ? 128 - x : 31)), 14, c);
        }
    }
}

Image MakeAtlas(void)
{
    SetRandomSeed(99);
    Image atlas = GenImageColor(256, 256, GRAY);
    Bricks(&atlas, 0, 0, (Color){ 60, 50, 46, 255 }, 0);
    Bricks(&atlas, 128, 0, (Color){ 50, 52, 46, 255 }, -40);
    for (int i = 0; i < 40; i++)   // moss on the second wall tile
        ImageDrawCircle(&atlas, 128 + GetRandomValue(0, 127), GetRandomValue(60, 127), GetRandomValue(2, 6), (Color){ 60, 110, 60, 140 });
    // Ceiling: dark panels
    for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++)
    {
        int v = GetRandomValue(-8, 8);
        ImageDrawRectangle(&atlas, x*32 + 1, 128 + y*32 + 1, 30, 30, (Color){ (unsigned char)(70 + v), (unsigned char)(64 + v), (unsigned char)(78 + v), 255 });
    }
    // Floor: flagstones, a lighter row staggered against the next
    for (int y = 0; y < 4; y++) for (int x = 0; x < 2; x++)
    {
        int v = GetRandomValue(-14, 14);
        ImageDrawRectangle(&atlas, 128 + x*64 + (y&1)*32 - (y&1 && x==1 ? 0 : 0), 128 + y*32 + 1, 62, 30, (Color){ (unsigned char)(110 + v), (unsigned char)(108 + v), (unsigned char)(100 + v), 255 });
    }
    ImageDrawRectangle(&atlas, 128, 128, 128, 2, (Color){ 40, 40, 40, 255 });
    return atlas;
}
