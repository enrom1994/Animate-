// stageA.js: One Bad Day's look A, a cinematic dusk. A physical sky with the sun a few degrees above the ridge (the light comes
// from behind the subject, so people read as dark shapes with a warm rim), blue distance fog, then a film finish: bloom on the bright
// sky and ice, a grade (cool shadows, warm highlights), a vignette and film grain.
// The camera is aimed like the other stages: { look: [x, y, z], L, down, F (px focal length at H), yaw }.
//   const ST = await makeStageA({ W, H, sunDir: [az, el] });  ST.S scene, ST.aim(C), ST.render(t)
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const GRADE = {
  uniforms: { tDiffuse: { value: null }, t: { value: 0 }, vig: { value: .55 }, grain: { value: .045 }, shadow: { value: new THREE.Vector3(.86, .95, 1.12) }, high: { value: new THREE.Vector3(1.08, 1.0, .9) } },
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float t, vig, grain; uniform vec3 shadow, high; varying vec2 vUv;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() { vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.299, .587, .114));
      c.rgb *= mix(shadow, high, smoothstep(.05, .7, l));                       // split tone: cool shadows, warm highlights
      c.rgb = mix(vec3(l), c.rgb, .88);                                         // a little less saturation
      vec2 q = vUv - .5; c.rgb *= 1.0 - vig * smoothstep(.25, .85, length(q * vec2(1.25, 1.0)));   // vignette
      c.rgb += (h(vUv * 1000.0 + t) - .5) * grain;                              // grain, new each frame
      gl_FragColor = c; }`,
};

export async function makeStageA({ W = 1920, H = 1080, sunDir = [-.35, 3.2], turbidity = 6, rayleigh = 2.2, exposure = .55, fog = ['#8fa3b8', .012], sunColor = '#ffb070', sunPower = 3.4 } = {}) {
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  R.setSize(W, H, false); R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = exposure; R.outputColorSpace = THREE.SRGBColorSpace;
  document.getElementById('stage').appendChild(R.domElement);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, .05, 3000);
  // the sky: sunDir = [azimuth (radians, 0 = toward -z, turning toward +x), elevation (degrees)]
  const sky = new Sky(); sky.scale.setScalar(2500); S.add(sky);
  sky.renderOrder = -1; sky.material.depthTest = false; sky.material.depthWrite = false;
  const U = sky.material.uniforms;   // the sky is drawn first, behind everything: the far peaks reach past the sky box
  U.turbidity.value = turbidity; U.rayleigh.value = rayleigh; U.mieCoefficient.value = .006; U.mieDirectionalG.value = .86;
  const el = THREE.MathUtils.degToRad(sunDir[1]), toSun = new THREE.Vector3(Math.sin(sunDir[0]) * Math.cos(el), Math.sin(el), -Math.cos(sunDir[0]) * Math.cos(el));
  U.sunPosition.value.copy(toSun);
  // light the scene from the same sky
  const pm = new THREE.PMREMGenerator(R), envScene = new THREE.Scene(), sky2 = new Sky(); sky2.scale.setScalar(2500); Object.assign(sky2.material.uniforms, THREE.UniformsUtils.clone(U)); sky2.material.uniforms.sunPosition.value.copy(toSun); envScene.add(sky2);
  S.environment = pm.fromScene(envScene, .04).texture; S.environmentIntensity = .9;
  S.fog = new THREE.FogExp2(fog[0], fog[1]);
  const sun = new THREE.DirectionalLight(sunColor, sunPower); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 300 }); sun.shadow.bias = -.0002; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
  S.add(sun, sun.target); S.add(new THREE.HemisphereLight('#9fb4d0', '#2a3040', .35));
  const follow = p => { const v = new THREE.Vector3(...p); sun.position.copy(v).addScaledVector(toSun, 120); sun.target.position.copy(v); sun.target.updateMatrixWorld(); };
  // finish
  const C = new EffectComposer(R); C.setPixelRatio(1); C.setSize(W, H); C.addPass(new RenderPass(S, cam));
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), .4, .6, .9); C.addPass(bloom);
  C.addPass(new OutputPass()); const grade = new ShaderPass(GRADE); C.addPass(grade);   // the grade works on display colours, after tone mapping
  const aim = A => { const cd = Math.cos(A.down);
    cam.position.set(A.look[0] + A.L * cd * Math.sin(A.yaw), A.look[1] + A.L * Math.sin(A.down), A.look[2] + A.L * cd * Math.cos(A.yaw));
    cam.fov = 2 * Math.atan(H / 2 / A.F) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.lookAt(...A.look); };
  // setSun: move the sun during a film (time passing). The light warms and dims as it nears the ridge; the sky's own light on the
  // scene (the environment) dims with it. The environment map itself is kept, which is close enough over a few degrees.
  const base = { power: sunPower, env: S.environmentIntensity, color: new THREE.Color(sunColor) };
  const setSun = (az, elDeg) => { const e = THREE.MathUtils.degToRad(elDeg); toSun.set(Math.sin(az) * Math.cos(e), Math.sin(e), -Math.cos(az) * Math.cos(e)); U.sunPosition.value.copy(toSun);
    const k = THREE.MathUtils.clamp((elDeg + 1) / 11, 0, 1); sun.intensity = base.power * k * k; sun.color.copy(base.color).lerp(new THREE.Color('#ff7a40'), 1 - k);
    S.environmentIntensity = base.env * (.35 + .65 * k); };
  return { R, S, cam, sun, toSun, follow, aim, bloom, grade, setSun, U, render: (t = 0) => { grade.uniforms.t.value = t; C.render(); } };
}
