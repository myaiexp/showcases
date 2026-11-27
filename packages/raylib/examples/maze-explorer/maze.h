// Maze data: a recursive-backtracker maze, its solution and the images made from it
#ifndef MAZE_H
#define MAZE_H
#include "raylib.h"

#define MW 27   // image columns: 2*13 + 1
#define MH 19   // image rows: 2*9 + 1

typedef struct Maze {
    bool wall[MH][MW];
    int pathLen;
    int pathX[MW*MH];   // solution from the entrance to the exit, one pixel at a time
    int pathZ[MW*MH];
} Maze;

void MazeGenerate(Maze *m, int seed);
Image MazeToImage(const Maze *m);   // white pixels are walls: the input GenMeshCubicmap wants
Image MakeAtlas(void);              // 2x2 tiles: walls on top, ceiling bottom left, floor bottom right

#endif
