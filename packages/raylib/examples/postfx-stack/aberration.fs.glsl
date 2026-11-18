#version 300 es
// Chromatic aberration: red and blue are sampled either side of green, more towards the edges
precision highp float;
in vec2 fragTexCoord;
uniform sampler2D texture0;
uniform vec2 resolution;
uniform float time;
out vec4 finalColor;
void main()
{
    vec2 d = fragTexCoord - 0.5;
    float amount = (0.006 + 0.003*sin(time*1.7))*dot(d, d)*4.0 + 0.0012;
    vec2 dir = normalize(d + 0.0001);
    float r = texture(texture0, fragTexCoord + dir*amount*2.0).r;
    float g = texture(texture0, fragTexCoord).g;
    float b = texture(texture0, fragTexCoord - dir*amount*2.0).b;
    finalColor = vec4(r, g, b, 1.0);
}
