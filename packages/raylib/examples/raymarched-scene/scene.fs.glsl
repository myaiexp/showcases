#version 300 es
// Raymarched scene: signed distance fields, soft shadows and ambient occlusion in one full-screen pass
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform vec3 camPos;
uniform vec3 camTarget;
uniform vec3 sunDir;
out vec4 finalColor;

mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }

float sdSphere(vec3 p, float r) { return length(p) - r; }
float sdRoundBox(vec3 p, vec3 b, float r)
{
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float sdTorus(vec3 p, vec2 t) { return length(vec2(length(p.xz) - t.x, p.y)) - t.y; }
float sdCapsule(vec3 p, float h, float r) { p.y -= clamp(p.y, 0.0, h); return length(p) - r; }
float smin(float a, float b, float k)
{
    float h = max(k - abs(a - b), 0.0)/k;
    return min(a, b) - h*h*k*0.25;
}

// The world: x is the distance, y the material (1 floor, 2 blob, 3 box, 4 torus, 5 pillars)
vec2 map(vec3 p)
{
    vec2 res = vec2(p.y, 1.0);

    vec3 q = p - vec3(0.0, 1.3, 0.0);
    float blob = sdSphere(q, 0.75);
    for (int i = 0; i < 3; i++) {
        float fi = float(i);
        vec3 o = vec3(cos(time*0.9 + fi*2.1)*1.2, sin(time*1.3 + fi*1.7)*0.55, sin(time*0.9 + fi*2.1)*1.2);
        blob = smin(blob, sdSphere(q - o, 0.42), 0.7);
    }
    if (blob < res.x) res = vec2(blob, 2.0);

    vec3 r = p - vec3(-3.4, 0.95, 0.6);
    r.xz *= rot(time*0.5);
    r.yz *= rot(time*0.31);
    float box = sdRoundBox(r, vec3(0.55), 0.18);
    if (box < res.x) res = vec2(box, 3.0);

    r = p - vec3(3.4, 1.0, -0.4);
    r.yz *= rot(1.1 + 0.4*sin(time*0.4));
    r.xz *= rot(time*0.6);
    float torus = sdTorus(r, vec2(0.8, 0.25));
    if (torus < res.x) res = vec2(torus, 4.0);

    // A row of capsule pillars behind, with the floor repeated under them
    vec3 c = p - vec3(0.0, 0.0, -4.5);
    c.x = mod(c.x + 1.5, 3.0) - 1.5;
    float pillars = sdCapsule(c, 1.6 + 0.5*sin(floor((p.x + 1.5)/3.0)*1.9), 0.4);
    if (pillars < res.x) res = vec2(pillars, 5.0);
    return res;
}

vec3 normalAt(vec3 p)
{
    vec2 e = vec2(0.0015, -0.0015);
    return normalize(e.xyy*map(p + e.xyy).x + e.yyx*map(p + e.yyx).x + e.yxy*map(p + e.yxy).x + e.xxx*map(p + e.xxx).x);
}

// Soft shadow: the closest miss along the ray towards the light darkens the penumbra
float softShadow(vec3 ro, vec3 rd)
{
    float res = 1.0, t = 0.04;
    for (int i = 0; i < 48; i++) {
        float h = map(ro + rd*t).x;
        res = min(res, 9.0*h/t);
        t += clamp(h, 0.03, 0.5);
        if (res < 0.003 || t > 14.0) break;
    }
    res = clamp(res, 0.0, 1.0);
    return res*res*(3.0 - 2.0*res);
}

float ambientOcclusion(vec3 p, vec3 n)
{
    float occ = 0.0, w = 1.0;
    for (int i = 1; i <= 5; i++) {
        float h = 0.05 + 0.13*float(i);
        occ += (h - map(p + n*h).x)*w;
        w *= 0.7;
    }
    return clamp(1.0 - 1.6*occ, 0.0, 1.0);
}

vec3 sky(vec3 rd)
{
    vec3 col = mix(vec3(0.75, 0.82, 0.92), vec3(0.18, 0.34, 0.66), clamp(rd.y*1.4, 0.0, 1.0));
    float s = max(dot(rd, sunDir), 0.0);
    col += vec3(1.0, 0.7, 0.4)*(pow(s, 6.0)*0.25 + pow(s, 300.0)*2.0);
    return col;
}

void main()
{
    vec2 uv = (gl_FragCoord.xy*2.0 - resolution)/resolution.y;
    vec3 fw = normalize(camTarget - camPos);
    vec3 rt = normalize(cross(fw, vec3(0.0, 1.0, 0.0)));
    vec3 up = cross(rt, fw);
    vec3 rd = normalize(uv.x*rt + uv.y*up + 1.7*fw);

    float t = 0.0, mat = 0.0;
    for (int i = 0; i < 110; i++) {
        vec2 h = map(camPos + rd*t);
        if (h.x < 0.0008*t) { mat = h.y; break; }
        t += h.x*0.9;
        if (t > 40.0) break;
    }

    vec3 col = sky(rd);
    if (mat > 0.0) {
        vec3 p = camPos + rd*t;
        vec3 n = normalAt(p);
        vec3 base;
        if (mat < 1.5) {
            vec2 g = floor(p.xz*0.9);
            base = mix(vec3(0.82, 0.78, 0.7), vec3(0.2, 0.42, 0.46), mod(g.x + g.y, 2.0));
        }
        else if (mat < 2.5) base = vec3(1.0, 0.52, 0.2);
        else if (mat < 3.5) base = vec3(0.25, 0.45, 0.95);
        else if (mat < 4.5) base = vec3(0.95, 0.35, 0.6);
        else base = vec3(0.75, 0.78, 0.82);

        float sh = softShadow(p + n*0.02, sunDir);
        float occ = ambientOcclusion(p, n);
        float dif = max(dot(n, sunDir), 0.0)*sh;
        float sky_l = (0.5 + 0.5*n.y)*occ;
        float bounce = max(dot(n, normalize(vec3(-sunDir.x, 0.0, -sunDir.z))), 0.0)*0.25*occ;
        vec3 h = normalize(sunDir - rd);
        float spec = pow(max(dot(n, h), 0.0), 40.0)*dif*(mat > 1.5 ? 0.9 : 0.15);
        float fres = pow(1.0 - max(dot(n, -rd), 0.0), 4.0)*occ*(mat > 1.5 ? 0.6 : 0.1);

        col = base*(vec3(1.0, 0.9, 0.78)*dif*1.5 + vec3(0.35, 0.5, 0.75)*sky_l*0.55 + vec3(0.4, 0.3, 0.25)*bounce);
        col += spec + fres*sky(reflect(rd, n));
        col = mix(col, sky(rd), 1.0 - exp(-0.0016*t*t));     // Distance haze
    }
    col = pow(col, vec3(1.0/2.2));
    vec2 q = gl_FragCoord.xy/resolution;
    col *= 0.6 + 0.4*pow(16.0*q.x*q.y*(1.0 - q.x)*(1.0 - q.y), 0.2);
    finalColor = vec4(col, 1.0);
}
