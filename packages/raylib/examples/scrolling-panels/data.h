// Made-up folders, files and notes for the browser to scroll through
#ifndef DATA_H
#define DATA_H

#include "raylib.h"

#define FILE_COUNT 120
#define TREE_COUNT 36
#define NOTE_COUNT 40
#define HISTORY_COUNT 30

typedef struct Entry {
    char name[32];
    const char *kind;
    Color color;
    int sizeKb;
    int day;                // Days ago
} Entry;

extern Entry files[FILE_COUNT];
extern const char *treeNames[TREE_COUNT];
extern int treeDepth[TREE_COUNT];

void GenerateData(void);
const char *NoteLine(int i);
const char *HistoryLine(int i);
const char *SizeText(int kb);

#endif
