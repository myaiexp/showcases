#version 300 es
// Toon vertex shader: world-space position and normal for the cel shading
in vec3 vertexPosition;
in vec3 vertexNormal;
uniform mat4 mvp;
uniform mat4 matModel;
uniform mat4 matNormal;
out vec3 worldPos;
out vec3 worldNormal;
void main()
{
    worldPos = vec3(matModel*vec4(vertexPosition, 1.0));
    worldNormal = normalize(vec3(matNormal*vec4(vertexNormal, 0.0)));
    gl_Position = mvp*vec4(vertexPosition, 1.0);
}
