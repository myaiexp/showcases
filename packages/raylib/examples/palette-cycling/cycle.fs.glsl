#version 300 es
// Palette cycling: each pixel holds a palette index; slices of the palette rotate over time before the lookup
precision highp float;
in vec2 fragTexCoord;
uniform sampler2D texture0;     // Index image: the index is in the red channel
uniform sampler2D texture1;     // The palette, 256x1
uniform vec3 cycles[6];         // For each rotating slice: first index, length, how far it has turned
uniform int blend;              // 1: fade between neighbouring colours; 0: step like the original hardware
out vec4 finalColor;

vec3 lookup(float index) { return texture(texture1, vec2((index + 0.5)/256.0, 0.5)).rgb; }

void main()
{
    float index = floor(texture(texture0, fragTexCoord).r*255.0 + 0.5);
    float next = index;
    float mixAmount = 0.0;
    for (int i = 0; i < 6; i++) {
        vec3 c = cycles[i];
        if (index >= c.x && index < c.x + c.y) {
            float p = index - c.x + c.z;
            float whole = floor(p);
            mixAmount = p - whole;
            index = c.x + mod(whole, c.y);
            next = c.x + mod(whole + 1.0, c.y);
            break;
        }
    }
    vec3 col = lookup(index);
    if (blend == 1) col = mix(col, lookup(next), mixAmount);
    finalColor = vec4(col, 1.0);
}
