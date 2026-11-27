#version 300 es
precision highp float;
in vec3 world;
in vec4 tint;
out vec4 finalColor;
void main() {
    // Face normal from screen-space derivatives: DrawCubeV sends no usable normals
    vec3 n = normalize(cross(dFdx(world), dFdy(world)));
    float key = max(dot(n, normalize(vec3(0.45, 0.85, 0.3))), 0.0);
    float side = 0.55 + 0.45*abs(n.x) + 0.2*abs(n.z);
    float light = 0.42 + 0.6*key*side;
    // Each block gets its own small brightness jitter and a darker rim along its edges
    vec3 cell = floor(world + 0.5);
    float jitter = 0.92 + 0.14*fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719)))*43758.5453);
    vec3 g = abs(fract(world + 0.5) - 0.5);
    float edge = step(0.44, g.x) + step(0.44, g.y) + step(0.44, g.z);
    float rim = edge >= 2.0 ? 0.72 : 1.0;
    finalColor = vec4(tint.rgb*light*jitter*rim, tint.a);
}
