#version 300 es
// Flag vertex shader: displaces the plane out of its surface with travelling waves, and rebuilds the
// normal from the displaced neighbours so the folds catch the light
in vec3 vertexPosition;
in vec2 vertexTexCoord;
uniform mat4 mvp;
uniform mat4 matModel;
uniform mat4 matNormal;
uniform float time;
uniform float wind;
out vec3 worldPos;
out vec3 worldNormal;
out vec2 uv;

const float HALF_W = 2.4;       // The mesh is 4.8 wide; the pole is at x = -HALF_W

// Height of the cloth above its resting plane at a point (x, z)
float wave(vec2 p)
{
    float hold = clamp((p.x + HALF_W)/(2.0*HALF_W), 0.0, 1.0);      // 0 at the pole, 1 at the free edge
    float amp = wind*1.5*pow(hold, 1.15);
    float phase = p.x*2.1 - time*(2.6 + wind*2.2) + p.y*0.8;
    float d = 0.34*sin(phase) + 0.16*sin(phase*2.2 + 1.3 - time*1.1 + p.y*1.6) + 0.06*sin(p.x*7.0 - time*5.0*wind + p.y*4.0);
    return amp*d;
}

void main()
{
    vec2 p = vertexPosition.xz;
    float h = wave(p);
    float e = 0.02;
    float hx = wave(p + vec2(e, 0.0));
    float hz = wave(p + vec2(0.0, e));
    vec3 n = normalize(vec3(-(hx - h), e, -(hz - h)));

    vec3 pos = vec3(p.x - 0.1*h*h*wind, h, p.y);                  // Waves pull the free edge in a little
    worldPos = vec3(matModel*vec4(pos, 1.0));
    worldNormal = normalize(vec3(matNormal*vec4(n, 0.0)));
    uv = vertexTexCoord;
    gl_Position = mvp*vec4(pos, 1.0);
}
