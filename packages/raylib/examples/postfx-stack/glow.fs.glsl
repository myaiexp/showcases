#version 300 es
// Glow: bright parts of the picture are blurred over a disc of taps and added back
precision highp float;
in vec2 fragTexCoord;
uniform sampler2D texture0;
uniform vec2 resolution;
uniform float time;
out vec4 finalColor;
void main()
{
    vec3 base = texture(texture0, fragTexCoord).rgb;
    vec3 glow = vec3(0.0);
    float radius = 0.022;
    for (int i = 0; i < 40; i++) {
        float fi = float(i) + 1.0;
        float angle = fi*2.39996;                      // Golden angle spreads the taps evenly
        float r = radius*sqrt(fi/40.0);
        vec2 offset = vec2(cos(angle), sin(angle)*resolution.x/resolution.y)*r;
        vec3 s = texture(texture0, fragTexCoord + offset).rgb;
        glow += max(s - vec3(0.28), 0.0);              // Only what is bright enough blooms
    }
    glow /= 40.0;
    finalColor = vec4(base + glow*3.2, 1.0);
}
