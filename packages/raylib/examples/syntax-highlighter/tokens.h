// A small C tokeniser built on raylib's text functions
#ifndef TOKENS_H
#define TOKENS_H

typedef enum { T_PLAIN, T_KEYWORD, T_TYPE, T_IDENT, T_FUNC, T_MACRO, T_NUMBER, T_STRING, T_COMMENT, T_PREPROC, T_PUNCT, T_COUNT } TokType;

typedef struct Tok {
    int start, len;         // Byte range in the source
    int line, col;          // Where it begins
    TokType type;
    char text[24];          // The first bytes of the token, for matching identifiers
} Tok;

#define MAX_TOKS 900

extern const char *typeNames[T_COUNT];
// Fills toks and returns how many; counts[type] gets the tally
int Tokenise(const char *code, Tok *toks, int *counts);

#endif
