#version 300 es
precision mediump float;
in vec2 uv;
in float depth;
uniform sampler2D texture0;
uniform vec4 colDiffuse;
out vec4 finalColor;
void main() {
    // A lantern around the player: colour falls off with distance into a dark teal
    float lamp = exp(-depth*0.11);
    vec3 base = texture(texture0, uv).rgb*colDiffuse.rgb;
    finalColor = vec4(mix(vec3(0.02, 0.04, 0.06), base*vec3(1.15, 1.05, 0.9), lamp), 1.0);
}
