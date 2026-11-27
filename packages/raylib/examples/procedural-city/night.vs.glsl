#version 300 es
in vec3 vertexPosition;
in vec2 vertexTexCoord;
in vec3 vertexNormal;
uniform mat4 mvp;
out vec2 uv;
out vec3 normal;
out float depth;
void main() {
    uv = vertexTexCoord;
    normal = vertexNormal;
    gl_Position = mvp*vec4(vertexPosition, 1.0);
    depth = gl_Position.w;
}
