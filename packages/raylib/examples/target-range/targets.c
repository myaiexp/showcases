// Shooting-gallery targets: pop-ups, friends, clay discs and a rail target, with their motion and drawing
#include "targets.h"
#include "raymath.h"

static float Rand(float lo, float hi) { return lo + (hi - lo)*GetRandomValue(0, 10000)/10000.0f; }

void SpawnTarget(Target *list, TargetKind kind, float spread)
{
    for (int i = 0; i < MAX_TARGETS; i++)
    {
        if (list[i].active) continue;
        Target t = { .active = true, .kind = kind, .radius = 0.6f };
        float z = -Rand(9.0f, 28.0f);
        if (kind == T_POPUP || kind == T_FRIEND) { t.base = (Vector3){ Rand(-spread, spread)*(-z/30.0f + 0.4f), 0, z }; t.life = Rand(2.2f, 3.6f); t.radius = Rand(0.7f, 1.0f); }
        else if (kind == T_CLAY)
        {
            float side = GetRandomValue(0, 1) ? 1.0f : -1.0f;
            t.base = (Vector3){ -side*spread*0.9f, 0.5f, -Rand(14.0f, 30.0f) };
            t.vel = (Vector3){ side*Rand(5.0f, 9.0f), Rand(9.0f, 12.0f), Rand(-2.0f, 2.0f) };
            t.radius = 0.7f; t.life = 6.0f;
        }
        else { t.base = (Vector3){ 0, 2.4f, -16.0f }; t.radius = 1.3f; t.life = 14.0f; }
        list[i] = t;
        return;
    }
}

void UpdateTargets(Target *list, float dt, float time)
{
    for (int i = 0; i < MAX_TARGETS; i++)
    {
        Target *t = &list[i];
        if (!t->active) continue;
        t->age += dt;
        switch (t->kind)
        {
            case T_POPUP: case T_FRIEND:
            {
                float up = Clamp(fminf(t->age/0.35f, (t->life - t->age)/0.35f), 0.0f, 1.0f);     // rises, waits, sinks
                t->pos = (Vector3){ t->base.x, -t->radius + up*(t->radius*2.0f + 1.1f), t->base.z };
            } break;
            case T_CLAY:
                t->vel.y -= 9.8f*dt;
                t->base = Vector3Add(t->base, Vector3Scale(t->vel, dt));
                t->pos = t->base;
                break;
            default: t->pos = (Vector3){ 15.0f*sinf(time*0.7f), t->base.y + 0.3f*sinf(time*1.9f), t->base.z };
        }
        if (t->age > t->life || t->pos.y < -2.0f) t->active = false;
    }
}

void DrawTargets(const Target *list, float time)
{
    for (int i = 0; i < MAX_TARGETS; i++)
    {
        const Target *t = &list[i];
        if (!t->active) continue;
        Vector3 p = t->pos;
        switch (t->kind)
        {
            case T_POPUP: case T_FRIEND:
            {
                bool friend = t->kind == T_FRIEND;
                DrawCylinderEx((Vector3){ p.x, 0, p.z }, p, 0.08f, 0.08f, 6, (Color){ 90, 70, 50, 255 });
                DrawSphere(p, t->radius, friend ? (Color){ 70, 130, 230, 255 } : (Color){ 235, 70, 60, 255 });
                DrawCylinderEx((Vector3){ p.x, p.y, p.z + t->radius*0.2f }, (Vector3){ p.x, p.y, p.z + t->radius*1.02f }, t->radius*0.6f, t->radius*0.5f, 14, WHITE);
                DrawCylinderEx((Vector3){ p.x, p.y, p.z + t->radius*0.9f }, (Vector3){ p.x, p.y, p.z + t->radius*1.05f }, t->radius*0.3f, t->radius*0.25f, 12, friend ? (Color){ 70, 130, 230, 255 } : (Color){ 235, 70, 60, 255 });
            } break;
            case T_CLAY:
                DrawCylinderEx((Vector3){ p.x, p.y - 0.07f, p.z }, (Vector3){ p.x, p.y + 0.07f, p.z }, 0.7f, 0.5f, 12, (Color){ 255, 140, 40, 255 });
                break;
            default:
                for (int r = 0; r < 4; r++)
                    DrawCylinderEx((Vector3){ p.x, p.y, p.z + r*0.03f }, (Vector3){ p.x, p.y, p.z + r*0.03f + 0.05f }, t->radius*(1.0f - r*0.25f), t->radius*(1.0f - r*0.25f), 20, (r&1) ? WHITE : (Color){ 230, 60, 60, 255 });
                DrawCylinderEx((Vector3){ p.x, 0, p.z - 0.3f }, (Vector3){ p.x, p.y, p.z - 0.3f }, 0.06f, 0.06f, 6, GRAY);
                (void)time;
        }
    }
}

int TargetPoints(const Target *t)
{
    switch (t->kind)
    {
        case T_FRIEND: return -15;
        case T_CLAY: return 25;
        case T_RAIL: return 50;
        default: return -t->pos.z > 19.0f ? 20 : 10;
    }
}
