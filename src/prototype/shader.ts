export const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }
`;

export const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform float time;
uniform int kind;
uniform vec3 tone;
uniform vec3 tint;

const vec3 BLUE = vec3(0.435, 0.525, 1.0);

float hash(float n) { return fract(sin(n * 91.345) * 4758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
}
float clouds(vec2 p) { return 0.75 * noise(p) + 0.25 * noise(p * 1.8 + 7.3); }

vec3 pick(float i) {
  float n = mod(i, 4.0);
  if (n < 0.5) return tone;
  if (n < 1.5) return BLUE;
  if (n < 2.5) return tint;
  return mix(tone, tint, 0.5);
}

/* what is behind the blobs: a dim fade from the second colour to the first */
vec4 backdrop(vec2 p, vec2 edge, float amount) {
  float up = smoothstep(-edge.y, edge.y, p.y + 0.2 * sin(p.x * 2.0 + time * 0.1));
  return vec4(mix(mix(tone, tint, 0.35), BLUE, up), amount);
}

/* medium blobs with a clear edge that rise and sink, stretch and pinch off */
vec4 lava(vec2 p, vec2 edge) {
  p.x += 0.035 * sin(p.y * 5.0 + time * 0.25);
  float field = 0.0;
  float weights = 0.0;
  vec3 color = vec3(0);
  for (int n = 0; n < 9; n++) {
    float i = float(n);
    float radius = 0.17 + 0.13 * hash(i + 2.0);
    float turn = time * (0.055 + 0.05 * hash(i + 11.0)) + 6.28 * hash(i + 5.0);
    vec2 at = vec2(edge.x * 0.85 * sin(i * 2.4 + time * 0.03), edge.y * 1.05 * sin(turn));
    vec2 d = p - at;
    d.y *= 1.0 - 0.3 * abs(cos(turn));
    float share = radius * radius / (dot(d, d) + 0.004);
    share *= share;
    field += share;
    float weight = share;
    weights += weight;
    color += weight * pick(i);
  }
  color /= weights;
  float body = smoothstep(0.75, 1.35, field);
  float glow = smoothstep(0.1, 1.0, field) * 0.15;
  float depth = 1.0 - exp(-0.35 * field);
  vec4 back = backdrop(p, edge, 0.3);
  return vec4(mix(back.rgb, color, max(body, glow)), mix(back.a + glow, 0.72 + 0.23 * depth, body));
}

/* many small drops that keep meeting and parting */
vec4 droplets(vec2 p, vec2 edge) {
  p += 0.03 * vec2(sin(p.y * 6.0 + time * 0.2), sin(p.x * 6.0 - time * 0.17));
  float field = 0.0;
  float weights = 0.0;
  vec3 color = vec3(0);
  for (int n = 0; n < 24; n++) {
    float i = float(n);
    float radius = 0.06 + 0.1 * hash(i + 3.0) * hash(i + 8.0) + 0.03 * hash(i);
    vec2 pace = 0.05 + 0.06 * vec2(hash(i + 21.0), hash(i + 34.0));
    vec2 at = edge * 1.05 * sin(time * pace + 6.28 * vec2(hash(i + 55.0), hash(i + 89.0)));
    vec2 d = p - at;
    float share = radius * radius / (dot(d, d) + 0.0008);
    share = pow(share, 1.4);
    field += share;
    float weight = share;
    weights += weight;
    color += weight * pick(i);
  }
  color /= weights;
  float body = smoothstep(0.8, 1.35, field);
  vec4 back = backdrop(p, edge, 0.34);
  return vec4(mix(back.rgb, color, body), mix(back.a, 0.95, body));
}

/* long bands that wave across the screen, swell, touch and cross */
vec4 ribbons(vec2 p, vec2 edge) {
  vec2 q = mat2(0.88, 0.47, -0.47, 0.88) * p;
  float reach = edge.y * 0.95 + 0.15;
  float field = 0.0;
  float weights = 0.0;
  vec3 color = vec3(0);
  for (int n = 0; n < 6; n++) {
    float i = float(n);
    float middle = reach * ((i + 0.5) / 3.0 - 1.0) + 0.14 * sin(time * 0.09 + i * 2.1);
    float wave = 0.2 * sin(q.x * 2.3 + time * (0.13 + 0.02 * i) + i * 1.7) + 0.07 * sin(q.x * 4.7 - time * 0.16 + i * 3.1);
    float width = 0.13 + 0.07 * sin(q.x * 1.9 - time * 0.12 + i * 2.6);
    float d = (q.y - middle - wave) / width;
    float share = exp(-d * d);
    field += share;
    float weight = share * share + 0.0001;
    weights += weight;
    color += weight * pick(i);
  }
  color /= weights;
  vec4 back = backdrop(p, edge, 0.24);
  float body = smoothstep(0.1, 1.1, field);
  return vec4(mix(back.rgb, color, smoothstep(0.0, 0.35, field)), mix(back.a, 1.0, body));
}

/* ink in water: one liquid that fills the screen and folds into itself */
vec4 ink(vec2 p) {
  vec2 q = p * 1.3 + 3.0;
  float t = time * 0.055;
  vec2 a = vec2(clouds(q + vec2(0.0, t)), clouds(q + vec2(5.2, 1.3 - t)));
  vec2 b = vec2(clouds(q + 2.6 * a + vec2(1.7, 9.2 + t)), clouds(q + 2.6 * a + vec2(8.3 - t, 2.8)));
  float f = clouds(q + 2.4 * b);
  vec3 color = mix(BLUE, tone, smoothstep(0.3, 0.65, f));
  color = mix(color, tint, smoothstep(0.45, 0.75, b.x) * 0.8);
  float light = smoothstep(0.2, 0.75, 0.5 * f + 0.5 * a.y + 0.25 * (b.y - 0.5));
  return vec4(color, 0.28 + 0.72 * light);
}

/* a few huge blobs that fill the whole screen and push each other around */
vec4 giants(vec2 p, vec2 edge) {
  p += 0.09 * vec2(sin(p.y * 3.6 + time * 0.16), sin(p.x * 3.9 - time * 0.14));
  float weights = 0.0;
  float most = 0.0;
  vec3 color = vec3(0);
  for (int n = 0; n < 7; n++) {
    float i = float(n);
    vec2 pace = 0.06 + 0.05 * vec2(hash(i + 4.0), hash(i + 13.0));
    vec2 home = edge * vec2(mod(i, 2.0) * 1.2 - 0.6, (i + 0.5) / 3.5 - 1.0);
    vec2 at = home + vec2(0.3, 0.32) * sin(time * pace * 1.5 + 6.28 * vec2(hash(i + 40.0), hash(i + 71.0)));
    vec2 d = p - at;
    float weight = exp(-15.0 * dot(d, d)) + 1e-9;
    weights += weight;
    most = max(most, weight);
    color += weight * pick(i);
  }
  float inside = smoothstep(0.45, 1.0, most / weights);
  return vec4(color / weights, 0.62 + 0.33 * inside);
}

void main() {
  float shortSide = min(size.x, size.y);
  vec2 edge = 0.5 * size / shortSide;
  vec2 p = gl_FragCoord.xy / shortSide - edge;
  vec4 result;
  if (kind == 1) result = lava(p, edge);
  else if (kind == 2) result = droplets(p, edge);
  else if (kind == 3) result = ribbons(p, edge);
  else if (kind == 4) result = ink(p);
  else result = giants(p, edge);
  float alpha = clamp(result.a, 0.0, 1.0) + (hash2(gl_FragCoord.xy) - 0.5) / 128.0;
  gl_FragColor = vec4(result.rgb * alpha, alpha);
}
`;
