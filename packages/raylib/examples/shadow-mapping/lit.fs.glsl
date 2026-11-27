#version 300 es
// Lit fragment shader: Lambert light, with the shadow map looked up from the light's point of view
precision highp float;
in vec3 worldPos;
in vec3 worldNormal;
uniform vec4 colDiffuse;
uniform sampler2D shadowMap;    // Depth seen from the light (bound as the emission map)
uniform mat4 lightVP;           // World to light clip space
uniform vec3 lightDir;          // Towards the light
uniform vec3 viewPos;
uniform int pcfRadius;          // 0: one hard tap, 1: 3x3 taps, 2: 5x5 taps
uniform float texel;            // One shadow-map texel in uv units
uniform int checker;            // 1 for the floor: a procedural tile pattern
out vec4 finalColor;

float shadowAt(vec3 n, vec3 l)
{
    vec4 lp = lightVP*vec4(worldPos, 1.0);
    vec3 p = lp.xyz/lp.w*0.5 + 0.5;
    if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;       // Outside the map: treat as lit
    float bias = max(0.0035*(1.0 - dot(n, l)), 0.0012);
    float lit = 0.0, taps = 0.0;
    for (int y = -pcfRadius; y <= pcfRadius; y++) {
        for (int x = -pcfRadius; x <= pcfRadius; x++) {
            float nearest = texture(shadowMap, p.xy + vec2(float(x), float(y))*texel).r;
            lit += (p.z - bias > nearest) ? 0.0 : 1.0;
            taps += 1.0;
        }
    }
    return lit/taps;
}

void main()
{
    vec3 n = normalize(worldNormal);
    vec3 l = normalize(lightDir);
    vec3 base = colDiffuse.rgb;
    if (checker == 1) {
        vec2 g = floor(worldPos.xz*0.5);
        base = mix(vec3(0.78, 0.74, 0.66), vec3(0.58, 0.55, 0.5), mod(g.x + g.y, 2.0));
    }
    float visible = shadowAt(n, l);
    float diffuse = max(dot(n, l), 0.0)*visible;
    vec3 v = normalize(viewPos - worldPos);
    float spec = pow(max(dot(n, normalize(l + v)), 0.0), 48.0)*visible*0.35;
    vec3 sky = vec3(0.32, 0.4, 0.55)*(0.55 + 0.45*n.y);
    vec3 col = base*(vec3(1.0, 0.92, 0.78)*diffuse*1.15 + sky*0.55) + vec3(spec);
    finalColor = vec4(pow(col, vec3(1.0/2.2)), 1.0);
}
