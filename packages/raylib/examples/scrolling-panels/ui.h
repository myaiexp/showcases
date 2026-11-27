// Scroll regions with inertia and rubber-banding, and a clip stack on rlScissor for nested regions
#ifndef UI_H
#define UI_H

#include "raylib.h"

typedef struct Scroller {
    Rectangle view;         // Where the region is on screen
    Vector2 content;        // Size of everything inside it
    Vector2 offset;         // How far the content has moved up/left (0 = top-left)
    Vector2 velocity;       // Pixels per second, carried on after a flick
    float bar;              // Scrollbar visibility, 1 right after movement
    bool horizontal;        // Which axis it moves along (it never does both)
} Scroller;

Vector2 ScrollerLimit(const Scroller *s);                       // Largest offset
void ScrollerPush(Scroller *s, float amount);                   // Add an impulse along its axis (pixels per second)
void ScrollerStep(Scroller *s, float dt, bool held);            // Friction, rubber band, bar fade
void ScrollerBars(const Scroller *s);
bool ScrollerCanMove(const Scroller *s, float direction);      // False when it is already at that end

// Clip stack: each region is clipped to the overlap with the region it sits in
void ClipPush(Rectangle area);
void ClipPop(void);

#endif
