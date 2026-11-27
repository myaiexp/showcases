// A text field model: byte buffer, caret and selection, soft-wrap layout and pixel/offset conversions
#ifndef FIELD_H
#define FIELD_H

#include "raylib.h"

#define FIELD_MAX 480
#define MAX_VLINES 24

typedef struct VLine { int start, end; } VLine;     // A visual row: bytes [start, end)

typedef struct Field {
    char text[FIELD_MAX];
    int len, caret, anchor;         // anchor == caret means no selection
    bool multi;                     // Multi-line fields wrap and accept Enter
    int maxRows;
    Rectangle box;
} Field;

void FieldSetup(Font font, float size, float spacing);
int FieldLayout(const Field *f, VLine *out);                    // Returns the number of visual rows
float FieldTextWidth(const char *text, int from, int to);
int FieldRowOf(const VLine *rows, int count, int offset);       // Which row holds a caret offset
int FieldOffsetAt(const Field *f, const VLine *rows, int row, float x);    // Caret offset nearest to x in a row
float FieldCaretX(const Field *f, const VLine *rows, int row, int offset);
void FieldInsert(Field *f, int codepoint);
void FieldDeleteSelection(Field *f);
// Handle one key press (or repeat): editing and caret movement
void FieldKey(Field *f, int key, bool shift, bool ctrl);
void FieldCounts(const Field *f, int *words, int *lines);

#endif
