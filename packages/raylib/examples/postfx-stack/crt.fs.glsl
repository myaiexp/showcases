#version 300 es
// CRT: barrel curvature, scanlines, a phosphor mask and a slow flicker
precision highp float;
in vec2 fragTexCoord;
uniform sampler2D texture0;
uniform vec2 resolution;
uniform float time;
out vec4 finalColor;
void main()
{
    vec2 p = fragTexCoord - 0.5;
    p *= 1.0 + 0.16*dot(p, p)*2.0;                     // Barrel distortion
    vec2 uv = p + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) { finalColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
    vec3 col = texture(texture0, uv).rgb;
    float line = 0.5 + 0.5*sin(uv.y*resolution.y*3.14159*0.5 + time*2.0);
    col *= 0.78 + 0.22*line;                           // Scanlines
    float px = mod(gl_FragCoord.x, 3.0);
    vec3 mask = vec3(px < 1.0 ? 1.0 : 0.72, (px >= 1.0 && px < 2.0) ? 1.0 : 0.72, px >= 2.0 ? 1.0 : 0.72);
    col *= mask*1.12;
    col *= 0.96 + 0.04*sin(time*60.0);                 // Flicker
    vec2 e = smoothstep(0.0, 0.03, uv)*smoothstep(0.0, 0.03, 1.0 - uv);
    finalColor = vec4(col*e.x*e.y, 1.0);
}
