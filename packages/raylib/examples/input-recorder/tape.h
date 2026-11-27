// Tape helpers: event type numbers, and a demo event list filled in code
#ifndef TAPE_H
#define TAPE_H
#include "raylib.h"

// raylib's AutomationEventType values (the enum is private to rcore.c)
#define EV_KEY_UP 1
#define EV_KEY_DOWN 2
#define EV_MOUSE_UP 5
#define EV_MOUSE_DOWN 6
#define EV_MOUSE_POS 7

// Appends one event to the list, if there is room
void TapeAdd(AutomationEventList *list, unsigned int frame, unsigned int type, int p0, int p1);

// Fills an empty list with a short drawing: a rose, a spiral and a wavy underline
void TapeFillDemo(AutomationEventList *list);

#endif
