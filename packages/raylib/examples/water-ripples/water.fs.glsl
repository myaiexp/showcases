#version 300 es
// Water: the pool floor (texture0) seen through a surface whose slope comes from the heightfield (texture1)
precision highp float;
in vec2 fragTexCoord;
uniform sampler2D texture0;
uniform sampler2D texture1;
uniform float time;
out vec4 finalColor;

void main()
{
    // texture0 is a render texture, so its v runs up; the heightfield is an ordinary texture
    vec2 hv = vec2(fragTexCoord.x, 1.0 - fragTexCoord.y);
    vec4 w = texture(texture1, hv);
    vec2 g = (w.rg - 0.5)/0.8;
    float h = (w.b - 0.5)*2.0;

    vec2 refracted = fragTexCoord + vec2(g.x, -g.y)*0.12;
    vec3 floorCol = texture(texture0, refracted).rgb;
    floorCol += 0.6*vec3(g.x*0.9 - g.y*0.6)*vec3(0.7, 0.9, 1.0);                     // Light gathers on slopes facing the sun

    vec3 n = normalize(vec3(-g.x*4.0, g.y*4.0, 1.0));
    vec3 light = normalize(vec3(-0.45, 0.5, 0.75));
    float spec = pow(max(dot(n, normalize(light + vec3(0.0, 0.0, 1.0))), 0.0), 90.0);
    float sky = pow(1.0 - n.z, 1.5);

    vec3 col = floorCol*vec3(0.78, 0.95, 1.05);
    col += vec3(0.8, 0.9, 1.0)*(spec*1.3 + sky*1.5);
    col += vec3(0.02, 0.06, 0.1)*(1.0 + h);
    vec2 q = fragTexCoord - 0.5;
    col *= 1.0 - 0.55*dot(q, q);
    finalColor = vec4(col, 1.0);
}
