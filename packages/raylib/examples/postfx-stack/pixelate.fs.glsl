#version 300 es
// Pixelate: the picture is sampled on a coarse grid of blocks
precision highp float;
in vec2 fragTexCoord;
uniform sampler2D texture0;
uniform vec2 resolution;
uniform float time;
out vec4 finalColor;
void main()
{
    vec2 block = vec2(6.0)/resolution;
    vec2 uv = (floor(fragTexCoord/block) + 0.5)*block;
    finalColor = vec4(texture(texture0, uv).rgb, 1.0);
}
