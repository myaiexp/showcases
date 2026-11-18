#version 300 es
// Asteroid fragment shader: the star at the origin lights each rock; colour varies per instance
precision highp float;
in vec3 worldPos;
in vec3 worldNormal;
in float tint;
uniform vec3 viewPos;
out vec4 finalColor;

void main()
{
    vec3 n = normalize(worldNormal);
    vec3 base = mix(vec3(0.30, 0.26, 0.24), vec3(0.62, 0.53, 0.45), tint);
    if (tint > 0.9) base = vec3(0.38, 0.44, 0.55);               // A few icy-blue rocks
    if (tint < 0.07) base = vec3(0.55, 0.28, 0.2);               // A few rusty ones

    vec3 toStar = -worldPos;
    float dist = length(toStar);
    vec3 l = toStar/dist;
    float glow = 1.0/(1.0 + dist*dist/1400.0);
    float diffuse = max(dot(n, l), 0.0);
    vec3 v = normalize(viewPos - worldPos);
    float spec = pow(max(dot(n, normalize(l + v)), 0.0), 20.0)*0.25;
    vec3 col = base*(vec3(1.0, 0.85, 0.62)*diffuse*glow*3.0 + vec3(0.05, 0.06, 0.1)) + vec3(1.0, 0.9, 0.7)*spec*diffuse*glow;
    finalColor = vec4(pow(col, vec3(1.0/2.2)), 1.0);
}
