#version 300 es
precision mediump float;
in vec2 uv;
in vec3 normal;
in float depth;
uniform sampler2D texture0;
uniform vec4 colDiffuse;
out vec4 finalColor;
void main() {
    // Lit windows keep their glow; walls take a little moonlight; everything fades into the night haze
    vec4 texel = texture(texture0, uv)*colDiffuse;
    float moon = 0.65 + 0.35*dot(normalize(normal), normalize(vec3(-0.4, 0.7, -0.6)));
    float glow = max(max(texel.r, texel.g), texel.b);
    vec3 lit = texel.rgb*mix(moon*0.85, 1.25, smoothstep(0.55, 0.8, glow));
    vec3 haze = vec3(0.07, 0.06, 0.16);
    finalColor = vec4(mix(haze, lit, exp(-depth*0.011)), 1.0);
}
