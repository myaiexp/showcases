#version 300 es
in vec3 vertexPosition;
in vec4 vertexColor;
uniform mat4 mvp;
out vec3 world;
out vec4 tint;
void main() {
    // DrawCubeV's vertices arrive already in world space (rlgl applies the matrix stack on the CPU)
    world = vertexPosition;
    tint = vertexColor;
    gl_Position = mvp*vec4(vertexPosition, 1.0);
}
