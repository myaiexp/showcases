#version 300 es
// Depth view: shows the shadow map's depth as grey, near is dark
precision mediump float;
in vec2 fragTexCoord;
uniform sampler2D texture0;
out vec4 finalColor;
void main()
{
    float d = texture(texture0, fragTexCoord).r;
    finalColor = vec4(vec3(clamp((d - 0.25)*3.5, 0.0, 1.0)), 1.0);      // Everything sits in a narrow band: stretch it
}
