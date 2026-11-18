#version 300 es
// Flag fragment shader: cloth weave, sun and sky light, and light shining through from behind
precision highp float;
in vec3 worldPos;
in vec3 worldNormal;
in vec2 uv;
uniform sampler2D texture0;
uniform vec3 sunDir;
uniform vec3 viewPos;
out vec4 finalColor;

void main()
{
    vec3 n = normalize(worldNormal);
    if (!gl_FrontFacing) n = -n;                                  // Both sides of the cloth are visible
    vec3 base = texture(texture0, uv).rgb;
    float weave = 0.93 + 0.07*sin(uv.x*620.0)*sin(uv.y*410.0);
    float diffuse = max(dot(n, sunDir), 0.0);
    float through = max(dot(-n, sunDir), 0.0)*0.35;               // Thin cloth glows when the sun is behind it
    vec3 sky = vec3(0.45, 0.55, 0.75)*(0.45 + 0.35*n.y);
    vec3 col = base*weave*(vec3(1.0, 0.94, 0.82)*(diffuse*1.05 + through) + sky*0.6);
    vec3 v = normalize(viewPos - worldPos);
    col += vec3(0.2)*pow(max(dot(n, normalize(sunDir + v)), 0.0), 40.0)*diffuse;
    finalColor = vec4(pow(col, vec3(1.0/1.2)), 1.0);
}
