#version 300 es
// Julia and Mandelbrot sets, escape-time with smooth colouring and a cosine palette
precision highp float;
uniform vec4 rect;          // Where this draw sits on screen: x, y, width, height (top-left origin)
uniform vec2 resolution;    // Screen size
uniform vec2 c;             // The Julia constant
uniform vec2 center;        // View centre in the complex plane
uniform float zoom;
uniform float phase;        // Palette scroll
uniform int mode;           // 0: Julia set, 1: Mandelbrot set (the picker)
uniform int palette;
out vec4 finalColor;

// Cosine palettes: a + b*cos(6.28318*(c*t + d)), five presets
const vec3 PA[5] = vec3[5](vec3(0.5), vec3(0.5, 0.4, 0.3), vec3(0.2, 0.5, 0.5), vec3(0.6, 0.3, 0.5), vec3(0.5));
const vec3 PB[5] = vec3[5](vec3(0.5), vec3(0.5, 0.45, 0.4), vec3(0.4, 0.5, 0.5), vec3(0.4, 0.4, 0.5), vec3(0.5));
const vec3 PC[5] = vec3[5](vec3(1.0), vec3(1.0, 0.8, 0.5), vec3(1.0, 0.8, 0.6), vec3(1.0, 1.0, 0.5), vec3(1.0));
const vec3 PD[5] = vec3[5](vec3(0.0, 0.33, 0.67), vec3(0.0, 0.15, 0.3), vec3(0.5, 0.2, 0.0), vec3(0.8, 0.9, 0.3), vec3(0.0, 0.1, 0.2));

void main()
{
    vec2 uv = vec2(gl_FragCoord.x - rect.x, resolution.y - gl_FragCoord.y - rect.y)/rect.zw;
    vec2 span = vec2(3.4, 3.4*rect.w/rect.z);
    vec2 z, k;
    int maxIter;
    if (mode == 0) {
        z = center + (uv - 0.5)*span/zoom;
        k = c;
        maxIter = int(clamp(110.0 + 45.0*log2(zoom), 110.0, 420.0));
    } else {
        z = vec2(0.0);
        k = vec2(-0.6, 0.0) + (uv - 0.5)*span;
        maxIter = 90;
    }
    int i = 0;
    for (; i < maxIter; i++) {
        if (dot(z, z) > 256.0) break;
        z = vec2(z.x*z.x - z.y*z.y, 2.0*z.x*z.y) + k;
    }
    if (i >= maxIter) {
        finalColor = vec4(vec3(0.02, 0.02, 0.05) + 0.03*vec3(length(z)), 1.0);
        return;
    }
    float mu = float(i) + 1.0 - log2(0.5*log2(dot(z, z)));
    float t = mu*0.035 + phase;
    vec3 col = PA[palette] + PB[palette]*cos(6.28318*(PC[palette]*t + PD[palette]));
    if (mode == 1) col *= 0.9;
    finalColor = vec4(col, 1.0);
}
