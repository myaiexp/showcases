// Scroll regions with inertia and rubber-banding, and a clip stack on rlScissor for nested regions
#include "ui.h"
#include "raymath.h"
#include "rlgl.h"

#define MAX_CLIPS 6

static Rectangle clips[MAX_CLIPS];
static int clipCount = 0;

static void ApplyClip(Rectangle r)
{
    // rlScissor counts y from the bottom of the framebuffer, unlike BeginScissorMode's y from the top
    rlDrawRenderBatchActive();
    rlEnableScissorTest();
    rlScissor((int)r.x, GetScreenHeight() - (int)(r.y + r.height), (int)r.width, (int)r.height);
}

void ClipPush(Rectangle area)
{
    if (clipCount > 0) area = GetCollisionRec(clips[clipCount - 1], area);
    if (clipCount < MAX_CLIPS) clips[clipCount++] = area;
    ApplyClip(area);
}

void ClipPop(void)
{
    if (clipCount > 0) clipCount--;
    if (clipCount > 0) ApplyClip(clips[clipCount - 1]);
    else { rlDrawRenderBatchActive(); rlDisableScissorTest(); }
}

Vector2 ScrollerLimit(const Scroller *s)
{
    return (Vector2){ fmaxf(0, s->content.x - s->view.width), fmaxf(0, s->content.y - s->view.height) };
}

static float *Axis(Scroller *s, Vector2 *v) { return s->horizontal? &v->x : &v->y; }

void ScrollerPush(Scroller *s, float amount)
{
    *Axis(s, &s->velocity) += amount;
    s->bar = 1;
}

bool ScrollerCanMove(const Scroller *s, float direction)
{
    Vector2 limit = ScrollerLimit(s);
    float max = s->horizontal? limit.x : limit.y, pos = s->horizontal? s->offset.x : s->offset.y;
    return (direction > 0)? pos < max - 0.5f : pos > 0.5f;
}

void ScrollerStep(Scroller *s, float dt, bool held)
{
    Vector2 limit = ScrollerLimit(s);
    float max = s->horizontal? limit.x : limit.y;
    float *pos = Axis(s, &s->offset), *vel = Axis(s, &s->velocity);

    if (!held)
    {
        *pos += *vel*dt;
        *vel *= expf(-dt*3.5f);                         // Friction: a flick glides and slows
        float target = Clamp(*pos, 0, max);
        if (target != *pos)                             // Past an end: rubber band back, killing the speed
        {
            *pos += (target - *pos)*fminf(1.0f, dt*12.0f);
            *vel *= expf(-dt*14.0f);
        }
        if (fabsf(*vel) < 4.0f) *vel = 0;
    }
    if (fabsf(*vel) > 20.0f || held) s->bar = 1;
    else s->bar = fmaxf(0, s->bar - dt*1.2f);
}

void ScrollerBars(const Scroller *s)
{
    if (s->bar <= 0.01f) return;
    Vector2 limit = ScrollerLimit(s);
    float max = s->horizontal? limit.x : limit.y;
    if (max <= 0) return;
    float viewLen = s->horizontal? s->view.width : s->view.height, contentLen = s->horizontal? s->content.x : s->content.y;
    float pos = s->horizontal? s->offset.x : s->offset.y;
    float length = fmaxf(24, viewLen*viewLen/contentLen);
    float t = Clamp(pos/max, 0, 1);
    Color c = (Color){ 200, 205, 230, (unsigned char)(150*Clamp(s->bar*2, 0, 1)) };
    if (s->horizontal) DrawRectangleRounded((Rectangle){ s->view.x + t*(viewLen - length), s->view.y + s->view.height - 6, length, 4 }, 1, 4, c);
    else DrawRectangleRounded((Rectangle){ s->view.x + s->view.width - 6, s->view.y + t*(viewLen - length), 4, length }, 1, 4, c);
}
