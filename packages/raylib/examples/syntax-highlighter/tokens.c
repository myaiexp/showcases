// A small C tokeniser: character tests plus TextFindIndex, TextSubtext and TextIsEqual
#include "raylib.h"
#include "tokens.h"
#include <ctype.h>
#include <stddef.h>

const char *typeNames[T_COUNT] = { "plain", "keyword", "type", "name", "call", "macro", "number", "string", "comment", "directive", "punct" };

static const char *keywords[] = { "if", "else", "for", "while", "do", "return", "switch", "case", "break", "continue", "static", "const", "struct", "typedef", "sizeof", "default", "enum", NULL };
static const char *types[] = { "int", "char", "float", "double", "void", "bool", "unsigned", "long", "short", "Vector2", "Color", "Ball", NULL };

static bool InList(const char *word, const char **list)
{
    for (int i = 0; list[i]; i++) if (TextIsEqual(word, list[i])) return true;
    return false;
}

static void Add(Tok *toks, int *n, int *counts, const char *code, int start, int len, int line, int col, TokType type)
{
    if (*n >= MAX_TOKS) return;
    Tok *t = &toks[(*n)++];
    t->start = start; t->len = len; t->line = line; t->col = col; t->type = type;
    TextCopy(t->text, TextSubtext(code, start, len < 23? len : 23));     // Static buffer: copied out at once
    counts[type]++;
}

int Tokenise(const char *code, Tok *toks, int *counts)
{
    int n = 0, i = 0, line = 0, col = 0;
    int length = (int)TextLength(code);
    for (int t = 0; t < T_COUNT; t++) counts[t] = 0;

    while (i < length)
    {
        char c = code[i];
        int len = 1;
        TokType type = T_PUNCT;
        if (c == '\n') { line++; col = 0; i++; continue; }
        if (c == ' ') { col++; i++; continue; }

        if ((c == '/') && (code[i + 1] == '/'))
        {
            int e = TextFindIndex(code + i, "\n");
            len = (e < 0)? length - i : e;
            type = T_COMMENT;
        }
        else if ((c == '/') && (code[i + 1] == '*'))
        {
            int e = TextFindIndex(code + i + 2, "*/");
            len = (e < 0)? length - i : e + 4;
            type = T_COMMENT;
        }
        else if (c == '#')
        {
            while (isalpha((unsigned char)code[i + len])) len++;
            type = T_PREPROC;
        }
        else if ((c == '"') || (c == '\''))
        {
            while ((i + len < length) && (code[i + len] != c) && (code[i + len] != '\n')) len += (code[i + len] == '\\')? 2 : 1;
            len++;
            type = T_STRING;
        }
        else if (isdigit((unsigned char)c))
        {
            while (isalnum((unsigned char)code[i + len]) || (code[i + len] == '.')) len++;
            type = T_NUMBER;
        }
        else if (isalpha((unsigned char)c) || (c == '_'))
        {
            while (isalnum((unsigned char)code[i + len]) || (code[i + len] == '_')) len++;
            char word[32];
            TextCopy(word, TextSubtext(code, i, len < 31? len : 31));
            int k = i + len;
            while (code[k] == ' ') k++;
            bool upper = (len > 1);
            for (int w = 0; word[w]; w++) if (islower((unsigned char)word[w])) upper = false;
            if (InList(word, keywords)) type = T_KEYWORD;
            else if (InList(word, types)) type = T_TYPE;
            else if (code[k] == '(') type = T_FUNC;
            else if (upper) type = T_MACRO;
            else type = T_IDENT;
        }
        Add(toks, &n, counts, code, i, len, line, col, type);
        for (int k = 0; k < len; k++)           // Walk the token's characters to keep line and column
        {
            if (code[i + k] == '\n') { line++; col = 0; } else col++;
        }
        i += len;
    }
    return n;
}
