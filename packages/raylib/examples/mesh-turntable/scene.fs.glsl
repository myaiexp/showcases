#version 300 es
precision mediump float;
in vec2 uv;
in vec3 normal;
uniform sampler2D texture0;
uniform vec4 colDiffuse;
out vec4 finalColor;
void main() {
    vec3 n = normalize(normal);
    float key = max(dot(n, normalize(vec3(0.5, 0.8, 0.4))), 0.0);
    float fill = max(dot(n, normalize(vec3(-0.6, 0.2, -0.5))), 0.0)*0.25;
    vec3 light = vec3(0.28, 0.3, 0.38) + vec3(1.0, 0.95, 0.88)*key*0.8 + vec3(0.4, 0.5, 0.9)*fill;
    vec4 base = texture(texture0, uv)*colDiffuse;
    finalColor = vec4(base.rgb*light, 1.0);
}
