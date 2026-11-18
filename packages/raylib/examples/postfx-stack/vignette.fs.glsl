#version 300 es
// Vignette: the corners fall away to black
precision highp float;
in vec2 fragTexCoord;
uniform sampler2D texture0;
uniform vec2 resolution;
uniform float time;
out vec4 finalColor;
void main()
{
    vec3 col = texture(texture0, fragTexCoord).rgb;
    vec2 d = (fragTexCoord - 0.5)*vec2(1.0, 0.85);
    float v = smoothstep(0.78, 0.2, length(d));
    finalColor = vec4(col*mix(0.15, 1.0, v), 1.0);
}
