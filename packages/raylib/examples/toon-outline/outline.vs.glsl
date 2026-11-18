#version 300 es
// Outline vertex shader: pushes every vertex out along its normal by a fixed number of screen pixels
in vec3 vertexPosition;
in vec3 vertexNormal;
uniform mat4 mvp;
uniform float thickness;    // In pixels
const vec2 halfScreen = vec2(400.0, 225.0);
void main()
{
    vec4 clip = mvp*vec4(vertexPosition, 1.0);
    vec4 n = mvp*vec4(vertexNormal, 0.0);
    vec2 dir = normalize(n.xy*halfScreen + vec2(0.0001));
    clip.xy += dir*thickness/halfScreen*clip.w;
    gl_Position = clip;
}
