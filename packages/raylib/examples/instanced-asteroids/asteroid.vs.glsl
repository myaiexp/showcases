#version 300 es
// Instancing vertex shader: each instance brings its own model matrix through the instanceTransform attribute
in vec3 vertexPosition;
in vec3 vertexNormal;
in mat4 instanceTransform;
uniform mat4 mvp;           // With instancing, raylib sends view*projection only
out vec3 worldPos;
out vec3 worldNormal;
out float tint;
void main()
{
    vec4 world = instanceTransform*vec4(vertexPosition, 1.0);
    worldPos = world.xyz;
    worldNormal = normalize(mat3(instanceTransform)*vertexNormal);     // Scales are uniform, so this is enough
    tint = fract(sin(dot(instanceTransform[3].xyz, vec3(12.9898, 78.233, 37.719)))*43758.5453);
    gl_Position = mvp*world;
}
