// A text field model: editing, caret movement and soft-wrap layout over the default font's metrics
#include "field.h"
#include <string.h>

static float adv[128];
static float spacing = 1;

void FieldSetup(Font font, float size, float space)
{
    spacing = space;
    for (int c = 32; c < 127; c++)
    {
        char one[2] = { (char)c, 0 };
        adv[c] = MeasureTextEx(font, one, size, 0).x;
    }
}

float FieldTextWidth(const char *text, int from, int to)
{
    float w = 0;
    for (int i = from; i < to; i++) if ((text[i] >= 32) && (text[i] < 127)) w += adv[(int)text[i]] + spacing;
    return w;
}

int FieldLayout(const Field *f, VLine *out)
{
    float maxW = f->box.width - 28;
    int count = 0, start = 0;
    while (count < MAX_VLINES)
    {
        int i = start, lastSpace = -1;
        float x = 0;
        int end = -1;
        for (; i < f->len; i++)
        {
            if (f->text[i] == '\n') { end = i + 1; break; }
            if (f->text[i] == ' ') lastSpace = i;
            x += adv[(int)f->text[i]] + spacing;
            if (f->multi && (x > maxW))
            {
                end = (lastSpace > start)? lastSpace + 1 : (i > start? i : i + 1);
                break;
            }
        }
        if (end < 0) end = f->len;      // Last row
        out[count].start = start;
        out[count].end = end;
        count++;
        if (end >= f->len)
        {
            // Text ending in a newline has one more, empty, row for the caret
            if ((end > start) && (f->text[end - 1] == '\n') && (count < MAX_VLINES)) { out[count].start = end; out[count].end = end; count++; }
            break;
        }
        start = end;
    }
    return count;
}

int FieldRowOf(const VLine *rows, int count, int offset)
{
    for (int i = 0; i < count - 1; i++) if (offset < rows[i].end) return i;
    return count - 1;
}

// The last caret position within a row: before its newline or soft-wrap space, except in the last row
static int RowLimit(const Field *f, const VLine *rows, int count, int row)
{
    return (row == count - 1)? rows[row].end : (rows[row].end - ((f->text[rows[row].end - 1] == '\n')? 1 : 0));
}

float FieldCaretX(const Field *f, const VLine *rows, int row, int offset)
{
    return FieldTextWidth(f->text, rows[row].start, offset);
}

int FieldOffsetAt(const Field *f, const VLine *rows, int row, float x)
{
    VLine rs[MAX_VLINES];
    int count = FieldLayout(f, rs);
    (void)rows;
    if (row >= count) row = count - 1;
    if (row < 0) row = 0;
    int limit = RowLimit(f, rs, count, row);
    int best = rs[row].start;
    for (int i = rs[row].start; i <= limit; i++)
    {
        float cx = FieldTextWidth(f->text, rs[row].start, i);
        float nx = (i < limit)? FieldTextWidth(f->text, rs[row].start, i + 1) : cx + 1000;
        if (x < (cx + nx)/2) { best = i; break; }
        best = i;
    }
    return best;
}

void FieldDeleteSelection(Field *f)
{
    int a = f->caret < f->anchor? f->caret : f->anchor, b = f->caret < f->anchor? f->anchor : f->caret;
    if (a == b) return;
    memmove(f->text + a, f->text + b, f->len - b + 1);
    f->len -= b - a;
    f->caret = f->anchor = a;
}

void FieldInsert(Field *f, int cp)
{
    if (cp == '\n' && !f->multi) return;
    if (((cp < 32) && (cp != '\n')) || (cp > 126)) return;
    char backup[FIELD_MAX];
    int bl = f->len, bc = f->caret, ba = f->anchor;
    memcpy(backup, f->text, sizeof backup);
    FieldDeleteSelection(f);
    if (f->len >= FIELD_MAX - 1) { memcpy(f->text, backup, sizeof backup); f->len = bl; f->caret = bc; f->anchor = ba; return; }
    memmove(f->text + f->caret + 1, f->text + f->caret, f->len - f->caret + 1);
    f->text[f->caret] = (char)cp;
    f->len++;
    f->caret++;
    f->anchor = f->caret;

    VLine rows[MAX_VLINES];
    bool tooBig = FieldLayout(f, rows) > f->maxRows;
    if (!f->multi && (FieldTextWidth(f->text, 0, f->len) > f->box.width - 28)) tooBig = true;
    if (tooBig) { memcpy(f->text, backup, sizeof backup); f->len = bl; f->caret = bc; f->anchor = ba; }
}

static int WordStart(const Field *f, int i)
{
    while ((i > 0) && (f->text[i - 1] == ' ')) i--;
    while ((i > 0) && (f->text[i - 1] != ' ') && (f->text[i - 1] != '\n')) i--;
    return i;
}

static int WordEnd(const Field *f, int i)
{
    while ((i < f->len) && (f->text[i] == ' ')) i++;
    while ((i < f->len) && (f->text[i] != ' ') && (f->text[i] != '\n')) i++;
    return i;
}

void FieldKey(Field *f, int key, bool shift, bool ctrl)
{
    VLine rows[MAX_VLINES];
    int count = FieldLayout(f, rows);
    int row = FieldRowOf(rows, count, f->caret);
    int target = f->caret;
    bool move = false;

    if (key == KEY_BACKSPACE || key == KEY_DELETE)
    {
        if (f->caret == f->anchor)
        {
            if (key == KEY_BACKSPACE && f->caret > 0) f->anchor = ctrl? WordStart(f, f->caret) : f->caret - 1;
            if (key == KEY_DELETE && f->caret < f->len) f->anchor = ctrl? WordEnd(f, f->caret) : f->caret + 1;
        }
        FieldDeleteSelection(f);
        return;
    }
    if (key == KEY_ENTER) { FieldInsert(f, '\n'); return; }
    if (ctrl && key == KEY_A) { f->anchor = 0; f->caret = f->len; return; }

    if (key == KEY_LEFT) { target = ctrl? WordStart(f, f->caret) : (f->caret > 0? f->caret - 1 : 0); move = true; }
    if (key == KEY_RIGHT) { target = ctrl? WordEnd(f, f->caret) : (f->caret < f->len? f->caret + 1 : f->len); move = true; }
    if (key == KEY_HOME) { target = rows[row].start; move = true; }
    if (key == KEY_END) { target = RowLimit(f, rows, count, row); move = true; }
    if ((key == KEY_UP) || (key == KEY_DOWN))
    {
        int r = row + (key == KEY_UP? -1 : 1);
        float x = FieldCaretX(f, rows, row, f->caret);
        if (r < 0) target = 0;
        else if (r >= count) target = f->len;
        else target = FieldOffsetAt(f, rows, r, x);
        move = true;
    }
    if (move)
    {
        if (!shift && (f->caret != f->anchor) && (key == KEY_LEFT || key == KEY_RIGHT) && !ctrl)
            target = (key == KEY_LEFT)? (f->caret < f->anchor? f->caret : f->anchor) : (f->caret > f->anchor? f->caret : f->anchor);
        f->caret = target;
        if (!shift) f->anchor = target;
    }
}

void FieldCounts(const Field *f, int *words, int *lines)
{
    *words = 0;
    *lines = 1;
    bool inWord = false;
    for (int i = 0; i < f->len; i++)
    {
        bool sp = (f->text[i] == ' ') || (f->text[i] == '\n');
        if (!sp && !inWord) (*words)++;
        inWord = !sp;
        if (f->text[i] == '\n') (*lines)++;
    }
}
