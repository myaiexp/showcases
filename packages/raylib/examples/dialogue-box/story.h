// The conversation: a small graph of lines, each with up to three replies leading to other lines
#ifndef STORY_H
#define STORY_H

typedef struct Line {
    int speaker;                // 0 the keeper, 1 the traveller (used for replies only)
    const char *text;
    const char *reply[3];       // Reply texts, NULL when unused
    int next[3];                // Line each reply leads to
} Line;

#define STORY_COUNT 8
extern const Line story[STORY_COUNT];

#endif
