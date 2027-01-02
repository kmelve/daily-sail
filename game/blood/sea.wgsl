// How the Blood view looks. blood/ in the repository works out the waves, the spray and the wake, and view.js hands it the same
// boat, sails and shores as the other 3D view. Metres, x to the right, y up, z ahead when the course points up.

struct Frame {
  eye: vec4f,       // where the camera is, and the time
  right: vec4f,     // w: how wide the picture sees
  up: vec4f,        // w: how high
  ahead: vec4f,     // w: how far the middle is moved up or down
  size: vec4f,      // of the picture in points, and one point
  sun: vec4f,       // the way to it, and how much cloud there is
  light: vec4f,     // its color once it's here, and the exposure
  tiles: vec4f,     // the size of each patch of sea, and the wind in knots
  boat: vec4f,      // where, which way (radians), and 1 when you sit in it
  pose: vec4f,      // how the waves carry it: up, bow up, over to starboard. And how fast it goes
  shade: mat4x4f,   // from the sun, for the boat's shadow
  wake: vec4f,      // the middle of the wake map, half its size, and how much moonlight makes it night
  mood: vec4f,      // blood instead of water 0 to 1, how high the waves are, haze, and how much sun or moon lies on the water
  tint: vec4f,      // the night's color, and how strong the sky is
  grid: vec4f,      // the fan of water ahead: from which side, how wide, how many across and how many out
  swim: vec4f,      // where the clouds have drifted, how sharp to draw the picture, and lights on the water
  tide: vec4f,      // how many metres from the hull the blood has come, while the sea turns. Then the weather: gray cloud, how much light a metre of air takes, and rain
  storm: vec4f,     // snow, a flash far off and the way to it, and the sun's light once gray cloud has spread it
  swell: array<vec4f, 4>,   // long waves from far away: how fast each turns in x and z, how high it is, and where it has come to
}
struct Thing {
  at: vec4f,        // where and which way
  pose: vec4f,      // up, bow up, over, and 1 for the boat you sail
  kind: vec4f,      // 1: mirrored in the water. And 1 for a buoy you sail for
}
@group(0) @binding(0) var<uniform> F: Frame;
@group(0) @binding(1) var smooth_: sampler;       // repeats
@group(0) @binding(2) var edge_: sampler;         // stops at the edge
@group(0) @binding(3) var noise: texture_2d<f32>;
@group(0) @binding(4) var env: texture_2d<f32>;
@group(0) @binding(5) var moved: texture_2d_array<f32>;
@group(0) @binding(6) var slope: texture_2d_array<f32>;
@group(0) @binding(7) var wakes: texture_2d<f32>;
@group(0) @binding(8) var mirror: texture_2d<f32>;
@group(0) @binding(9) var shadow: texture_depth_2d_array;
@group(0) @binding(10) var shadow_: sampler_comparison;
@group(0) @binding(11) var<storage, read> rings: array<f32>;
@group(0) @binding(12) var<storage, read> drops: array<vec4f>;
@group(0) @binding(13) var<storage, read> lamps: array<vec4f>;
@group(1) @binding(0) var<uniform> T: Thing;

const PI = 3.14159265;
fn sq(x: f32) -> f32 { return x * x; }
/// 1 below `low`, 0 above `high`, and smooth between them.
fn fall(low: f32, high: f32, x: f32) -> f32 { return 1.0 - smoothstep(low, high, x); }
fn turn(a: f32, v: vec2f) -> vec2f { let c = cos(a); let s = sin(a); return vec2f(c * v.x + s * v.y, c * v.y - s * v.x); }
fn project(p: vec3f) -> vec4f {
  let v = p - F.eye.xyz;
  let w = dot(v, F.ahead.xyz);
  return vec4f(dot(v, F.right.xyz) * F.right.w, dot(v, F.up.xyz) * F.up.w + F.ahead.w * w, w - 0.2, w);
}
fn rayAt(clip: vec2f) -> vec3f {
  return normalize(F.ahead.xyz + F.right.xyz * (clip.x / F.right.w) + F.up.xyz * ((clip.y - F.ahead.w) / F.up.w));
}

struct Full { @builtin(position) pos: vec4f, @location(0) uv: vec2f }
@vertex fn screen(@builtin(vertex_index) i: u32) -> Full {
  let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Full(vec4f(uv * 2.0 - 1.0, 0.0, 1.0), vec2f(uv.x, 1.0 - uv.y));
}
@vertex fn beyond(@builtin(vertex_index) i: u32) -> Full {
  let uv = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Full(vec4f(uv * 2.0 - 1.0, 1.0, 1.0), uv * 2.0 - 1.0);
}

/// What the air takes on the way, for fog and rain. Nothing on a clear day, where the haze below is all there is.
fn lost(dist: f32, far: f32, murk: f32) -> f32 { return 1.0 - exp(-dist * (1.0 / far + murk)); }
/// How much of the sky gets through the fog that lies on the water, by how high you look.
fn through_fog(up: f32) -> f32 { return exp(-F.tide.z * 260.0 / max(up, 0.02)); }
/// Three numbers that look like chance, 0 to 1, always the same for the same place.
fn dice(a: vec3i) -> vec3f {
  var v = vec3u(a) * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> vec3u(16u);
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return vec3f(v & vec3u(0xffffu)) / 65535.0;
}

// ---------------------------------------------------------------- the sky

const AIR = vec3f(5.8, 13.5, 33.1) * 1e-6;
const OZONE = vec3f(0.65, 1.88, 0.085) * 1e-6;
const EARTH = 6360e3;
const TOP = 6440e3;
fn reach(o: vec3f, d: vec3f, r: f32) -> f32 {
  let b = dot(o, d); let h = b * b - dot(o, o) + r * r;
  return -b + sqrt(max(h, 0.0));
}
fn depths(o: vec3f, d: vec3f) -> vec3f {
  let far = reach(o, d, TOP); let n = 10; var sum = vec3f(0.0);
  for (var i = 0; i < n; i++) {
    // Short steps low down, where most of the air is.
    let a = sq(f32(i) / f32(n)); let b = sq(f32(i + 1) / f32(n));
    let h = max(0.0, length(o + d * far * 0.5 * (a + b)) - EARTH);
    sum += vec3f(exp(-h / 8000.0), exp(-h / 1200.0), max(0.0, 1.0 - abs(h - 25000.0) / 15000.0)) * far * (b - a);
  }
  return sum;
}
fn through(o: vec3f, d: vec3f, mie: f32) -> vec3f {
  let low = dot(o, d) / length(o);
  let below = smoothstep(-0.10, -0.02, low);
  let k = depths(o, d);
  return exp(-(AIR * k.x + OZONE * k.z + mie * 1.1 * k.y)) * below;
}
/// The air itself, lit once by the sun and a little more by itself.
fn air(dir: vec3f, sun: vec3f, haze: f32) -> vec3f {
  let o = vec3f(0.0, EARTH + 20.0, 0.0);
  let d = normalize(vec3f(dir.x, max(dir.y, 0.0015), dir.z));
  let far = reach(o, d, TOP); let mie = 3.2e-6 * (1.0 + 9.0 * haze);
  let mu = dot(d, sun);
  let g = 0.76; let pr = 0.0597 * (1.0 + mu * mu);
  let pm = 0.1194 * (1.0 - g * g) * (1.0 + mu * mu) / ((2.0 + g * g) * pow(1.0 + g * g - 2.0 * g * mu, 1.5));
  var sum = vec3f(0.0); var passed = vec3f(0.0); let n = 18;
  for (var i = 0; i < n; i++) {
    let a = sq(f32(i) / f32(n)); let b = sq(f32(i + 1) / f32(n)); let step = far * (b - a);
    let p = o + d * far * 0.5 * (a + b); let h = max(0.0, length(p) - EARTH);
    let dens = vec3f(exp(-h / 8000.0), exp(-h / 1200.0), max(0.0, 1.0 - abs(h - 25000.0) / 15000.0));
    let here = passed + dens * step * 0.5; passed += dens * step;
    let t = exp(-(AIR * here.x + OZONE * here.z + mie * 1.1 * here.y));
    let lit = through(p, sun, mie);
    let again = 0.055 * through(o + vec3f(0.0, 9000.0, 0.0), normalize(sun + vec3f(0.0, 0.05, 0.0)), mie);
    sum += t * step * (dens.x * AIR * (pr * lit + again) + dens.y * mie * (pm * lit + again));
  }
  // As the sun goes down the red draws in round the place where it went, and the rest of the sky turns blue.
  let gone = fall(-0.09, 0.05, sun.y); let toward = 0.5 + 0.5 * dot(normalize(dir.xz + 1e-5), normalize(sun.xz + 1e-5));
  sum *= mix(1.0, (0.10 + 0.90 * exp(-6.0 * d.y)) * (0.16 + 0.84 * toward * toward), gone);
  let blue = vec3f(0.24, 0.40, 0.86) * (0.55 + 0.45 * exp(-3.0 * d.y)) * 0.20 * exp(clamp(sun.y, -0.3, 0.0) * 15.0) * smoothstep(-0.01, 0.12, 0.11 - sun.y);
  return sum * 21.0 + blue;
}

/// foot: how many metres of cloud one look covers, so nothing finer than that is asked for.
fn cloudAt(p: vec2f, foot: f32) -> f32 {
  let q = p + F.swim.xy; let fine = log2(max(foot, 1.0) * 256.0);
  let a = textureSampleLevel(noise, smooth_, q / 9100.0, max(0.0, fine - 13.15));
  let b = textureSampleLevel(noise, smooth_, turn(0.7, q) / 2650.0, max(0.0, fine - 11.37));
  let c = textureSampleLevel(noise, smooth_, turn(1.9, q) / 780.0, max(0.0, fine - 9.61));
  return a.r * 0.62 + b.r * 0.30 + (c.g - 0.5) * 0.17;
}
/// Fair weather clouds: a layer with a flat base, a few looks through it, and one look toward the sun from each.
fn clouds(sky: vec3f, d: vec3f, looks: i32) -> vec3f {
  let cover = F.sun.w;
  if (d.y < 0.012 || cover <= 0.0) { return sky; }
  let base = 950.0; let thick = 420.0; let sun = F.sun.xyz;
  let first = base / d.y; let through_ = min(thick / d.y, 900.0);
  let foot = max(first * 2.0 / (F.size.y * F.up.w) * max(1.0, 0.4 / d.y), 0.62 * length(d.xz) * through_ / f32(looks));
  var open = 1.0; var glow = vec3f(0.0);
  let mu = dot(d, sun);
  let silver = 0.55 + 1.9 * pow(max(mu, 0.0), 14.0) + 0.35 * mu * mu;
  let least = mix(0.74, 0.40, cover);
  let toward = sun.xz / max(sun.y, 0.25) * 90.0;
  let sunny = F.light.rgb * F.tint.rgb * F.tint.w;
  let ambient = textureSampleLevel(airs, edge_, vec2f(0.5, 0.2), 0.0).rgb * 1.2;
  for (var i = 0; i < looks; i++) {
    let k = (f32(i) + 0.5) / f32(looks);
    let p = F.eye.xz + d.xz * (first + through_ * k);
    let shape = least + 0.30 * k * k;             // narrower toward the top
    let n = cloudAt(p, foot);
    let dens = smoothstep(shape, shape + 0.21, n);
    if (dens > 0.001) {
      let deep = smoothstep(least, least + 0.34, cloudAt(p + toward, 60.0)) * (1.0 - 0.6 * k);
      let lit = exp(-2.4 * deep) + 0.18;
      let color = sunny * lit * silver * 0.34 + ambient * (0.75 + 0.5 * k);
      let a = 1.0 - exp(-dens * 5.0 / f32(looks) * (thick / 300.0));
      glow += open * a * color; open *= 1.0 - a;
    }
  }
  // Far off they fade into the haze.
  let fade = exp(-first / 17000.0) * through_fog(d.y);
  return mix(sky, sky * open + glow, fade);
}

// The whole sky once, small, for everything that mirrors it. x goes round, y from straight up to the horizon.
fn envDir(uv: vec2f) -> vec3f {
  let a = (uv.x - 0.5) * 2.0 * PI; let e = sq(1.0 - uv.y) * PI * 0.5;
  return vec3f(sin(a) * cos(e), sin(e), cos(a) * cos(e));
}
fn envUV(d: vec3f) -> vec2f {
  let e = asin(clamp(d.y, 0.0, 1.0)) / (PI * 0.5);
  return vec2f(atan2(d.x, d.z) / (2.0 * PI) + 0.5, 1.0 - sqrt(e));
}
@fragment fn airMap(v: Full) -> @location(0) vec4f {
  let d = envDir(v.uv);
  var raw = air(d, F.sun.xyz, F.mood.z) * F.tint.rgb * F.tint.w;
  if (F.mood.x > 0.0) {
    // The night of its own: black above, deep red haze on the horizon, and more of it round the moon.
    let moon = max(dot(d, F.sun.xyz), 0.0); let low = exp(-6.0 * d.y);
    let ember = vec3f(0.026, 0.0034, 0.0036) + vec3f(0.95, 0.062, 0.026) * low * (0.55 + 0.45 * exp(-22.0 * d.y)) * (0.42 + 0.9 * pow(moon, 5.0)) + vec3f(0.9, 0.11, 0.03) * pow(moon, 40.0);
    raw = mix(raw, ember, F.mood.x);
  }
  // Gray cloud has one light all over, a little more of it straight up. Fog hides even that, and is as bright as what's over it.
  let gray = (0.55 * dot(raw, vec3f(0.21, 0.72, 0.07)) + F.storm.w * F.tint.w) * vec3f(0.93, 0.98, 1.06) * mix(vec3f(1.0), F.tint.rgb, F.wake.w);
  raw = mix(raw, gray * (0.72 + 0.42 * d.y), F.tide.y);
  raw = mix(gray * 0.86, raw, through_fog(d.y));
  return vec4f(raw, 1.0);
}
@group(0) @binding(14) var airs: texture_2d<f32>;
@fragment fn envMap(v: Full) -> @location(0) vec4f {
  let d = envDir(v.uv);
  let c = clouds(textureSampleLevel(airs, edge_, v.uv, 0.0).rgb, d, 3);
  return vec4f(min(c, vec3f(60.0)), 1.0);
}
@group(0) @binding(15) var from_: texture_2d<f32>;
@fragment fn smaller(v: Full) -> @location(0) vec4f {
  let s = 0.5 / vec2f(textureDimensions(from_));
  return 0.25 * (textureSampleLevel(from_, edge_, v.uv + s, 0.0) + textureSampleLevel(from_, edge_, v.uv - s, 0.0)
    + textureSampleLevel(from_, edge_, v.uv + vec2f(s.x, -s.y), 0.0) + textureSampleLevel(from_, edge_, v.uv + vec2f(-s.x, s.y), 0.0));
}
// Round the back the picture meets itself, so it's read with the repeating sampler sideways.
fn skyIn(d: vec3f, lod: f32) -> vec3f {
  let uv = envUV(d);
  return textureSampleLevel(env, smooth_, vec2f(uv.x, clamp(uv.y, 0.004, 0.996)), lod).rgb;
}
@fragment fn sky(v: Full) -> @location(0) vec4f {
  let d = rayAt(v.uv);
  let uv = envUV(vec3f(d.x, max(d.y, 0.0), d.z));
  var c = textureSampleLevel(airs, smooth_, vec2f(uv.x, clamp(uv.y, 0.002, 0.998)), 0.0).rgb;
  let mu = dot(d, F.sun.xyz);
  let day = 1.0 - F.wake.w;
  let disc = smoothstep(0.999955, 0.999975, mu) * 900.0 + 5.0 * exp(-(1.0 - mu) * 1900.0) + 0.55 * exp(-(1.0 - mu) * 120.0);
  c += F.light.rgb * disc * 0.09 * day;
  c = clouds(c, d, 8);
  if (F.storm.y > 0.0) {
    // Lightning far off: one place on the horizon glows behind the cloud, and never the whole sky.
    let way = atan2(d.x, d.z) - F.storm.z; let side = atan2(sin(way), cos(way)) / 0.20;
    c += vec3f(0.78, 0.84, 1.0) * F.storm.y * exp(-side * side) * exp(-max(d.y, 0.0) / 0.085) * 0.34 / F.light.w * mix(0.4, 1.0, through_fog(0.1));
  }
  return vec4f(min(c, vec3f(48.0)), 1.0);
}

// ---------------------------------------------------------------- the water

/// The rings that drops make, as slopes of the water, and how much white a drop throws up as it lands: two grids with a drop in some of
/// the squares, over and over. fine: metres of water in one point of the picture, so a ring is never thinner than that.
fn plops(p: vec2f, wet: f32, fine: f32) -> vec3f {
  var out = vec3f(0.0); let line = max(0.014, 0.9 * fine);
  for (var i = 0; i < 2; i++) {
    let cell = select(0.34, 0.47, i == 1); let q = turn(f32(i) * 0.7, p) / cell; let id = floor(q);
    let when = F.eye.w * 1.25 + dice(vec3i(vec2i(id), i)).x; let t = fract(when);
    let h = dice(vec3i(vec2i(id) + 4096, i32(floor(when)) + 64 * i)); if (h.z > wet) { continue; }
    let to = (q - id - 0.34 - 0.32 * h.xy) * cell; let r = length(to); let e = (r - 0.115 * t) / line; let crest = exp(-e * e) * (1.0 - t) * 0.014 / line;
    out += vec3f(turn(-f32(i) * 0.7, to / max(r, 0.001)) * e * crest * 0.9, crest * 0.12 + exp(-sq(r / max(0.022, 1.1 * fine))) * fall(0.0, 0.16, t) * min(1.0, 0.03 / fine));
  }
  return out;
}
/// The swell at a place: how high it carries the water, and its slope both ways. What floats on it is worked out the same way (sea.blood).
fn swellAt(p: vec2f) -> vec3f {
  var o = vec3f(0.0);
  for (var i = 0; i < 4; i++) { let w = F.swell[i]; let a = dot(w.xy, p) + w.w; o += w.z * vec3f(cos(a), -sin(a) * w.xy); }
  return o;
}
struct Look { height: vec3f, foam: f32, slope: vec2f, squeeze: f32, rough: f32 }

/// How far a copy of the sea that's turned and moved takes over, so that no patch is seen twice. Not near the boat: what
/// carries her has to be what you see.
fn other(p: vec2f) -> f32 {
  let n = textureSampleLevel(noise, smooth_, p / 610.0, 2.0).r;
  return smoothstep(0.43, 0.57, n) * smoothstep(26.0, 70.0, distance(p, F.boat.xy));
}
fn away(p: vec2f) -> vec2f { return turn(0.61, p) * 0.87 + vec2f(37.0, 11.0); }

/// Whether a point of the water, in metres from the middle of the boat, lies inside her hull. The same stations as the hull itself
/// (capeDory in dory.js): how far along, half the width, and where her side begins and ends. The stern hangs over the water, so the
/// cut has to go by her width right there, as she rides and heels: anything wider is a hole with the sky in it. It stays a little
/// inside her side, where the hull covers the edge.
const STATIONS = array<vec4f, 12>(
  vec4f(-4.115, 0.764, 0.935, 0.32), vec4f(-3.76, 0.89, 0.892, 0.055), vec4f(-3.32, 1.005, 0.852, -0.25), vec4f(-2.61, 1.139, 0.822, -0.59),
  vec4f(-1.76, 1.243, 0.802, -0.79), vec4f(-0.7, 1.295, 0.802, -0.905), vec4f(0.5, 1.253, 0.837, -0.93), vec4f(1.45, 1.089, 0.89, -0.746),
  vec4f(2.28, 0.84, 0.976, -0.47), vec4f(2.92, 0.606, 1.066, -0.21), vec4f(3.55, 0.31, 1.17, 0.23), vec4f(4.115, 0.014, 1.286, 1.2));
fn inHull(l: vec2f, up: f32) -> bool {
  let b = turn(-F.pose.y, vec2f(up - F.pose.x, l.y)); let p = vec3f(turn(-F.pose.z, vec2f(l.x, b.x)), b.y);
  var at = STATIONS; var i = 0u; while (i < 10u && p.z > at[i + 1u].x) { i++; }
  let s = mix(at[i], at[i + 1u], clamp((p.z - at[i].x) / (at[i + 1u].x - at[i].x), 0.0, 1.0));
  let v = max(0.0, (s.z - p.y) / (s.z - s.w));
  return v < 0.97 && p.z > -4.1 && p.z < 4.1 && abs(p.x) < s.y * sqrt(1.0 - v * v) * (1.0 - 0.055 * v) - 0.05;
}
fn aboard(p: vec2f) -> vec2f { return turn(-F.boat.z, p - F.boat.xy); }   // x to starboard, y toward the bow
fn wakeUV(p: vec2f) -> vec2f { return (p - F.wake.xy) / (2.0 * F.wake.z) + 0.5; }
/// How high the wake lifts the water. Where she crosses her own wake the waves add up, and never to more than this.
const HIGHEST = 0.4;
fn lifted(uv: vec2f) -> f32 { let h = textureSampleLevel(wakes, edge_, uv, 0.0).g; return h / sqrt(sqrt(1.0 + sq(sq(h / HIGHEST)))); }

struct Sea { @builtin(position) pos: vec4f, @location(0) p: vec3f, @location(1) rest: vec2f }
@vertex fn water(@builtin(vertex_index) index: u32, @builtin(instance_index) row: u32) -> Sea {
  // A fan of strips from the camera out to the horizon, finer where you look closer.
  // Everything here goes by the ring a point is on, never by its strip, or the sky would show through the seams.
  let i = f32(index >> 1u); let ring = row + (index & 1u); let r = rings[ring];
  let step = rings[min(ring + 1u, u32(F.grid.w))] - rings[min(ring, u32(F.grid.w) - 1u)];
  let a = F.grid.x + F.grid.y * i / F.grid.z;
  let rest = F.eye.xz + vec2f(sin(a), cos(a)) * r;
  let cell = max(step * 0.6, r * F.grid.y / F.grid.z);
  let k = other(rest); let norm = 1.0 / sqrt(k * k + (1.0 - k) * (1.0 - k));
  var m = vec3f(0.0);
  for (var b = 0; b < 3; b++) {
    let tile = F.tiles[b]; let lod = log2(cell * 128.0 / tile) + 0.3;
    if (lod > 6.5) { continue; }
    var d = textureSampleLevel(moved, smooth_, rest / tile + 0.5 / 128.0, b, max(lod, 0.0)).xyz;
    if (k > 0.0 && b < 2) {
      var e = textureSampleLevel(moved, smooth_, away(rest) / tile, b, max(lod, 0.0)).xyz;
      let f = turn(-0.61, e.xz); e = vec3f(f.x, e.y, f.y);
      d = (d * (1.0 - k) + e * k) * norm;
    }
    m += d;
  }
  let far = 1.0 - smoothstep(1500.0, 6000.0, r);
  var p = vec3f(rest.x + m.x, (m.y + swellAt(rest).x) * far, rest.y + m.z);
  let uv = wakeUV(p.xz);
  if (all(uv > vec2f(0.0)) && all(uv < vec2f(1.0))) { p.y += lifted(uv); }
  // The earth is round.
  p.y -= r * r / 12742000.0;
  return Sea(project(p), p, rest);
}

fn fresnel(c: f32, rough: f32) -> f32 {
  let s = sqrt(rough);
  return 0.02 + 0.98 * pow(1.0 - c, 5.0 * exp(-2.69 * s)) / (1.0 + 22.7 * pow(s, 1.5));
}
fn shaded(p: vec3f, soft: f32) -> f32 {
  let s = F.shade * vec4f(p, 1.0);
  let uv = s.xy * vec2f(0.5, -0.5) + 0.5;
  let z = clamp(s.z - 0.0016, 0.0, 1.0);
  let o = soft / 1536.0;
  var sum = 0.0;
  for (var i = -1; i <= 1; i++) { for (var j = -1; j <= 1; j++) { sum += textureSampleCompareLevel(shadow, shadow_, uv + vec2f(f32(i), f32(j)) * o, 0, z); } }
  let inside = all(uv > vec2f(0.01)) && all(uv < vec2f(0.99)) && s.z > 0.0 && s.z < 1.0;
  return select(1.0, sum / 9.0, inside);
}

/// The blood that runs out from the hull, over the water as it was. The crests carry it ahead, and its edge glows. x: how much, y: the edge.
fn stain(p: vec3f, l: vec2f) -> vec2f {
  let R = F.tide.x; if (R <= 0.0) { return vec2f(0.0); }
  let a = atan2(l.x, l.y); let rag = textureSampleLevel(noise, smooth_, p.xz / (26.0 + R * 0.9), 0.0).r + 0.5 * textureSampleLevel(noise, smooth_, p.zx / (7.0 + R * 0.25), 0.0).g - 0.75;
  let d = length(max(abs(l) - vec2f(0.8, 3.6), vec2f(0.0))) * (1.0 + 0.13 * sin(3.0 * a + 1.7) + 0.09 * sin(5.0 * a - 2.1) + 0.05 * sin(11.0 * a + 0.6)) + rag * min(R, 60.0) * 0.55 - p.y * 1.6;
  return vec2f(1.0 - smoothstep(R * 0.90 - 0.4, R, d), exp(-sq((d - R * 0.97) / (0.12 + 0.035 * R)))) * (1.0 - F.mood.x);
}

@fragment fn sea(v: Sea) -> @location(0) vec4f {
  let l = aboard(v.p.xz);
  let toEye = F.eye.xyz - v.p; let dist = length(toEye); let view = toEye / dist;
  // The copies are asked for before anything is thrown away, because the graphics chip compares neighbours for them.
  let q = v.rest; let k = other(q); let norm = 1.0 / sqrt(k * k + (1.0 - k) * (1.0 - k));
  var s = vec2f(0.0); var squeeze = 0.0; var rough = 0.0; var foam = 0.0;
  let dx = dpdx(q); let dy = dpdy(q);
  let ax = dpdx(away(q)); let ay = dpdy(away(q));
  for (var b = 0; b < 3; b++) {
    let tile = F.tiles[b];
    var a = textureSampleGrad(slope, smooth_, q / tile + 0.5 / 128.0, b, dx / tile, dy / tile);
    var f = 0.0;
    if (b < 2) { f = textureSampleGrad(moved, smooth_, q / tile + 0.5 / 128.0, b, dx / tile, dy / tile).w; }
    if (k > 0.0 && b < 2) {
      let e = textureSampleGrad(slope, smooth_, away(q) / tile, b, ax / tile, ay / tile);
      let g = textureSampleGrad(moved, smooth_, away(q) / tile, b, ax / tile, ay / tile).w;
      let w = turn(-0.61, e.xy);
      let var_ = mix(a.w - dot(a.xy, a.xy), e.w - dot(e.xy, e.xy), k);
      a = vec4f((a.xy * (1.0 - k) + w * k) * norm, mix(a.z, e.z, k), 0.0);
      a.w = var_ + dot(a.xy, a.xy);
      f = mix(f, g, k);
    }
    s += a.xy; squeeze += a.z; rough += max(0.0, a.w - dot(a.xy, a.xy)); foam = max(foam, f);
  }
  let uv = wakeUV(v.p.xz); let px = 1.0 / 512.0; let cell = 2.0 * F.wake.z * px;
  let w0 = textureSampleLevel(wakes, edge_, uv, 0.0);
  let wx = lifted(uv + vec2f(px, 0.0)) - lifted(uv - vec2f(px, 0.0));
  let wz = lifted(uv + vec2f(0.0, px)) - lifted(uv - vec2f(0.0, px));
  let grain = textureSample(noise, smooth_, v.p.xz * 0.37 + vec2f(0.0, F.eye.w * 0.012));
  let bubble = textureSample(noise, smooth_, v.p.xz * 1.9 - vec2f(F.eye.w * 0.02, 0.0));
  // Inside the hull there is no water.
  let own = F.pose.w > -5.0;
  if (own && abs(l.y) < 4.4 && abs(l.x) < 1.8 && v.p.y < F.pose.x + 1.0 && inHull(l, v.p.y)) { discard; }
  let inMap = all(uv > vec2f(0.01)) && all(uv < vec2f(0.99));
  var lace = 0.0;
  let long = swellAt(q);
  if (inMap) { s += vec2f(wx, wz) / (2.0 * cell); lace = w0.r; }

  s /= max(0.45, 1.0 - 0.8 * clamp(squeeze, -0.8, 0.7)); s += long.yz;
  let wet = F.tide.w; var splash = 0.0;
  if (wet > 0.0) {
    // Drops: rings near by, and farther off only a duller surface.
    if (dist < 42.0) { let drop = plops(v.p.xz, wet, dist * 1.3 * F.size.w / F.up.w) * fall(10.0, 42.0, dist); s += drop.xy; splash = drop.z; }
    rough += 0.010 * wet * smoothstep(4.0, 30.0, dist);
  }
  // Far off you only see the sides of the waves that face you.
  let flat_ = clamp(view.y, 0.0, 1.0);
  let side = normalize(view.xz + vec2f(1e-5));
  let lean = sqrt(rough) * 0.75 * (1.0 - smoothstep(0.0, 0.35, flat_));
  let t = s - side * lean;
  let n = normalize(vec3f(-t.x, 1.0, -t.y));
  let c = max(dot(n, view), 0.015);
  let shine = fresnel(c, rough + 0.0006);

  // What it mirrors: the sky, and the boats in front of it.
  var r = reflect(-view, n); r.y = abs(r.y) + 0.004; r = normalize(r);
  let lod = clamp(log2(2.2 * sqrt(rough + 0.00004) / 0.0123), 0.0, 6.0);
  var seen = skyIn(r, lod);
  let clip = project(vec3f(v.p.x, long.x, v.p.z));
  let at = clip.xy / clip.w * vec2f(0.5, -0.5) + 0.5 + vec2f(dot(n.xz, F.right.xz), -abs(dot(n.xz, F.ahead.xz)) - 0.3 * length(n.xz)) * vec2f(0.24, 0.30) * F.up.w * min(1.0, 9.0 / dist);
  let image = textureSampleLevel(mirror, edge_, at, clamp(lod - 2.0, 0.0, 3.0));
  if (all(at > vec2f(0.0)) && all(at < vec2f(1.0))) { seen = seen * (1.0 - image.a) + image.rgb; }

  // What comes up from below: daylight that went in and turned around. More of it, and greener, through a thin crest.
  let shade = shaded(v.p, 2.2);
  let sun = F.sun.xyz; let sunny = F.light.rgb * F.tint.rgb * F.tint.w;
  let day = skyIn(vec3f(0.0, 1.0, 0.0), 6.0);
  let red = F.mood.x;
  let deep = mix(vec3f(0.0045, 0.034, 0.052), vec3f(0.30, 0.0060, 0.0080), red);
  let thin = mix(vec3f(0.010, 0.115, 0.095), vec3f(0.30, 0.006, 0.006), red);
  let lift = clamp((v.p.y - long.x) / max(0.25, F.mood.y) * 0.5 + 0.5, 0.0, 1.4);
  let into = pow(max(dot(view, -normalize(vec3f(sun.x, 0.15, sun.z))), 0.0), 3.0);
  let steep = clamp(length(s) * 1.6, 0.0, 1.0);
  var body = deep * (day * 1.25 + sunny * max(sun.y, 0.05) * 0.42 * mix(0.55, 1.0, shade));
  body += thin * (sunny * (0.10 * into * lift * steep + 0.030 * lift * lift * steep) * mix(0.4, 1.0, shade) + day * 0.05 * lift * steep);
  // Milky where the hull has beaten air into it.
  let milk = mix(vec3f(0.05, 0.19, 0.18), vec3f(0.38, 0.03, 0.03), red);
  body = mix(body, milk * (day + sunny * max(sun.y, 0.06) * 0.5 * shade), clamp(lace * 0.55, 0.0, 0.6));

  var color = body * (1.0 - shine) + seen * shine;
  // The sun on it: how many of the tiny slopes in this point are turned just right. Held back when the sun is high, or half the sea turns white.
  let h = normalize(sun + view); let z = -h.xz / h.y - t; let wide = rough + 0.0011 + 0.000012 * F.tiles.w;
  let many = exp(-dot(z, z) / (2.0 * wide)) / (2.0 * PI * wide);
  let glint = many * (0.02 + 0.98 * pow(1.0 - max(dot(h, view), 0.0), 5.0)) / (4.0 * sq(sq(h.y)) * max(flat_, 0.06));
  color += sunny * F.mood.w * 60.0 * glint / (60.0 + glint * (1.0 + 22.0 * F.light.w)) * shade * smoothstep(-0.02, 0.05, sun.y) * mix(mix(0.45, 0.13, smoothstep(0.15, 0.5, sun.y)), 0.8, red);
  for (var i = 0; i < i32(F.swim.w); i++) {
    let p0 = lamps[u32(i) * 2u]; let c0 = lamps[u32(i) * 2u + 1u].rgb;
    let way = p0.xyz - v.p; let d2 = dot(way, way); let hh = normalize(normalize(way) + view);
    let zz = -hh.xz / hh.y - t; let ww = rough + 0.004;
    color += c0 * exp(-dot(zz, zz) / (2.0 * ww)) / (2.0 * PI * ww) * mix(0.006, 0.013, red) / F.light.w / (d2 + 4.0) / max(flat_, 0.05);
  }

  // Foam: patches that break up into lace as they thin out.
  let near = 1.0 - smoothstep(30.0, 160.0, dist);
  let holes = mix(0.45, bubble.g * 0.62 + grain.b * 0.38, near);
  let cover = clamp(foam * 1.05, 0.0, 1.0);
  let caps = smoothstep(1.0 - cover, 1.35 - cover, holes + 0.25 * cover) * smoothstep(0.02, 0.2, foam);
  let trail = smoothstep(1.0 - lace, 1.45 - lace, mix(0.5, bubble.g * 0.55 + grain.b * 0.45, near) + 0.12);
  let white = clamp(max(caps, trail * smoothstep(0.03, 0.25, lace)), 0.0, 1.0);
  let paint = mix(vec3f(0.80, 0.84, 0.86), vec3f(0.72, 0.16, 0.15), red);
  let foamy = paint * (day * 0.9 + sunny * (0.22 + 0.62 * max(dot(n, sun), 0.0)) * 0.42 * mix(0.45, 1.0, shade));
  color = mix(color, foamy, white * 0.92);

  color += day * 0.55 * splash;

  // Haze toward the horizon.
  let hazy = lost(dist, mix(26000.0, 7000.0, F.mood.z), F.tide.z);
  color = mix(color, skyIn(normalize(vec3f(-view.x, 0.012, -view.z)), 1.5), hazy);
  let spilt = stain(v.p, l);
  if (F.tide.x > 0.0) {
    let light = dot(color, vec3f(0.2126, 0.7152, 0.0722));
    color = mix(color, light * vec3f(1.7, 0.03, 0.035) + light * light * F.light.w * vec3f(0.6, 0.12, 0.08), spilt.x);
    color = mix(color, vec3f(0.50, 0.022, 0.006) * (0.3 + 0.9 * clamp(lift, 0.0, 1.0)) / F.light.w, 0.85 * spilt.y);
  }
  return vec4f(min(color, vec3f(40.0)), 1.0);
}

// ---------------------------------------------------------------- boats, buoys and shores

struct Solid { @builtin(position) pos: vec4f, @location(0) p: vec3f, @location(1) n: vec3f, @location(2) paint: vec4f, @location(3) at: vec3f, @location(4) cover: f32 }
fn ride(p: vec3f) -> vec3f {
  let a = turn(T.pose.z, p.xy); let b = turn(T.pose.y, vec2f(a.y, p.z)); let c = turn(T.at.z, vec2f(a.x, b.y));
  return vec3f(c.x, b.x, c.y);
}
fn place(p: vec3f) -> vec3f { return ride(p) + vec3f(T.at.x, T.pose.x, T.at.y); }
@vertex fn solid(@location(0) p: vec3f, @location(1) n: vec3f, @location(2) paint: vec4f, @location(3) radius: f32) -> Solid {
  var o: Solid; var w = place(p); let m = ride(n);
  o.paint = paint; o.at = p; o.cover = 1.0;
  if (o.paint.w >= 16.0) { o.paint.w -= 16.0; }
  if (T.kind.x > 0.5) { w.y = 2.0 * swellAt(T.at.xy).x - w.y; }
  if (radius > 0.0) {
    // A wire thinner than a point is drawn a point wide, and thinner in color instead.
    let far = max(0.3, dot(w - F.eye.xyz, F.ahead.xyz)); let need = 0.55 * far * F.size.w * 2.0 / F.up.w;
    if (need > radius) { o.cover = max(0.12, radius / need); w -= select(m, vec3f(m.x, -m.y, m.z), T.kind.x > 0.5) * (need - radius); }
  }
  o.p = w; o.n = m; o.pos = project(w);
  return o;
}
@vertex fn caster(@location(0) p: vec3f, @location(1) n: vec3f, @location(2) paint: vec4f, @location(3) radius: f32) -> @builtin(position) vec4f {
  return F.shade * vec4f(place(p), 1.0);
}
fn thread(u: f32, w: f32, px: f32) -> f32 {
  return (1.0 - smoothstep(w, w + px, abs(fract(u + 0.5) - 0.5))) * (1.0 - smoothstep(0.16, 0.5, px));
}
fn paintIt(v: Solid, front: bool) -> vec4f {
  var p = v.p; if (T.kind.x > 0.5) { p.y = -p.y; }
  let eye = select(F.eye.xyz, vec3f(F.eye.x, -F.eye.y, F.eye.z), T.kind.x > 0.5);
  let toEye = eye - p; let dist = length(toEye); let view = toEye / dist;
  let st = vec2f(v.at.z + 0.32 * v.at.x, v.at.y + 0.69 * v.at.x);
  let pxs = fwidth(st); let px = max(pxs.x, pxs.y);
  let stain = textureSample(noise, smooth_, st * 0.21).r - 0.5; let fine = textureSample(noise, smooth_, st * vec2f(0.3, 4.1)).r - 0.5;
  let ground = textureSample(noise, smooth_, v.at.xz / 410.0); let ground2 = textureSample(noise, smooth_, v.at.xz / 61.0);
  var n = normalize(v.n); let kind = i32(v.paint.w + 0.5);
  // Land faces up, also a crest above your eye. Turned to face you like a sail, it would be lit from below: a dark band along every ridge.
  if (select(dot(n, view), n.y, kind == 14 && abs(n.y) > 0.001) < 0.0) { n = -n; }
  var tone = v.paint.rgb;
  var rough = 0.42; var metal = 0.0; var spec = 0.04; var thin = 0.0; var bump = 0.0;
  let sun = F.sun.xyz; let sunny = F.light.rgb * F.tint.rgb * F.tint.w; let red = F.mood.x;
  let wet = T.pose.w * (1.0 - smoothstep(-0.05, 0.22, p.y - F.pose.x + 0.08 * stain));
  if (kind == 0 || kind == 5) {
    rough = mix(0.30, 0.10, wet); tone *= 1.0 - 0.10 * wet + 0.05 * stain;
    if (kind == 0 && v.at.y < 0.24) { tone = mix(tone, vec3f(0.16, 0.214, 0.254), smoothstep(0.0, 0.05, 0.24 - v.at.y)); }
  } else if (kind == 1) { tone *= 1.0 + 0.30 * fine + 0.2 * stain; rough = 0.42; }
  else if (kind == 2 || kind == 9) {
    // Cloth lets the sun through, and has seams.
    thin = select(0.08, 0.62, kind == 2); rough = 0.78; spec = 0.02;
    let seam = thread(1.11 * v.at.y + 0.183 * v.at.z, 0.012, 1.3 * px);
    tone *= 0.965 + 0.05 * stain - 0.12 * seam;
    bump = 0.03 * sin(7.0 * v.at.y + 1.1 * v.at.z);
  } else if (kind == 3) { tone *= 1.0 + 0.08 * fine - 0.10 * thread(v.at.x * 8.0, 0.03, 8.0 * px); rough = 0.75; }
  else if (kind == 7) { rough = 0.24; metal = 0.95; }
  else if (kind == 10 || kind == 11) {
    rough = 0.10; spec = 0.08;
    if (kind == 11) { tone += vec3f(0.28) * (thread(v.at.x * 10.8, 0.03, 10.8 * px) + thread(v.at.z * 12.0, 0.04, 12.0 * px)); }
  } else { rough = select(0.75, 0.42, kind == 6); tone *= 1.0 + 0.1 * fine; }
  let base = pow(max(tone, vec3f(0.001)), vec3f(2.2));
  if (kind == 14) {
    // Shores and hills: trees and grass in patches, and haze with distance.
    let off = length(p.xz - F.eye.xz); let far = smoothstep(110.0, 260.0, off);
    let trees = smoothstep(0.42, 0.66, ground.r * 0.7 + ground2.r * 0.3) * far * smoothstep(3.0, 14.0, v.at.y);
    var g = mix(base * vec3f(0.60, 0.64, 0.62) * (1.0 + 0.5 * far * (ground2.r - 0.5)), base * vec3f(0.20, 0.27, 0.22), 0.7 * trees);
    n = normalize(n + far * 0.9 * vec3f(ground2.r - 0.5, 0.0, ground2.g - 0.5) * 1.6);
    let day0 = skyIn(vec3f(0.0, 1.0, 0.0), 6.0);
    var lit = g * (day0 * (0.62 + 0.38 * n.y) * 1.1 + sunny * 0.32 * max(dot(n, sun), 0.0));
    let hazy = lost(off, mix(mix(21000.0, 30000.0, smoothstep(4.0, 160.0, v.at.y)), 6000.0, F.mood.z), F.tide.z);
    lit = mix(lit, skyIn(normalize(vec3f(-view.x, 0.03, -view.z)), 2.0) * mix(vec3f(0.80, 0.86, 0.93), vec3f(1.0), smoothstep(0.0, 0.0008, F.tide.z)), hazy);
    // At night the land is darker than the sky behind it.
    return vec4f(lit * mix(1.0, 0.42, F.wake.w * (1.0 - smoothstep(0.5, 1.0, hazy) * smoothstep(0.0, 0.0008, F.tide.z))), 1.0);
  }
  n = normalize(n + vec3f(0.0, 0.0, bump));
  let nl = dot(n, sun); let nv = max(dot(n, view), 0.02);
  var lit = 1.0;
  if (T.pose.w > 0.5) { lit = shaded(p + select(n * 0.035, sun * 0.10, thin > 0.0), 1.6); }
  let up6 = skyIn(vec3f(0.0, 1.0, 0.0), 6.0);
  let bounce = mix(vec3f(0.05, 0.11, 0.13), vec3f(0.16, 0.02, 0.02), red) * (up6 + sunny * 0.10);
  var around_ = mix(bounce + up6 * 0.30, up6 * 1.02, 0.5 + 0.5 * n.y);
  if (thin > 0.0) { around_ += thin * mix(up6, bounce, 0.5 + 0.5 * n.y) * 0.8; }
  let low = (1.0 - smoothstep(1.0, 1.7, v.at.y)) * T.pose.w;
  let hidden = 1.0 - low * (0.10 + 0.34 * (1.0 - smoothstep(0.4, 1.05, abs(v.at.x))));
  let f0 = mix(vec3f(spec), base, metal); let h = normalize(sun + view); let nh = max(dot(n, h), 0.0);
  let a2 = sq(sq(rough)); let dd = a2 / (PI * sq(nh * nh * (a2 - 1.0) + 1.0));
  let fr = f0 + (1.0 - f0) * pow(1.0 - max(dot(h, view), 0.0), 5.0);
  let gloss = fr * min(dd * 0.25 / max(nv, 0.25), 24.0) * max(nl, 0.0);
  var r = reflect(-view, n);
  let glass = skyIn(normalize(vec3f(r.x, max(r.y, 0.01), r.z)), rough * 7.0);
  let seen = mix(bounce * 0.8, glass, smoothstep(-0.2, 0.1, r.y));
  let sheen = f0 + (max(vec3f(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0);
  var c = (base * (1.0 - metal) * around_ + seen * sheen * (1.0 - 0.5 * rough)) * hidden;
  c += sunny * 0.42 * lit * (base * (1.0 - metal) * (max(nl, 0.0) + thin * max(-nl, 0.0)) + gloss * 1.2);
  if (thin > 0.0) { c += base * sunny * 0.10 * thin * pow(max(dot(-view, sun), 0.0), 5.0) * lit; }
  if (red > 0.0) {
    // Firelight, from the torches on board and on the marks.
    for (var i = 0; i < i32(F.swim.w); i++) {
      let to = lamps[u32(i) * 2u].xyz - p; let d2 = dot(to, to); let facing = dot(n, to / sqrt(d2 + 0.001));
      c += red * (base * (1.0 - metal) + 0.05) * lamps[u32(i) * 2u + 1u].rgb * (0.16 + 0.84 * (max(facing, 0.0) + thin * max(-facing, 0.0))) / (d2 + 1.6) * 0.085 / F.light.w * hidden;
    }
  }
  let hazy = lost(dist, mix(24000.0, 7000.0, F.mood.z), F.tide.z * mix(1.0, 0.35, T.kind.y));
  c = mix(c, skyIn(normalize(vec3f(-view.x, 0.02, -view.z)), 2.0), hazy);
  return vec4f(min(c, vec3f(30.0)), v.cover);
}
@fragment fn shape(v: Solid, @builtin(front_facing) front: bool) -> @location(0) vec4f { return paintIt(v, front); }
@fragment fn mirrored(v: Solid, @builtin(front_facing) front: bool) -> @location(0) vec4f {
  let c = paintIt(v, front);
  if (v.p.y > swellAt(T.at.xy).x) { discard; }
  // A shore hides the ship behind it in the water too, and is itself only a tint there: the waves break it up.
  let a = c.a * select(1.0, 0.30, i32(v.paint.w + 0.5) == 14);
  return vec4f(c.rgb * a, a);
}

// ---------------------------------------------------------------- the wake, seen from above

struct Trail { @builtin(position) pos: vec4f, @location(0) y: f32, @location(1) d: f32, @location(2) v: f32, @location(3) age: f32, @location(4) p: vec2f, @location(5) room: f32 }
@vertex fn trail(@location(0) p: vec2f, @location(1) y: vec4f, @location(2) room: f32) -> Trail {
  let uv = wakeUV(p);
  return Trail(vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, 0.0, 1.0), y.x, y.y, y.z, y.w, p, room);
}
@fragment fn foamy(v: Trail) -> @location(0) vec4f {
  let k = smoothstep(0.25, 2.2, v.v); let y = abs(v.y); let d = v.d;
  // The arms open at 19.5 degrees whatever the speed. Lord Kelvin worked that out.
  let arm = 0.353 * max(d - 0.4, 0.0) + 0.22; let wide = 0.24 + 0.045 * d; let e = (y - arm) / wide;
  let long = max(0.7, 0.64 * v.v * v.v); let big = 0.13 * min(1.5, sq(v.v / 2.6)) * k;
  let wave = sin(2.0 * PI * (d * 0.82 + y * 0.58) / (long * 0.667));
  var high = big * exp(-e * e) * (0.55 + 0.75 * wave) * exp(-d / 26.0) * smoothstep(0.0, 1.0, d);
  high += big * 0.42 * cos(2.0 * PI * d / long) * exp(-sq(y / (0.24 * d + 0.7))) * exp(-d / 30.0) * smoothstep(5.0, 9.0, d);
  let n = textureSample(noise, smooth_, v.p * 0.23);
  let behind = smoothstep(6.6, 7.8, d) * exp(-sq(y / (0.46 + 0.05 * d))) * (0.80 * exp(-v.age / 1.7) + 0.34 * exp(-v.age / 7.0));
  let bow = exp(-sq((y - 0.17 - min(0.33 * d, 1.0 + 0.1 * d)) / (0.10 + 0.05 * d))) * exp(-d / 6.0) * smoothstep(0.1, 0.8, d);
  let crest = exp(-e * e * 2.0) * max(wave, 0.0) * exp(-d / 9.0) * 0.5;
  let foam = k * (behind * (0.62 + 0.75 * n.r) + bow * (0.7 + 0.5 * n.b) + crest * smoothstep(2.2, 3.4, v.v));
  let edge = fall(0.8, 1.0, abs(v.y) / (0.45 * d + 2.2)) * fall(38.0, 54.0, d);
  // On the inside of a turn the strip runs out of room and folds over itself. Its waves go before it does, or they pile up into one big one.
  return vec4f(foam, high, 0.0, 0.0) * edge * smoothstep(0.0, 0.6, v.room);
}

// ---------------------------------------------------------------- spray and lamps

struct Drop { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) a: f32 }
@vertex fn spray(@builtin(vertex_index) i: u32, @builtin(instance_index) j: u32) -> Drop {
  let p = drops[j * 2u]; let u = drops[j * 2u + 1u];
  let uv = vec2f(f32(i & 1u), f32(i >> 1u)) * 2.0 - 1.0;
  // Drawn out along the way it flies, as a camera would see it.
  let v = u.xyz; let sx = vec2f(dot(v, F.right.xyz), dot(v, F.up.xyz)); let fast = length(sx);
  let along = select(vec2f(0.0, 1.0), sx / max(fast, 1e-4), fast > 0.05); let off = vec2f(-along.y, along.x);
  let q = off * uv.x * p.w + along * uv.y * (p.w + fast * 0.012);
  let w = p.xyz + F.right.xyz * q.x + F.up.xyz * q.y;
  return Drop(project(w), uv, u.w);
}
@fragment fn mist(v: Drop) -> @location(0) vec4f {
  let r = dot(v.uv, v.uv); if (r > 1.0) { discard; }
  let day = skyIn(vec3f(0.0, 1.0, 0.0), 6.0); let sunny = F.light.rgb * F.tint.rgb * F.tint.w;
  let c = mix(vec3f(0.92, 0.96, 0.98), vec3f(0.75, 0.05, 0.05), F.mood.x) * (day + sunny * 0.26);
  return vec4f(c, v.a * sq(1.0 - r));
}

struct Spark { @builtin(position) pos: vec4f, @location(0) q: vec2f, @location(1) @interpolate(flat) hue: vec4f, @location(2) @interpolate(flat) more: vec4f, @location(3) @interpolate(flat) kind: i32, @location(4) @interpolate(flat) reach: f32, @location(5) @interpolate(flat) right: vec3f, @location(6) @interpolate(flat) ahead: vec3f }
@vertex fn sparkAt(@builtin(vertex_index) i: u32, @builtin(instance_index) j: u32) -> Spark {
  let a = drops[j * 3u]; var o: Spark; o.hue = drops[j * 3u + 1u]; o.more = drops[j * 3u + 2u]; o.kind = i32(a.w + 0.5);
  let focal = F.up.w * 270.0; let corner = vec2f(f32(i & 1u), f32(i >> 1u)) * 2.0 - 1.0;
  let high = o.kind == 1 || o.kind == 2;
  if (high) { let seen = (1.0 - F.tide.y) * through_fog(a.y); o.hue = vec4f(o.hue.rgb * seen, o.hue.a * seen); }   // the stars and the moon
  if (o.kind == 3) { o.hue.a *= exp(-distance(a.xz, F.eye.xz) * F.tide.z); }
  var p = select(a.xyz, F.eye.xyz + a.xyz * 1000.0, high);
  if (o.kind == 3) { let k = F.eye.y / (F.eye.y + a.y); p = vec3f(mix(F.eye.x, a.x, k), 0.0, mix(F.eye.z, a.z, k)); }
  o.pos = project(p); let d = max(0.3, distance(p, F.eye.xyz)); let w = o.pos.w;
  if (w < 0.3 || o.hue.a <= 0.0) { o.pos = vec4f(2.0, 2.0, 2.0, 1.0); o.reach = 1.0; return o; }
  if (o.kind == 0) {
    var light = o.more.y * 900.0 / (d * d) * exp(-d * (1.0 / 7000.0 + 0.6 * F.tide.z));
    if (d > 300.0) { light *= 1.0 + 0.22 * sin(F.eye.w * 7.3 + o.more.w * 17.0) * sin(F.eye.w * 4.1 + o.more.w * 5.0); }
    let s = 5.6 * pow(light, 0.18); o.hue.a *= min(1.0, 1.7 * pow(light, 0.13));
    o.more = vec4f(clamp(o.more.x / d * focal, 0.45, 1.9) * min(1.0, 0.55 + 0.4 * pow(light, 0.2)), s, o.more.z, 0.0);
    o.reach = 6.0 * s; o.pos.z -= min(0.25, 0.02 * w);
  } else if (o.kind == 4) {
    let s = o.more.x / d * focal; o.hue.a *= smoothstep(1.2, 4.0, s); o.more.x = clamp(s, 5.0, 300.0); o.reach = 2.6; o.pos.z -= min(0.25, 0.02 * w);
  } else if (o.kind == 1) { o.reach = 6.0 * o.more.y; }
  else if (o.kind == 2) { o.right = normalize(vec3f(a.z, 0.0, -a.x)); o.ahead = normalize(a.xyz); o.reach = 17.0 * o.more.w; }
  else { o.reach = o.more.y * focal / 300.0; }
  let far = select(vec2f(o.reach), vec2f(4.0 * o.more.x, o.reach), o.kind == 3);
  o.q = corner * far; if (o.kind == 4) { o.q.y += 0.4; }
  let at = select(select(o.q, vec2f(o.q.x, o.q.y - o.reach), o.kind == 3), o.q * o.more.x, o.kind == 4);
  o.pos.x += at.x / (270.0 * F.size.x / F.size.y) * w; o.pos.y += at.y / 270.0 * w;
  if (o.kind == 3) { let near = max(30.0, 0.3 * w); o.pos.z = (near - 0.2) / near * w; }
  if (high) { o.pos.z = w * 0.999999; }
  return o;
}
fn flick(p: vec2f) -> f32 { return (textureSampleLevel(noise, smooth_, p / 32.0, 0.0).r - 0.5) * 3.0; }
@fragment fn spark(v: Spark) -> @location(0) vec4f {
  let r = length(v.q); let px = 540.0 * F.size.w; var c = vec3f(0.0);
  if (v.kind == 2) {
    let R = v.more.w; let p = v.q / R; let disc = fall(R - px * 0.7, R + px * 0.7, r);
    let up = cross(v.ahead, v.right); let n = p.x * v.right + p.y * up - sqrt(max(0.0, 1.0 - dot(p, p))) * v.ahead;
    let day = smoothstep(-0.06, 0.16, dot(n, v.more.xyz)); let marks = 0.70 + 0.6 * textureSampleLevel(noise, smooth_, p * 0.13 + 0.4, 0.0).r;
    c = v.hue.rgb * (disc * (0.035 + day * marks) + v.hue.a * (0.17 * exp(-r * r / (5.0 * R * R)) + 0.05 * exp(-r / (5.0 * R))) * fall(v.reach * 0.55, v.reach, r));
  } else if (v.kind == 4) {
    // A flame, the same one as in nalu/shaders.js: it hides what's behind it, so it shows by day too.
    let t = select(F.eye.w, 1.7, v.more.w < 0.0); let y = max(v.q.y, 0.0); let fine = flick(vec2f(v.q.x * 8.0 + v.more.z, y * 5.0 - t * 6.5)); let rough = flick(vec2f(v.q.x * 3.0 + v.more.z + 9.0, y * 9.0 - t * 9.0)); let slow = flick(vec2f(v.more.z, y * 1.5 - t * 2.3));
    let x = v.q.x - v.more.y * 0.42 * y * y - 0.3 * slow * y + 0.16 * rough * y; let top = y * (1.0 + 0.7 * fine);
    let wide = 0.4 * pow(max(0.0, v.q.y + 0.07), 0.45) * pow(max(0.0, 1.0 - top), 0.8) * (1.0 + 0.35 * rough); let within = select(0.0, 1.0 - abs(x) / max(wide, 0.004), wide > 0.004);
    let heat = smoothstep(0.3, 0.95, within * (1.3 - 1.1 * y)); let body = smoothstep(0.0, 0.3, within) * mix(1.0, 0.9, y);
    let h = vec2f(v.q.x - v.more.y * 0.2, v.q.y - 0.4); let l = dot(h, h);
    let around = v.hue.rgb * abs(v.more.w) * (0.42 * exp(-2.4 * l) + 0.16 * exp(-1.1 * sqrt(l))) * fall(0.5 * v.reach, v.reach, sqrt(l));
    let lit = min(mix(v.hue.rgb, vec3f(1.0, 0.96, 0.74), heat) * body + around * (1.0 - body), vec3f(1.0)) * v.hue.a;
    return vec4f(pow(lit, vec3f(2.0)) * 1.1 / F.light.w, body * v.hue.a);
  } else if (v.kind == 3) {
    let t = 0.5 + 0.5 * v.q.y / v.reach; let s = (1.0 - t) * v.reach; let wide = v.more.x * (1.0 + 1.6 * (1.0 - t));
    let broken = smoothstep(0.38, 0.62, textureSampleLevel(noise, smooth_, vec2f(v.more.z + v.q.x * 0.05, s * (1.6 - 0.7 * (1.0 - t)) + F.eye.w * 1.1) / 32.0, 0.0).r);
    c = v.hue.rgb * v.hue.a * exp(-v.q.x * v.q.x / (2.0 * wide * wide)) * smoothstep(0.0, 0.04, 1.0 - t) * pow(t, 1.6) * mix(1.0, broken, 0.85);
  } else {
    let core = max(v.more.x, 0.62 * px); let s = v.more.y; let k = fall(max(0.0, core - 0.6 * px), core + 0.6 * px, r);
    let halo = (0.62 * exp(-r * r / (1.1 * s * s)) + 0.3 / pow(1.0 + r * r / (s * s), 1.5)) * fall(0.45 * v.reach, v.reach, r);
    c = (mix(v.hue.rgb, vec3f(1.0), v.more.z) * k + v.hue.rgb * halo * select(1.0, 0.35, v.kind == 1)) * v.hue.a;
  }
  // The table is in screen colors, so back to light, and past the exposure.
  return vec4f(pow(min(c, vec3f(1.0)), vec3f(2.0)) * 1.1 / F.light.w, 0.0);
}

// ---------------------------------------------------------------- the picture

@group(0) @binding(16) var glow: texture_2d<f32>;
@fragment fn bright(v: Full) -> @location(0) vec4f {
  let s = 0.5 / vec2f(textureDimensions(from_));
  let c = 0.25 * (textureSampleLevel(from_, edge_, v.uv + s, 0.0) + textureSampleLevel(from_, edge_, v.uv - s, 0.0)
    + textureSampleLevel(from_, edge_, v.uv + vec2f(s.x, -s.y), 0.0) + textureSampleLevel(from_, edge_, v.uv + vec2f(-s.x, s.y), 0.0)).rgb * F.light.w;
  let m = max(c.r, max(c.g, c.b));
  return vec4f(c * max(0.0, m - 1.1) / max(m, 0.001) * min(1.0, 9.0 / max(m, 0.001)), 1.0);
}
@fragment fn wider(v: Full) -> @location(0) vec4f {
  let s = 1.0 / vec2f(textureDimensions(from_));
  return 0.7 * (textureSampleLevel(from_, edge_, v.uv, 0.0) * 0.4 + 0.15 * (textureSampleLevel(from_, edge_, v.uv + s, 0.0) + textureSampleLevel(from_, edge_, v.uv - s, 0.0)
    + textureSampleLevel(from_, edge_, v.uv + vec2f(s.x, -s.y), 0.0) + textureSampleLevel(from_, edge_, v.uv + vec2f(-s.x, s.y), 0.0)));
}
fn film(x: vec3f) -> vec3f {
  // ACES as fitted by Stephen Hill: bright light rolls off to white the way film does.
  let a = vec3f(dot(vec3f(0.59719, 0.35458, 0.04823), x), dot(vec3f(0.07600, 0.90834, 0.01566), x), dot(vec3f(0.02840, 0.13383, 0.83777), x));
  let b = (a * (a + 0.0245786) - 0.000090537) / (a * (0.983729 * a + 0.4329510) + 0.238081);
  return clamp(vec3f(dot(vec3f(1.60475, -0.53108, -0.07367), b), dot(vec3f(-0.10208, 1.10813, -0.00605), b), dot(vec3f(-0.00327, -0.07276, 1.07602), b)), vec3f(0.0), vec3f(1.0));
}
fn tone(c: vec3f) -> vec3f {
  let y = film(c * F.light.w * 1.55);
  return select(1.055 * pow(y, vec3f(1.0 / 2.4)) - 0.055, y * 12.92, y < vec3f(0.0031308));
}
/// Rain or snow in the air between you and the picture: three rounds of it, near and far. It falls the way the wind takes it, and
/// stays where it is when you look around.
fn falling(uv: vec2f) -> vec3f {
  let rain = F.tide.w; let snow = F.storm.x; if (rain + snow <= 0.0) { return vec3f(0.0); }
  let d = rayAt(vec2f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0)); let flat_ = length(d.xz); if (flat_ < 0.62) { return vec3f(0.0); }
  let around = atan2(d.x, d.z); let high = d.y / flat_; let wind = F.tiles.w * 0.514; let point = F.size.w * 2.0 / F.up.w / flat_;
  var sum = 0.0; let flakes = snow > rain;
  for (var i = 0; i < 3; i++) {
    let r = 2.6 * pow(2.3, f32(i)); let wide = select(0.06, 0.20, flakes) * (1.0 + 0.55 * f32(i)); let many = floor(2.0 * PI * r / wide);
    let fast = select(7.5, 1.3, flakes); let y = high * r; let sway = select(0.0, 0.10 * sin(F.eye.w * 0.9 + y * 1.7), flakes);
    let u = (around / (2.0 * PI) + 0.5) * many + (min(wind / fast, 2.2) * sin(around) * y + sway) * many / (2.0 * PI * r); let col = floor(u);
    let h = dice(vec3i(i32(col), i, 7)); let long = select(0.62, 0.20, flakes);
    let w = (y + F.eye.w * fast * (0.85 + 0.3 * h.x)) / long + 31.0 * h.y; let g = dice(vec3i(i32(col), i32(floor(w)), i + 11));
    if (g.x > select(0.20 + 0.60 * rain, 0.25 + 0.6 * snow, flakes)) { continue; }
    let px = point * r;
    if (flakes) {
      var at = (vec2f(fract(u), fract(w)) - 0.25 - 0.5 * g.yz) * vec2f(wide, long); at.x -= min(wind / fast, 2.2) * sin(around) * at.y; let size = max(0.0065 + 0.005 * g.y, 1.1 * px);
      sum += (1.0 - smoothstep(0.45 * size, size, length(at))) * 0.5;
    } else {
      let half = max(0.0017, 0.75 * px); let x = abs(fract(u) - 0.25 - 0.5 * g.y) * wide; let k = fract(w);
      sum += (1.0 - smoothstep(0.35 * half, half, x)) * smoothstep(0.0, 0.2, k) * fall(0.25, 0.5, k) * (0.24 - 0.05 * f32(i)) * min(1.0, 0.0022 / half + 0.35);
    }
  }
  return vec3f(0.86, 0.93, 1.0) * sum * mix(0.42, 0.13, F.wake.w) * smoothstep(0.62, 0.9, flat_);
}
@fragment fn show(v: Full) -> @location(0) vec4f {
  let e = 1.0 / vec2f(textureDimensions(from_));
  let m = textureSampleLevel(from_, edge_, v.uv, 0.0).rgb;
  let a = textureSampleLevel(from_, edge_, v.uv + vec2f(0.0, e.y), 0.0).rgb; let b = textureSampleLevel(from_, edge_, v.uv - vec2f(0.0, e.y), 0.0).rgb;
  let c = textureSampleLevel(from_, edge_, v.uv + vec2f(e.x, 0.0), 0.0).rgb; let d = textureSampleLevel(from_, edge_, v.uv - vec2f(e.x, 0.0), 0.0).rgb;
  let sharp = clamp(m + F.swim.z * (m - 0.25 * (a + b + c + d)), min(m, min(min(a, b), min(c, d))), max(m, max(max(a, b), max(c, d))));
  let q = v.uv - 0.5; let corner = 1.0 - 0.30 * dot(q, q);
  let air_ = falling(v.uv);
  var o = tone(sharp * corner + textureSampleLevel(glow, edge_, v.uv, 0.0).rgb * 0.16 / F.light.w + air_ / F.light.w);
  o += (fract(52.9829189 * fract(dot(v.pos.xy, vec2f(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  return vec4f(o, 1.0);
}
