// Bumper cars: car state, driving model, drawing, and the arena obstacles they bounce off
#include "cars.h"
#include "raymath.h"
#include "rlgl.h"

const Pillar pillars[4] = { { { -6, -5 }, 1.2f }, { { 6, -5 }, 1.2f }, { { -6, 5 }, 1.2f }, { { 6, 5 }, 1.2f } };
const BoundingBox pads[2] = { { { -1.8f, 0, -1.8f }, { 1.8f, 0.1f, 1.8f } }, { { -1.8f, 0, 9.2f }, { 1.8f, 0.1f, 12.8f } } };

void DriveCar(Car *c, float dt)
{
    Vector2 fwd = { sinf(c->heading), cosf(c->heading) }, right = { -cosf(c->heading), sinf(c->heading) };
    float vf = Vector2DotProduct(c->vel, fwd), vr = Vector2DotProduct(c->vel, right);
    bool boosting = c->boostLeft > 0.0f && c->throttle > 0.9f && c->human && IsKeyDown(KEY_SPACE);
    float top = boosting ? 13.0f : 8.5f;
    vf += c->throttle*(boosting ? 26.0f : 15.0f)*dt;
    vf -= vf*0.5f*dt;
    vr *= expf(-5.0f*dt);                                   // tyres grip sideways, but a hard hit still slides
    vf = Clamp(vf, -top*0.5f, top);
    c->heading += c->turn*2.7f*Clamp(vf/4.0f, -1.0f, 1.0f)*dt;
    if (boosting) c->boostLeft = fmaxf(c->boostLeft - dt*0.5f, 0.0f); else c->boostLeft = fminf(c->boostLeft + dt*0.1f, 1.0f);
    fwd = (Vector2){ sinf(c->heading), cosf(c->heading) }; right = (Vector2){ -cosf(c->heading), sinf(c->heading) };
    c->vel = Vector2Add(Vector2Scale(fwd, vf), Vector2Scale(right, vr));
    c->pos = Vector2Add(c->pos, Vector2Scale(c->vel, dt));
    c->flash = fmaxf(c->flash - dt*3.0f, 0.0f);
    c->cooldown = fmaxf(c->cooldown - dt, 0.0f);
    c->wobble += Vector2Length(c->vel)*dt;
}

void SteerAI(Car *c, const Car *all, float dt)
{
    (void)dt;
    Vector2 goal = { 0, 0 };
    float best = 1e9f;
    for (int i = 0; i < CARS; i++)
    {
        if (&all[i] == c) continue;
        float d = Vector2Distance(c->pos, all[i].pos);
        if (d < best) { best = d; goal = Vector2Add(all[i].pos, Vector2Scale(all[i].vel, 0.35f)); }
    }
    if (fabsf(c->pos.x) > HALF - 3.0f || fabsf(c->pos.y) > HALF - 3.0f) goal = Vector2Scale(c->pos, -0.3f);
    Vector2 to = Vector2Subtract(goal, c->pos);
    float diff = Wrap(atan2f(to.x, to.y) - c->heading, -PI, PI);
    c->turn = Clamp(diff*2.0f, -1.0f, 1.0f);
    c->throttle = fabsf(diff) < 1.8f ? c->temper : -0.4f;
}

void DrawCar(const Car *c, float t)
{
    Vector3 p = { c->pos.x, 0.0f, c->pos.y };
    DrawCylinder((Vector3){ p.x, 0.01f, p.z }, 1.5f, 1.5f, 0.01f, 16, Fade(BLACK, 0.35f));
    rlPushMatrix();
        rlTranslatef(p.x, 0.0f, p.z);
        rlRotatef(c->heading*RAD2DEG, 0, 1, 0);
        Color body = c->flash > 0 ? ColorLerp(c->color, WHITE, c->flash) : c->color;
        DrawCubeV((Vector3){ 0, 0.2f, 0 }, (Vector3){ 1.95f, 0.22f, 2.7f }, (Color){ 30, 30, 36, 255 });          // rubber bumper ring
        DrawCubeV((Vector3){ 0, 0.55f, 0 }, (Vector3){ 1.6f, 0.55f, 2.4f }, body);
        DrawCubeV((Vector3){ 0, 1.1f, -0.2f }, (Vector3){ 1.1f, 0.55f, 1.2f }, ColorBrightness(body, 0.25f));
        DrawCubeV((Vector3){ 0, 1.15f, 0.42f }, (Vector3){ 0.9f, 0.4f, 0.05f }, (Color){ 20, 30, 50, 255 });       // windscreen
        DrawCubeV((Vector3){ 0.5f, 0.6f, 1.22f }, (Vector3){ 0.35f, 0.2f, 0.05f }, YELLOW);
        DrawCubeV((Vector3){ -0.5f, 0.6f, 1.22f }, (Vector3){ 0.35f, 0.2f, 0.05f }, YELLOW);
        DrawCylinderEx((Vector3){ 0, 1.35f, -1.0f }, (Vector3){ 0, 2.8f, -1.0f }, 0.04f, 0.04f, 6, GRAY);        // the pole
        DrawSphere((Vector3){ 0, 2.85f, -1.0f }, 0.09f + 0.04f*sinf(t*20.0f + c->wobble), (Color){ 200, 230, 255, 255 });
    rlPopMatrix();
    if (c->human) DrawCircle3D((Vector3){ p.x, 0.04f, p.z }, 1.7f, (Vector3){ 1, 0, 0 }, 90.0f, WHITE);
}

void DrawArena(float t)
{
    DrawPlane((Vector3){ 0, -0.02f, 0 }, (Vector2){ 90, 90 }, (Color){ 12, 14, 22, 255 });
    // the floor: a grid of checker tiles drawn as flat quads
    for (int x = -7; x < 7; x++) for (int z = -7; z < 7; z++)
        DrawCubeV((Vector3){ x*2.0f + 1, -0.04f, z*2.0f + 1 }, (Vector3){ 2.0f, 0.06f, 2.0f }, ((x + z)&1) ? (Color){ 46, 50, 72, 255 } : (Color){ 34, 38, 58, 255 });
    for (int i = 0; i < 2; i++)
    {
        Vector3 c = { (pads[i].min.x + pads[i].max.x)/2, 0.06f, (pads[i].min.z + pads[i].max.z)/2 };
        DrawCubeV(c, (Vector3){ 3.6f, 0.1f, 3.6f }, ColorLerp((Color){ 20, 120, 80, 255 }, (Color){ 120, 255, 180, 255 }, 0.5f + 0.5f*sinf(t*5.0f)));
    }
    for (int i = 0; i < 4; i++)
    {
        DrawCylinder((Vector3){ pillars[i].pos.x, 0, pillars[i].pos.y }, pillars[i].radius, pillars[i].radius, 1.3f, 16, (Color){ 230, 90, 60, 255 });
        DrawCylinder((Vector3){ pillars[i].pos.x, 1.0f, pillars[i].pos.y }, pillars[i].radius + 0.05f, pillars[i].radius + 0.05f, 0.25f, 16, WHITE);
    }
    for (int s = 0; s < 14; s++)      // striped rails on all four sides
    {
        Color c = (s&1) ? (Color){ 230, 230, 240, 255 } : (Color){ 220, 60, 70, 255 };
        float a = -HALF + 2.0f + s*2.0f;
        DrawCubeV((Vector3){ a, 0.5f, -HALF - 0.4f }, (Vector3){ 2.0f, 1.0f, 0.8f }, c);
        DrawCubeV((Vector3){ a, 0.5f, HALF + 0.4f }, (Vector3){ 2.0f, 1.0f, 0.8f }, c);
        DrawCubeV((Vector3){ -HALF - 0.4f, 0.5f, a }, (Vector3){ 0.8f, 1.0f, 2.0f }, c);
        DrawCubeV((Vector3){ HALF + 0.4f, 0.5f, a }, (Vector3){ 0.8f, 1.0f, 2.0f }, c);
    }
}
