#version 300 es
precision mediump float;
in vec2 uv;
in vec3 worldPos;
in vec3 worldNormal;
uniform sampler2D texture0;
uniform vec4 colDiffuse;
uniform float emissive;
out vec4 finalColor;
void main() {
    // Planets are lit by the sun at the origin; the sun itself (emissive = 1) is not
    vec3 n = normalize(worldNormal);
    vec3 toSun = normalize(-worldPos);
    float lit = smoothstep(-0.08, 0.35, dot(n, toSun));
    vec3 base = texture(texture0, uv).rgb*colDiffuse.rgb;
    vec3 shaded = base*(0.05 + 1.15*lit);
    finalColor = vec4(mix(shaded, base*1.25, emissive), 1.0);
}
