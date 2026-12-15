// boom.js: a reusable explosion, drawn as soft painted puffs (not facets). Fire, smoke, a ground skirt of dust, sparks, a glow and a
// flash, each a pure function of a = seconds since the burst, so a frozen world holds it and a rewind plays it backwards.
//   const X = boom(ST, [x, y, z], { seed, scale, ground: true });  X.at(a, { grav })   (a <= 0: nothing yet)
// The puffs are camera-facing cards in ST.fx (stage.js draws them last, depth-tested against the world and the cast, so a puff in front
// of a character covers him and one behind him is hidden). Each card is lit like a ball from the sun, its edge eaten by noise, its
// colour run along a heat ramp (white, yellow, orange, red, then dark smoke that greys as it cools), the shading lightly banded so it
// reads as painted. Sizes in real metres; scale 1 is a shell burst about 6 m across.
import * as THREE from 'three';

const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const sstep = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const lin = h => new THREE.Color(h).convertSRGBToLinear();

// a tileable fbm noise texture: R and G are two different fields
let NOISE = null;
function noiseTex(N = 256) {
  if (NOISE) return NOISE;
  const field = (seed, oct) => { const out = new Float32Array(N * N);
    for (let o = 0, amp = 1, tot = 0; o < oct; o++, amp *= 0.5) { const cells = 4 << o, g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = hash(seed * 97 + o * 13 + i * 0.731);
      tot += amp; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x / N * cells, fy = y / N * cells, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
        const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty), at = (i, j) => g[((j % cells) * cells) + (i % cells)];
        const v = (at(x0, y0) * (1 - sx) + at(x0 + 1, y0) * sx) * (1 - sy) + (at(x0, y0 + 1) * (1 - sx) + at(x0 + 1, y0 + 1) * sx) * sy; out[y * N + x] += v * amp; }
      if (o === oct - 1) for (let i = 0; i < out.length; i++) out[i] /= tot; }
    return out; };
  const a = field(1, 5), b = field(2, 4), d = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) { d[i * 4] = a[i] * 255; d[i * 4 + 1] = b[i] * 255; d[i * 4 + 2] = 0; d[i * 4 + 3] = 255; }
  NOISE = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); NOISE.wrapS = NOISE.wrapT = THREE.RepeatWrapping; NOISE.magFilter = NOISE.minFilter = THREE.LinearFilter; NOISE.needsUpdate = true;
  return NOISE;
}

const VS = `
attribute vec3 iPos; attribute vec4 iA; attribute vec4 iB;
uniform vec3 uRight, uUp;
varying vec2 vUv; varying vec4 vA; varying vec4 vB; varying float vWy; varying float vNear;
void main() {
  vUv = uv; vA = iA; vB = iB;
  float s = iA.x, r = iA.y; vec2 c = position.xy * 2.0;                       // -1..1
  c = vec2(c.x * cos(r) - c.y * sin(r), c.x * sin(r) + c.y * cos(r)); c.y *= iB.z;
  vec3 wp = iPos + (uRight * c.x + uUp * c.y) * s;
  vWy = wp.y; vec4 mv = viewMatrix * vec4(iPos, 1.0); vNear = smoothstep(1.0, 3.2, -mv.z / max(s, 0.01));
  vec4 v = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * v;
  // depth-test each card as the FRONT of a ball, not a flat card: a card through a wall was cut along a hard straight line
  vec4 pz = projectionMatrix * vec4(v.xy, min(v.z + s * 0.85, -0.12), 1.0);
  gl_Position.z = pz.z / pz.w * gl_Position.w;
}`;
// iA: size, rotation, heat, alpha.  iB: dark, tint (0 smoke, 1 dust), aspect, seed
const FS = `
uniform sampler2D uNoise; uniform vec3 uLight; uniform float uMode;
uniform vec3 cF0, cF1, cF2, cF3, cS0, cS1, cD0, cD1;
varying vec2 vUv; varying vec4 vA; varying vec4 vB; varying float vWy; varying float vNear;
void main() {
  vec2 p = vUv * 2.0 - 1.0; float r = length(p);
  if (uMode > 0.5) {                                                             // glow and sparks: additive, soft
    float g = pow(max(0.0, 1.0 - r), 2.2) * vA.w * vNear; if (g < 0.003) discard;
    vec3 c = mix(cF2, cF0, pow(max(0.0, 1.0 - r), 3.0) * min(1.0, vA.z));
    gl_FragColor = vec4(c * g, g);
    #include <colorspace_fragment>
    return; }
  if (vB.y > 1.5) {                                                              // a flame tongue: a wavering teardrop, hot at the root, red at the tip
    float ty = p.y * 0.5 + 0.5;                                                  // 0 root .. 1 tip
    float wv = texture2D(uNoise, vec2(vUv.x * 0.25 + vB.w * 0.13, vUv.y * 0.45 - vB.w * 0.29)).r - 0.5;
    float wv2 = texture2D(uNoise, vec2(vUv.x * 0.6 + vB.w * 0.41, vUv.y * 1.1 - vB.w * 0.53)).g - 0.5;
    float x = p.x + (wv * 1.5 + wv2 * 0.6) * ty;                               // the tip whips about more than the root
    float wd = 0.86 * pow(max(0.0, 1.0 - ty), 0.55) * smoothstep(0.0, 0.22, ty) + 0.001;   // a broad rounded root, a ragged tip
    float tw = clamp(fwidth(x) * 1.6, 0.012, 0.09);
    float sh = 1.0 - smoothstep(wd - tw, wd + tw, abs(x));
    if (sh < 0.01) discard;
    float core = 1.0 - smoothstep(0.0, 0.75, abs(x) / wd);                       // a hotter streak up the middle
    float th = clamp(vA.z * (1.15 - ty * 0.9) + core * 0.3 + wv2 * 0.25, 0.0, 1.25);
    vec3 fc = th > 0.7 ? mix(cF1, cF0, (th - 0.7) / 0.55) : th > 0.35 ? mix(cF2, cF1, (th - 0.35) / 0.35) : mix(cF3, cF2, th / 0.35);
    fc = mix(fc, floor(fc * 6.0 + 0.5) / 6.0, 0.25);                             // a little posterised: painted, not airbrushed
    gl_FragColor = vec4(fc, sh * vA.w * vNear * (1.0 - smoothstep(0.75, 1.0, ty) * 0.6));
    #include <colorspace_fragment>
    return; }
  vec2 nuv = vUv * 0.55 + vec2(vB.w * 0.37, vB.w * 0.71);
  float n = texture2D(uNoise, nuv).r, n2 = texture2D(uNoise, nuv * 2.3 + 0.31).g;
  float edge = r + (n - 0.5) * 0.62 + (n2 - 0.5) * 0.28;                        // a billowing, noise-eaten edge
  float w = clamp(fwidth(edge) * 1.6, 0.012, 0.09);                              // edge softness in pixels, not in card units: crisp at any size
  float shape = (1.0 - smoothstep(0.74 - w, 0.74 + w, edge)) * (1.0 - smoothstep(0.86, 0.99, r));   // a painted edge, always inside the card
  float rim = smoothstep(0.3, 0.8, edge);                                         // each billow darkens toward its edge, so overlapping balls read
  if (shape < 0.01) discard;
  float z = sqrt(max(0.0, 1.0 - min(1.0, r * r)));
  vec3 N = normalize(vec3(p + vec2(n - 0.5, n2 - 0.5) * 1.1, z + 0.25));       // a lumpy ball
  float lam = clamp(dot(N, normalize(uLight)) * 0.45 + 0.6, 0.0, 1.0);          // sky fill: the shadow side is never black
  float lb = mix(lam, floor(lam * 4.0 + 0.5) / 4.0, 0.4);                       // lightly banded: painted, not airbrushed
  vec3 smoke = mix(cS0, cS1, lb); smoke = mix(smoke, mix(cD0, cD1, lb), vB.y); smoke *= 1.0 - vB.x * 0.25;
  float h = clamp(vA.z * (0.7 + 0.55 * (1.0 - r) + (n - 0.5) * 0.6) * (0.75 + 0.5 * fract(vB.w * 3.7)), 0.0, 1.25);   // some billows yellower, some redder
  float n3 = texture2D(uNoise, vUv * 1.3 + vec2(vB.w * 0.53, vB.w * 0.19)).r;
  h = clamp(h + (n3 - 0.5) * 0.55 * vA.z, 0.0, 1.25); h = mix(h, floor(h * 5.0 + 0.5) / 5.0, 0.45);   // patches of hotter and cooler fire
  vec3 fire = h > 0.7 ? mix(cF1, cF0, (h - 0.7) / 0.55) : h > 0.35 ? mix(cF2, cF1, (h - 0.35) / 0.35) : mix(cF3, cF2, h / 0.35);
  float fa = smoothstep(0.12, 0.34, vA.z * (1.25 - r * 0.55));                // cooling fire turns to smoke, never to a dark red ball
  fire = mix(fire, cS0 * 0.75, smoothstep(0.6, 0.78, n2 + (1.0 - vA.z) * 0.25) * smoothstep(0.6, 0.2, vA.z) * 0.45);   // soot swirling through cooler fire
  vec3 col = mix(smoke * (1.0 - rim * 0.25), fire * (0.62 + 0.65 * lb) * (1.0 - rim * 0.45), fa);   // fire glows by itself: the sun only shades it a little
  col += cF2 * smoothstep(0.0, 0.5, vA.z) * (1.0 - N.y) * 0.35 * (1.0 - fa);    // the underside of new smoke lit by the fire
  float a = shape * vA.w * vNear * smoothstep(-0.05, 0.4, vWy / max(vA.x, 0.01) + 0.05);  // fades into the ground, no hard line
  gl_FragColor = vec4(col, a);
  #include <colorspace_fragment>
}`;

// a layer of cards: set() fills the next one; the layer sorts them back to front for the camera that draws it
function layer(n, mode, ST, U, parent) {
  const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const P = new Float32Array(n * 3), A = new Float32Array(n * 4), B = new Float32Array(n * 4);
  const aP = new THREE.InstancedBufferAttribute(P, 3), aA = new THREE.InstancedBufferAttribute(A, 4), aB = new THREE.InstancedBufferAttribute(B, 4);
  [aP, aA, aB].forEach(x => x.setUsage(THREE.DynamicDrawUsage)); g.setAttribute('iPos', aP); g.setAttribute('iA', aA); g.setAttribute('iB', aB); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ uniforms: { ...U, uMode: { value: mode }, uRight: { value: new THREE.Vector3() }, uUp: { value: new THREE.Vector3() } }, vertexShader: VS, fragmentShader: FS,
    transparent: true, depthWrite: false, depthTest: true, toneMapped: false, blending: mode > 0.5 ? THREE.AdditiveBlending : THREE.NormalBlending });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.userData.air = true; mesh.userData.fx = true; mesh.renderOrder = mode > 0.5 ? 2 : 1;
  const st = []; let k = 0;
  const L = { mesh, begin: () => { k = 0; }, set: (p, size, rot, heat, alpha, dark = 0, tint = 0, aspect = 1, seed = 0) => { if (k >= n || alpha <= 0.002 || size <= 0.001) return; st[k++] = [p[0], p[1], p[2], size, rot, heat, alpha, dark, tint, aspect, seed]; } };
  L.end = () => { g.instanceCount = k; };
  const v = new THREE.Vector3(), e = new THREE.Matrix4();
  // three.js uploads instance data before onBeforeRender runs, so the sort lives in prep(), which the stage calls before the fx pass
  mesh.userData.prep = cam => {
    const cp = cam.position, list = st.slice(0, k).map(x => [x, (x[0] - cp.x) ** 2 + (x[1] - cp.y) ** 2 + (x[2] - cp.z) ** 2]).sort((a, b) => b[1] - a[1]);
    list.forEach(([x], i) => { P.set(x.slice(0, 3), i * 3); A.set(x.slice(3, 7), i * 4); B.set(x.slice(7, 11), i * 4); });
    aP.needsUpdate = aA.needsUpdate = aB.needsUpdate = true; g.instanceCount = k;
  };
  mesh.onBeforeRender = (r, s, cam) => {
    e.copy(cam.matrixWorld); m.uniforms.uRight.value.setFromMatrixColumn(e, 0).normalize(); m.uniforms.uUp.value.setFromMatrixColumn(e, 1).normalize();
    if (mode < 0.5) { const L2 = ST.toSun.clone().transformDirection(cam.matrixWorldInverse); m.uniforms.uLight.value.copy(L2); }
  };
  parent.add(mesh); return L;
}

export function boom(ST, P, { seed = 1, scale = 1, ground = true, smoke = 1 } = {}) {
  const U = { uNoise: { value: noiseTex() }, uLight: { value: new THREE.Vector3(0.4, 0.7, 0.5) },
    cF0: { value: lin('#fff8e0') }, cF1: { value: lin('#ffd24a') }, cF2: { value: lin('#ff8a1e') }, cF3: { value: lin('#d9481c') },
    cS0: { value: lin('#5b544d') }, cS1: { value: lin('#bdb6ad') }, cD0: { value: lin('#8a7660') }, cD1: { value: lin('#d8c4a4') } };
  const group = new THREE.Group(); group.name = 'boom'; group.userData.air = true; group.userData.fx = true; ST.fx.add(group);   // hide this group to hide the whole effect
  const puffs = layer(180, 0, ST, U, group), glow = layer(80, 1, ST, U, group);
  const R = (i, k) => hash(seed * 31.7 + i * 7.13 + k * 1.91);
  const fire = [...Array(54)].map((_, i) => { const az = R(i, 1) * Math.PI * 2, el = 0.3 + R(i, 2) * 1.15, v = (5 + 9 * R(i, 3)) * scale;
    return { d: [Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)], v, k: 3.0 + R(i, 4) * 1.8, s0: (0.4 + 0.45 * R(i, 5)) * scale, tau: (0.42 + 0.5 * R(i, 6) * (1.25 - v / (14 * scale))) * 1.2,
      life: 3.6 + 2.2 * R(i, 7), rot: R(i, 8) * 6.28, spin: (R(i, 9) - 0.5) * 0.6, seed: R(i, 10) * 10, tongue: el > 0.55 && R(i, 41) < 0.45 ? 0.5 + 0.3 * R(i, 42) : 0 }; });
  const smk = [...Array(Math.round(28 * smoke))].map((_, i) => { const az = R(i, 11) * Math.PI * 2, rr = R(i, 12) * 1.4 * scale;
    return { o: [Math.cos(az) * rr * 0.6, 1.2 * scale + R(i, 13) * 1.6 * scale, Math.sin(az) * rr * 0.6], v: (0.8 + 1.4 * R(i, 14)) * scale, d: [Math.cos(az) * 0.6, 1.0, Math.sin(az) * 0.6], dl: 0.04 + 0.35 * R(i, 15),
      s0: (0.9 + 0.9 * R(i, 16)) * scale, life: 5 + 2.5 * R(i, 17), rot: R(i, 18) * 6.28, seed: R(i, 19) * 10 + 20 }; });
  const dust = ground ? [...Array(22)].map((_, i) => { const az = (i / 22 + R(i, 21) * 0.04) * Math.PI * 2;
    return { c: [Math.cos(az), Math.sin(az)], R: (2.4 + 2.4 * R(i, 22)) * scale, s0: (0.6 + 0.5 * R(i, 23)) * scale, life: 2.8 + 1.5 * R(i, 24), rot: R(i, 25) * 6.28, seed: R(i, 26) * 10 + 40 }; }) : [];
  const sparks = [...Array(56)].map((_, i) => { const az = R(i, 31) * Math.PI * 2, el = 0.25 + R(i, 32) * 1.2, v = (7 + 12 * R(i, 33)) * scale;
    return { v: [Math.cos(az) * Math.cos(el) * v, Math.sin(el) * v, Math.sin(az) * Math.cos(el) * v], s: (0.05 + 0.07 * R(i, 34)) * scale, life: 0.5 + 1.1 * R(i, 35) }; });
  const light = new THREE.PointLight('#ff9a3a', 0, 40 * scale, 1.6); light.position.set(P[0], P[1] + 1.5 * scale, P[2]); ST.world.add(light);
  const rise = a => scale * 1.5 * (a - (1 - Math.exp(-a * 1.2)) / 1.2);
  const X = { group, light, layers: [puffs, glow] };
  X.at = (a, { grav = 1 } = {}) => {
    puffs.begin(); glow.begin(); const on = a > 0; puffs.mesh.visible = glow.mesh.visible = on; light.intensity = on ? 60 * scale * Math.exp(-a * 2.2) : 0;
    if (!on) { puffs.end(); glow.end(); return; }
    // the fireball: thrown out fast, dragged to a stop, rising as it cools from white to orange to red to dark smoke, then grey
    for (const f of fire) { const r = f.v / f.k * (1 - Math.exp(-f.k * a)), h = Math.exp(-a / f.tau);
      const p = [P[0] + f.d[0] * r, P[1] + Math.max(0.15 * scale, f.d[1] * r) + rise(a) * (0.9 + 0.5 * (1 - h)), P[2] + f.d[2] * r];
      const s = f.s0 * (0.25 + 1.0 * (1 - Math.exp(-a * 7))) * (1 + 0.32 * a), dark = sstep(0.6, 0.08, h) * (1 - sstep(1.2, 4.5, a)) * 0.9;
      const hc = h * (0.72 + 0.5 * (1 - f.v / (14 * scale)));                     // billows near the centre burn hotter than the ones thrown far out
      puffs.set(p, s, f.rot + f.spin * a, hc, sstep(0, 0.03, a) * (1 - sstep(f.life - 1.2, f.life, a)), dark, 0, 1, f.seed);
      // flame tongues licking up off the hotter billows while they burn; they waver on the world clock, so they freeze with it
      if (f.tongue && h > 0.14) { const ts = s * f.tongue, asp = 1.05 + 0.75 * (1 - Math.exp(-a * 5));
        puffs.set([p[0] + f.d[0] * s * 0.35, p[1] + s * 0.45 + ts * asp * 0.55, p[2] + f.d[2] * s * 0.35], ts, (f.d[0] - f.d[2]) * 0.28 + Math.sin(a * 9 + f.seed) * 0.08,
          hc * 1.1, sstep(0.14, 0.34, h) * sstep(0, 0.05, a), 0, 2, asp, f.seed + a * 1.9); } }
    // the smoke column behind it
    for (const m of smk) { const b = a - m.dl; if (b <= 0) continue; const r = m.v * (1 - Math.exp(-b * 1.5)) / 1.5;
      const p = [P[0] + m.o[0] + m.d[0] * r, P[1] + m.o[1] + rise(b) * 1.7 + m.d[1] * r, P[2] + m.o[2] + m.d[2] * r];
      puffs.set(p, m.s0 * (0.4 + 0.8 * (1 - Math.exp(-b * 3))) * (1 + 0.22 * b), m.rot + b * 0.15, 0.35 * Math.exp(-b / 0.28), sstep(0, 0.12, b) * (1 - sstep(m.life - 2, m.life, b)) * 0.92,
        0.6 * (1 - sstep(1.2, 4.5, b)), 0, 1, m.seed); }
    // the skirt of dust racing out along the ground
    for (const d of dust) { const r = d.R * (1 - Math.exp(-a * 2.6)), s = d.s0 * (0.3 + 0.9 * (1 - Math.exp(-a * 4))) * (1 + 0.3 * a);
      puffs.set([P[0] + d.c[0] * r, P[1] + s * 0.45, P[2] + d.c[1] * r], s, d.rot + a * 0.1, 0, sstep(0, 0.06, a) * (1 - sstep(d.life - 1.2, d.life, a)) * 0.85, 0, 1, 0.6, d.seed); }
    // glow (stands in for bloom: the stage's bloom never sees these cards) and the flash
    const gk = Math.exp(-a * 2.4); glow.set([P[0], P[1] + 1.1 * scale, P[2]], 4.2 * scale * (0.6 + 0.6 * (1 - Math.exp(-a * 8))), 0, 1.0, 0.85 * gk);
    glow.set([P[0], P[1] + 1.0 * scale, P[2]], 8 * scale, 0, 0.6, 0.9 * Math.exp(-a * 9));
    for (const f of fire.slice(0, 14)) { const h = Math.exp(-a / f.tau); if (h < 0.15) continue; const r = f.v / f.k * (1 - Math.exp(-f.k * a));
      glow.set([P[0] + f.d[0] * r, P[1] + Math.max(0.15 * scale, f.d[1] * r) + rise(a) * 0.6, P[2] + f.d[2] * r], f.s0 * 1.6 * (1 + 0.3 * a), 0, h, 0.35 * h); }
    // sparks: ballistic, they fall with gravity (or float when it is off), and burn out
    const g = 9.8 * grav;
    for (const s of sparks) { if (a > s.life) continue; const p = [P[0] + s.v[0] * a, P[1] + 0.5 * scale + s.v[1] * a - 0.5 * g * a * a, P[2] + s.v[2] * a]; if (p[1] < 0.02) continue;
      glow.set(p, s.s * 2.4, 0, 1.0, 1 - a / s.life); }
    puffs.end(); glow.end();
  };
  return X;
}
