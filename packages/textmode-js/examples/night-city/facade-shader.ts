// Night city facade: a material shader writing windows, walls and roofs per cell
// textmode's instanced box gives no usable UVs and v_normal is always +z, so the facade is built from
// v_worldPosition, with the face normal taken from its screen-space derivatives (see traps in the report).

/** Glyphs the shader picks by index; main.ts looks each one up in the font and passes u_glyphs. */
export const FACADE_GLYPHS = [' ', '.', '#', '=', '-', ':'] as const;

const G_SPACE = 0;
const G_DOT = 1;
const G_HASH = 2;
const G_EQ = 3;
const G_DASH = 4;
const G_COLON = 5;

export const FACADE = `#version 300 es
precision highp float;
in vec3 v_worldPosition;
uniform vec3 u_glyphs[6];
uniform vec3 u_eye;
uniform vec3 u_fog;
uniform float u_fogK;
uniform float u_hour;
uniform float u_time;
uniform float u_id;
uniform float u_kind;
uniform vec2 u_center;
uniform vec2 u_half;
uniform vec3 u_ambient;
uniform vec3 u_fall;
uniform int u_lightN;
uniform vec3 u_lightPos[5];
uniform vec3 u_lightCol[5];
layout(location = 0) out vec4 o_character;
layout(location = 1) out vec4 o_primaryColor;
layout(location = 2) out vec4 o_secondaryColor;

float hash(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

// The same falloff textmode applies to its own shapes: ambient plus each point light over the falloff polynomial.
vec3 lightAt(vec3 wp, vec3 n) {
  vec3 sum = u_ambient;
  for (int i = 0; i < 5; i++) {
    if (i >= u_lightN) break;
    vec3 d = u_lightPos[i] - wp;
    float dist = max(length(d), 0.001);
    float k = u_fall.x + dist * u_fall.y + dist * dist * u_fall.z;
    sum += u_lightCol[i] * max(dot(n, d / dist), 0.0) / k;
  }
  return sum;
}

vec3 windowColour(float pick) {
  if (pick < 0.62) return vec3(1.0, 0.78, 0.36);
  if (pick < 0.84) return vec3(0.34, 0.92, 1.0);
  return vec3(1.0, 0.36, 0.72);
}

void main() {
  vec3 wp = v_worldPosition;
  vec3 n = cross(dFdy(wp), dFdx(wp));
  n = length(n) > 1e-6 ? normalize(n) : vec3(0.0, -1.0, 0.0);
  if (dot(n, wp - u_eye) > 0.0) n = -n;
  float dx = wp.x - u_center.x;
  float dz = wp.z - u_center.y;
  bool roof = n.y < -0.72;
  if (u_kind > 1.5 && u_kind < 2.5 && !roof) n = normalize(vec3(dx, 0.0, dz));

  vec3 tint = mix(vec3(0.30, 0.36, 0.55), vec3(0.50, 0.34, 0.56), hash(vec3(u_id, 3.0, 1.0)));
  vec3 lit = lightAt(wp, n) * (0.78 + 0.3 * clamp(dot(n, normalize(vec3(-0.6, -0.25, -0.75))), -0.4, 1.0));
  float fog = 1.0 - exp(-length(wp - u_eye) * u_fogK);

  vec3 glyph = u_glyphs[${G_SPACE}];
  vec3 ink = vec3(0.0);
  vec3 cell = vec3(0.0);

  if (u_kind > 2.5) {
    // Street furniture: asphalt (3), pavement (4), lane line (5).
    if (u_kind < 3.5) {
      glyph = u_glyphs[${G_COLON}];
      ink = vec3(0.55, 0.6, 0.9) * (lit + 0.3);
      cell = vec3(0.22, 0.24, 0.38) * (lit + 0.3);
    } else if (u_kind < 4.5) {
      glyph = u_glyphs[${G_DOT}];
      ink = vec3(0.85, 0.9, 1.0) * (lit + 0.2);
      cell = vec3(0.4, 0.43, 0.64) * (lit + 0.2);
    } else {
      glyph = u_glyphs[${G_DASH}];
      ink = vec3(1.0, 0.8, 0.42) * (lit + 0.3);
      cell = vec3(0.22, 0.24, 0.38) * (lit + 0.3);
    }
  } else if (roof) {
    glyph = u_glyphs[${G_COLON}];
    ink = tint * 0.9 * lit;
    cell = tint * 0.34 * lit;
  } else {
    // Which way the face looks, and how far along it this cell is.
    bool alongZ = u_kind < 1.5 && abs(n.x) > abs(n.z);
    float side = u_kind > 1.5 ? 4.0 : (alongZ ? (n.x > 0.0 ? 0.0 : 1.0) : (n.z > 0.0 ? 2.0 : 3.0));
    float along = u_kind > 1.5 ? atan(dz, dx) * u_half.x : (alongZ ? dz : dx);
    float edge = u_kind > 1.5 ? 0.0 : (alongZ ? u_half.y : u_half.x);
    vec2 w = vec2((along + edge) / 1.7, -wp.y / 2.4);
    vec2 id = floor(w);
    vec2 f = fract(w);
    bool pane = f.x > 0.12 && f.x < 0.86 && f.y > 0.2 && f.y < 0.78;
    float floorRow = hash(vec3(u_id, id.y, 7.0));
    float thr = mix(0.8, 0.03, pow(u_hour, 0.85)) * (0.45 + 1.0 * floorRow);
    float r = hash(vec3(u_id + side * 13.0, id.x, id.y));
    bool on = r < thr;
    if (pane && -wp.y > 1.5) {
      if (on) {
        float pick = hash(vec3(id.x, u_id, id.y + 21.0));
        vec3 c = windowColour(pick);
        // A few panes are a television: its glow shifts through blues.
        if (hash(vec3(id.y, id.x, u_id)) > 0.93) c = mix(vec3(0.25, 0.45, 1.0), vec3(0.7, 0.85, 1.0), 0.5 + 0.5 * sin(u_time * 3.0 + r * 40.0));
        glyph = u_glyphs[hash(vec3(id, u_id)) < 0.5 ? ${G_HASH} : ${G_EQ}];
        ink = c;
        cell = c * 0.22 + tint * 0.16 * lit;
      } else {
        glyph = u_glyphs[${G_DOT}];
        ink = tint * 0.7 * lit;
        cell = tint * 0.22 * lit;
      }
    } else if (f.y > 0.9 && mod(id.y, 4.0) == 0.0) {
      glyph = u_glyphs[${G_DASH}];
      ink = tint * 0.9 * lit;
      cell = tint * 0.18 * lit;
    } else {
      cell = tint * 0.42 * lit;
    }
  }
  ink = mix(clamp(ink, 0.0, 1.0), u_fog, fog * 0.55);
  cell = mix(clamp(cell, 0.0, 1.0), u_fog, fog);
  o_character = vec4(glyph.xy, 0.0, 0.0);
  o_primaryColor = vec4(ink, 1.0);
  o_secondaryColor = vec4(cell, 1.0);
}`;
