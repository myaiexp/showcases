// Three hand-written fragment shaders on ShaderMount's vertex stage
//
// ShaderMount's vertex shader (#version 300 es) hands every fragment shader the sizing-aware
// coordinates v_objectUV (a square box centred on 0, -0.5…0.5, fitted with u_fit/u_scale…)
// and v_patternUV, and ShaderMount itself sets u_time (seconds), u_resolution and u_pixelRatio.
// Everything else is a uniform you declare and pass.

const HEADER = `#version 300 es
precision mediump float;
uniform float u_time;
uniform vec4 u_tint;
uniform float u_amount;
in vec2 v_objectUV;
out vec4 fragColor;
`;

export const SHADERS: { name: string; glsl: string }[] = [
  {
    name: 'Rings',
    glsl: `${HEADER}
void main() {
  float d = length(v_objectUV);
  float wave = .5 + .5 * sin(d * u_amount * 6.2832 - u_time * 3.);
  float fade = smoothstep(.5, .05, d);
  fragColor = vec4(mix(vec3(.04), u_tint.rgb, wave * fade), 1.);
}`,
  },
  {
    name: 'Plasma',
    glsl: `${HEADER}
void main() {
  vec2 p = v_objectUV * u_amount;
  float v = sin(p.x + u_time) + sin(p.y * 1.3 - u_time) + sin(length(p) * 1.7 + u_time * .7);
  vec3 c = .5 + .5 * cos(v + vec3(0., 2.1, 4.2));
  fragColor = vec4(c * u_tint.rgb + .15, 1.);
}`,
  },
  {
    name: 'Stripes',
    glsl: `${HEADER}
void main() {
  float a = atan(v_objectUV.y, v_objectUV.x);
  float s = step(.5, fract(a / 6.2832 * u_amount + u_time * .2));
  fragColor = vec4(mix(u_tint.rgb, vec3(1.), s), 1.);
}`,
  },
];
