#version 300 es
// Outline fragment shader: flat ink
precision mediump float;
uniform vec4 ink;
out vec4 finalColor;
void main() { finalColor = ink; }
