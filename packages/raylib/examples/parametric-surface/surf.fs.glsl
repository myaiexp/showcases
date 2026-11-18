#version 300 es
precision mediump float;
in vec3 worldPos;
in vec3 worldNormal;
in vec4 tint;
uniform vec3 viewPos;
out vec4 finalColor;
void main() {
    // Two-sided: flip the normal on back faces so open surfaces are lit from both sides
    vec3 n = normalize(worldNormal);
    if (!gl_FrontFacing) n = -n;
    vec3 v = normalize(viewPos - worldPos);
    vec3 l1 = normalize(vec3(0.6, 0.9, 0.5)), l2 = normalize(vec3(-0.7, -0.2, -0.6));
    float d = max(dot(n, l1), 0.0) + 0.35*max(dot(n, l2), 0.0);
    float s = pow(max(dot(n, normalize(l1 + v)), 0.0), 40.0);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
    vec3 c = tint.rgb*(0.22 + 0.85*d) + vec3(s*0.35) + rim*vec3(0.2, 0.25, 0.4);
    finalColor = vec4(c, 1.0);
}
