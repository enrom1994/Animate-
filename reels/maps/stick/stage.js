// stage.js: the "painted diorama" look for the maps channel's stick-figure Shorts, all in code.
// The world is rendered with a physical sky, painted cloud cards, soft shadows, depth of field and a Kuwahara
// filter (which turns a 3D render into flat brush patches); the cast is then drawn on top, crisp, with ink outlines,
// using the world's depth so a rock in front still hides a leg.
//   const ST = await makeStage({ W: 1080, H: 1920 });  ST.world / ST.cast (groups), ST.aim({ pos, look, fov }), ST.render(t)
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const CAST_LAYER = 1;

// Kuwahara: for each pixel, the four quadrants around it; keep the mean of the one with the least variance.
const KUWAHARA = {
  uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2() }, r: { value: 4 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; uniform int r; varying vec2 vUv;
    void main() { vec2 px = 1.0 / res; vec3 m[4]; vec3 s[4]; for (int k = 0; k < 4; k++) { m[k] = vec3(0.0); s[k] = vec3(0.0); }
      for (int j = -5; j <= 5; j++) for (int i = -5; i <= 5; i++) { if (abs(i) > r || abs(j) > r) continue;
        vec3 c = texture2D(tDiffuse, vUv + vec2(float(i), float(j)) * px * 1.35).rgb;
        if (i <= 0 && j <= 0) { m[0] += c; s[0] += c * c; } if (i >= 0 && j <= 0) { m[1] += c; s[1] += c * c; }
        if (i <= 0 && j >= 0) { m[2] += c; s[2] += c * c; } if (i >= 0 && j >= 0) { m[3] += c; s[3] += c * c; } }
      float n = float((r + 1) * (r + 1)); float best = 1e9; vec3 col = vec3(0.0);
      for (int k = 0; k < 4; k++) { vec3 mu = m[k] / n; vec3 v = abs(s[k] / n - mu * mu); float vv = v.r + v.g + v.b; if (vv < best) { best = vv; col = mu; } }
      gl_FragColor = vec4(col, 1.0); }`,
};
// grade: warm, a touch more saturated, gentle vignette, grain
const GRADE = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, sat: { value: 1.18 }, warm: { value: new THREE.Vector3(1.03, 1.0, 0.97) }, vig: { value: 0.35 }, grain: { value: 0.025 } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float t, sat, vig, grain; uniform vec3 warm; varying vec2 vUv;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() { vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.299, .587, .114));
      c.rgb = mix(vec3(l), c.rgb, sat) * warm; vec2 q = vUv - .5; c.rgb *= 1.0 - vig * smoothstep(.3, .9, length(q * vec2(1.6, 1.0)));
      c.rgb += (h(vUv * 1000.0 + t) - .5) * grain; gl_FragColor = c; }`,
};

// a painted cloud card: soft lobes, shaded underneath
export function cloudTexture(seed = 1) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  const hs = n => { const x = Math.sin(n * 127.1 + seed * 31.7) * 43758.5453; return x - Math.floor(x); };
  const lobes = []; for (let i = 0; i < 11; i++) lobes.push([90 + hs(i) * 330, 140 - Math.sin(i / 10 * Math.PI) * 60 * (0.6 + hs(i + 5) * 0.6), 40 + hs(i + 9) * 45]);
  for (const [x, y, r] of lobes) { const gr = g.createRadialGradient(x, y + r * 0.35, r * 0.2, x, y, r); gr.addColorStop(0, '#c9d6e6'); gr.addColorStop(1, '#c9d6e600'); g.fillStyle = gr; g.beginPath(); g.arc(x, y + 8, r * 1.05, 0, 7); g.fill(); }
  for (const [x, y, r] of lobes) { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.75, '#f4f7fb'); gr.addColorStop(1, '#f4f7fb00'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export async function makeStage({ W = 1080, H = 1920, sun = [0.6, 32], exposure = 0.9, fog = ['#cfe0ee', 0.00022], kuwahara = 4, focus = 12, aperture = 0.0005, maxblur = 0.004, bloom = 0.22 } = {}) {
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  R.setSize(W, H, false); R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = exposure; R.outputColorSpace = THREE.SRGBColorSpace;
  (document.getElementById('stage') || document.body).appendChild(R.domElement);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 4000);
  const world = new THREE.Group(), cast = new THREE.Group(); S.add(world, cast);
  // soft effects (boom.js: fire, smoke, dust, sparks) are drawn last, depth-tested against the world AND the cast, so a puff in front of a
  // character covers him and one behind him is hidden. They write no depth and never enter the world's depth copy (a quad would hide the cast).
  const fxg = new THREE.Group(); fxg.name = 'fx'; fxg.visible = false; S.add(fxg);
  const sky = new Sky(); sky.scale.setScalar(3000); S.add(sky); sky.material.depthWrite = false;
  const U = sky.material.uniforms; U.turbidity.value = 1.6; U.rayleigh.value = 0.9; U.mieCoefficient.value = 0.003; U.mieDirectionalG.value = 0.82;
  const el = THREE.MathUtils.degToRad(sun[1]), toSun = new THREE.Vector3(Math.sin(sun[0]) * Math.cos(el), Math.sin(el), -Math.cos(sun[0]) * Math.cos(el));
  U.sunPosition.value.copy(toSun);
  // the visible sky is painted: a gradient dome (the physical sky above only lights the scene)
  const domeT = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 512; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#1d63c4'); gr.addColorStop(0.32, '#3f8ee0'); gr.addColorStop(0.47, '#9fd0f2'); gr.addColorStop(0.5, '#e4f2fb'); gr.addColorStop(1, '#e4f2fb'); g.fillStyle = gr; g.fillRect(0, 0, 8, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3400, 32, 24), new THREE.MeshBasicMaterial({ map: domeT, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false })); dome.renderOrder = -2; S.add(dome);
  sky.visible = false;
  const pm = new THREE.PMREMGenerator(R), envS = new THREE.Scene(), sky2 = new Sky(); sky2.scale.setScalar(3000); Object.assign(sky2.material.uniforms, THREE.UniformsUtils.clone(U)); envS.add(sky2);
  S.environment = pm.fromScene(envS, 0.04).texture; S.environmentIntensity = 0.75;
  S.fog = new THREE.FogExp2(fog[0], fog[1]);
  const key = new THREE.DirectionalLight('#fff1dc', 3.6); key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
  Object.assign(key.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 400 }); key.shadow.bias = -0.0002; key.shadow.normalBias = 0.03; key.shadow.radius = 4;
  S.add(key, key.target); const hemi = new THREE.HemisphereLight('#bcd6f0', '#6a5a48', 0.55); S.add(hemi);
  const follow = p => { key.position.copy(p).addScaledVector(toSun, Math.max(150, key.shadow.camera.right * 6)); key.target.position.copy(p); key.target.updateMatrixWorld(); };
  // world finish
  const C = new EffectComposer(R); C.setPixelRatio(1); C.setSize(W, H);
  const rp = new RenderPass(S, cam); C.addPass(rp);
  const bokeh = new BokehPass(S, cam, { focus, aperture, maxblur }); C.addPass(bokeh);
  const kuw = new ShaderPass(KUWAHARA); kuw.uniforms.res.value.set(W, H); kuw.uniforms.r.value = kuwahara; C.addPass(kuw);
  C.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), bloom, 0.5, 0.92));
  C.addPass(new OutputPass()); const grade = new ShaderPass(GRADE); C.addPass(grade);
  // depth-only copy of the world, so the cast is hidden behind it
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false });
  // the near plane grows with the shot's distance (1.5%, 5 cm to 60 cm), so far walls keep their depth precision and don't flicker
  const aim = A => { cam.position.set(...A.pos); cam.fov = A.fov ?? 40; cam.near = A.near ?? Math.min(0.6, Math.max(0.05, 0.015 * (cam.position.distanceTo(new THREE.Vector3(...A.look)) || 0))); cam.far = A.far ?? 8000; cam.updateProjectionMatrix(); dome.position.copy(cam.position); dome.scale.setScalar((A.far ?? 8000) / 8000); cam.up.set(0, 1, 0); cam.lookAt(...A.look); if (A.roll) cam.rotateZ(A.roll);
    bokeh.uniforms.focus.value = A.focus ?? cam.position.distanceTo(new THREE.Vector3(...A.look)); bokeh.uniforms.aperture.value = A.aperture ?? aperture; follow(new THREE.Vector3(...A.look)); };
  const TQ = (() => { const sz = R.getDrawingBufferSize(new THREE.Vector2()), tex = new THREE.FramebufferTexture(sz.x, sz.y);
    const m = new THREE.ShaderMaterial({ uniforms: { tex: { value: tex }, sep: { value: 0 }, sat: { value: 1 }, con: { value: 1 }, bri: { value: 1 } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `uniform sampler2D tex; uniform float sep, sat, con, bri; varying vec2 vUv;
        void main() { vec3 c = texture2D(tex, vUv).rgb; float a = 1.0 - sep;
          c = vec3(dot(c, vec3(.393 + .607 * a, .769 - .769 * a, .189 - .189 * a)), dot(c, vec3(.349 - .349 * a, .686 + .314 * a, .168 - .168 * a)), dot(c, vec3(.272 - .272 * a, .534 - .534 * a, .131 + .869 * a)));
          c = vec3(dot(c, vec3(.213 + .787 * sat, .715 - .715 * sat, .072 - .072 * sat)), dot(c, vec3(.213 - .213 * sat, .715 + .285 * sat, .072 - .072 * sat)), dot(c, vec3(.213 - .213 * sat, .715 - .715 * sat, .072 + .928 * sat)));
          c = ((c - 0.5) * con + 0.5) * bri; gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0); }` });
    const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q);
    return { tex, m, sc, oc: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), on: false }; })();
  const render = t => {
    grade.uniforms.t.value = t;
    cam.layers.set(0); dome.visible = true; cast.visible = false; world.visible = true;
    R.autoClear = true; C.render();
    // cast on top
    R.autoClear = false; R.clearDepth(); cast.visible = false; dome.visible = false;
    // see-through things that write no depth of their own (sprites, rings, glows, smoke) stay out of the depth copy: the override wrote their
    // whole square, which cut the cast and the fx behind them along straight lines (the freeze test's dust, Dec 2026)
    const seeThru = []; world.traverseVisible(o => { const m = o.material; if (o.isSprite || o.isPoints || (m && !Array.isArray(m) && m.transparent && m.depthWrite === false)) seeThru.push(o); });
    seeThru.forEach(o => { o.visible = false; }); S.overrideMaterial = depthOnly; const fogW = S.fog; S.fog = null;
    R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(null); R.render(S, cam); S.overrideMaterial = null; seeThru.forEach(o => { o.visible = true; });
    world.visible = false; cast.visible = true; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = exposure * 1.05; R.render(S, cam);
    if (fxg.children.some(o => o.visible)) { fxg.traverse(o => o.visible && o.userData.prep?.(cam)); cast.visible = false; fxg.visible = true; R.render(S, cam); fxg.visible = false; }
    if (TQ.on) { R.copyFramebufferToTexture(TQ.tex); R.toneMapping = THREE.NoToneMapping; R.render(TQ.sc, TQ.oc); R.toneMapping = THREE.ACESFilmicToneMapping; }
    world.visible = true; dome.visible = true; S.fog = fogW; R.toneMappingExposure = exposure; R.autoClear = true;
  };
  // a whole-frame tint, cast included: sepia for the past, a 1958 film look. Drawn into the frame itself (the finished frame is
  // copied and re-drawn through the tint), with the CSS filter maths. It was a CSS filter on the canvas, which the frame capture
  // did not always pick up: ep. 4's past flashed between sepia and colour from still to still.
  const tint = (o = {}) => { const u = TQ.m.uniforms; u.sep.value = o.sepia ?? 0; u.sat.value = o.sat ?? 1; u.con.value = o.contrast ?? 1; u.bri.value = o.bright ?? 1;
    TQ.on = u.sep.value !== 0 || u.sat.value !== 1 || u.con.value !== 1 || u.bri.value !== 1; R.domElement.style.filter = 'none'; grade.uniforms.grain.value = o.grain ?? 0.025; };
  // per-shot controls: shadow box size around the aim point, sun direction, sky (day / gold), fog density
  const setShadow = n => { Object.assign(key.shadow.camera, { left: -n, right: n, top: n, bottom: -n, far: Math.max(400, n * 12) }); key.shadow.camera.updateProjectionMatrix(); key.castShadow = n > 0; };
  const sunTo = (az, elDeg) => { const e = THREE.MathUtils.degToRad(elDeg); toSun.set(Math.sin(az) * Math.cos(e), Math.sin(e), -Math.cos(az) * Math.cos(e)); };
  const skies = { day: domeT, gold: (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 512; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#3a5aa8'); gr.addColorStop(0.3, '#8f86c4'); gr.addColorStop(0.43, '#f4a46a'); gr.addColorStop(0.5, '#ffd9a0'); gr.addColorStop(1, '#ffd9a0'); g.fillStyle = gr; g.fillRect(0, 0, 8, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })() };
  const look = (k = 'day') => { dome.material.map = skies[k]; dome.material.needsUpdate = true; if (k === 'gold') { key.color.set('#ffb070'); key.intensity = 3.0; hemi.color.set('#f0c8b0'); S.fog.color.set('#f2c9a8'); }
    else { key.color.set('#fff1dc'); key.intensity = 3.6; hemi.color.set('#bcd6f0'); S.fog.color.set(fog[0]); } };
  const project = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z < 1]; };
  return { tint, setShadow, sunTo, look, project, toSun, R, S, cam, world, cast, fx: fxg, sky, dome, key, hemi, aim, render, follow, W, H, canvas: R.domElement };
}
