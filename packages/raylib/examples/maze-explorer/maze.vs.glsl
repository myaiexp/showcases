#version 300 es
in vec3 vertexPosition;
in vec2 vertexTexCoord;
uniform mat4 mvp;
out vec2 uv;
out float depth;
void main() {
    uv = vertexTexCoord;
    gl_Position = mvp*vec4(vertexPosition, 1.0);
    depth = gl_Position.w;
}
