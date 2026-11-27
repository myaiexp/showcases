// Demo tape: writes AutomationEvents by hand, the same records StartAutomationEventRecording would make
#include "tape.h"
#include <math.h>

void TapeAdd(AutomationEventList *list, unsigned int frame, unsigned int type, int p0, int p1)
{
    if (list->count >= list->capacity) return;
    list->events[list->count++] = (AutomationEvent){ frame, type, { p0, p1, 0, 0 } };
}

static unsigned int Stroke(AutomationEventList *list, unsigned int f, int key, int steps, void (*curve)(int, int, float *))
{
    TapeAdd(list, f, EV_KEY_DOWN, key, 0);
    for (int i = 0; i < steps; i++)
    {
        float xy[2];
        curve(i, steps, xy);
        TapeAdd(list, f + 1 + i, EV_MOUSE_POS, (int)xy[0], (int)xy[1]);
        if (i == 0) TapeAdd(list, f + 1, EV_MOUSE_DOWN, 0, 0);
    }
    TapeAdd(list, f + 1 + steps, EV_MOUSE_UP, 0, 0);
    TapeAdd(list, f + 1 + steps, EV_KEY_UP, key, 0);
    return f + steps + 16;
}

static void Rose(int i, int n, float *xy)
{
    float t = 2.0f*3.14159265f*i/(n - 1), r = 150.0f*cosf(3.0f*t);
    xy[0] = 260.0f + r*cosf(t); xy[1] = 215.0f + r*sinf(t);
}

static void Spiral(int i, int n, float *xy)
{
    float k = (float)i/(n - 1), t = k*5.0f*2.0f*3.14159265f, r = 8.0f + 120.0f*k;
    xy[0] = 595.0f + r*cosf(t); xy[1] = 200.0f + r*sinf(t);
}

static void Squiggle(int i, int n, float *xy)
{
    float k = (float)i/(n - 1);
    xy[0] = 120.0f + 560.0f*k; xy[1] = 395.0f + 18.0f*sinf(k*6.0f*3.14159265f);
}

void TapeFillDemo(AutomationEventList *list)
{
    unsigned int f = 10;
    f = Stroke(list, f, KEY_ONE, 150, Rose);
    f = Stroke(list, f, KEY_FOUR, 170, Spiral);
    f = Stroke(list, f, KEY_THREE, 90, Squiggle);
}
