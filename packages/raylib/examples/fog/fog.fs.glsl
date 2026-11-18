#version 300 es
// Fog fragment shader: lighting, then blended into the fog by the optical depth along the view ray
precision highp float;
in vec3 worldPos;
in vec3 worldNormal;
uniform vec4 colDiffuse;
uniform vec3 viewPos;
uniform vec3 fogColor;
uniform float density;          // Fog thickness at ground level
uniform float heightFalloff;    // How quickly the fog thins with height
uniform vec3 sunDir;
uniform vec3 sunColor;
uniform vec3 ambient;
out vec4 finalColor;

void main()
{
    vec3 n = normalize(worldNormal);
    vec3 lit = colDiffuse.rgb*(ambient*(0.6 + 0.4*n.y) + sunColor*max(dot(n, sunDir), 0.0));

    // Fog that thins exponentially with height, integrated exactly along the ray from the eye:
    // optical depth = density * length * mean of exp(-k*y) over the heights the ray passes
    vec3 toEye = viewPos - worldPos;
    float dist = length(toEye);
    float k = max(heightFalloff, 0.0001);
    float dy = viewPos.y - worldPos.y;
    float mean = (abs(k*dy) < 0.001) ? exp(-k*viewPos.y) : (exp(-k*worldPos.y) - exp(-k*viewPos.y))/(k*dy);
    float depth = density*dist*mean;
    float fog = 1.0 - exp(-depth*depth*0.6 - depth*0.4);
    finalColor = vec4(mix(lit, fogColor, clamp(fog, 0.0, 1.0)), 1.0);
}
