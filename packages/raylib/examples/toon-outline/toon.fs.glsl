#version 300 es
// Toon fragment shader: the diffuse term is cut into flat bands, with a hard highlight and rim
precision highp float;
in vec3 worldPos;
in vec3 worldNormal;
uniform vec4 colDiffuse;
uniform vec3 viewPos;
uniform vec3 lightDir;      // Towards the light
uniform int bands;          // Number of flat tones; 0 gives smooth shading to compare
out vec4 finalColor;

void main()
{
    vec3 n = normalize(worldNormal);
    vec3 v = normalize(viewPos - worldPos);
    float ndl = dot(n, normalize(lightDir));
    float lit = clamp(ndl*0.5 + 0.5, 0.0, 1.0);                  // Wrapped diffuse keeps the dark side readable
    float tone = (bands > 0) ? floor(lit*float(bands) + 0.0001)/float(bands) : lit;
    tone = (bands > 0) ? min(tone + 0.5/float(bands), 1.0) : lit;

    vec3 shadowTint = colDiffuse.rgb*vec3(0.32, 0.36, 0.6);       // Shadows lean cool, not just darker
    vec3 col = mix(shadowTint, colDiffuse.rgb*vec3(1.08, 1.04, 0.98), tone);

    float spec = pow(max(dot(n, normalize(normalize(lightDir) + v)), 0.0), 60.0);
    spec = (bands > 0) ? step(0.5, spec) : spec;
    col += vec3(0.9)*spec*0.55;

    float rim = 1.0 - max(dot(n, v), 0.0);
    rim = (bands > 0) ? step(0.72, rim)*step(0.15, ndl + 0.3) : pow(rim, 3.0)*0.3;
    col += colDiffuse.rgb*rim*0.35;
    finalColor = vec4(col, 1.0);
}
