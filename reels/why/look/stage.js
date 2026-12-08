// stage.js — the Why channel's outdoor set, shared by every film: a real sky (HDRI) with a matching sun and soft shadows, grass,
// a two-lane asphalt road along x (centre z = 0, lanes at z = ±1.9), its lines. The camera is set like the toon films':
// { look: [x, y, z], L (distance), down (tilt, radians), F (px focal length at 1920 tall), yaw (turn about y) }.
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
const ENV = '/why/assets/env/';
export async function makeStage({ W = 1080, H = 1920, sunPos = [40, 34, 30], skyTurn = 2.2, sky: skyName = 'sky_partly_cloudy_2k.hdr', ground = true, sunColor = '#fff3dc', sunPower = 3.2, skyGradient = null } = {}) {
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
  R.setSize(W, H, false); R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = THREE.SRGBColorSpace;
  document.getElementById('stage').appendChild(R.domElement);
  const S = new THREE.Scene();
  const sky = await new RGBELoader().loadAsync(skyName.startsWith('/') ? skyName : ENV + skyName); sky.mapping = THREE.EquirectangularReflectionMapping;
  S.background = sky; S.environment = sky; S.backgroundRotation.y = S.environmentRotation.y = skyTurn;
  // skyGradient: [[stop, colour], ...] top to bottom: a painted sky for what the camera sees (golden hour), the HDRI still lights
  if (skyGradient) { const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, 512);
    for (const [o, col] of skyGradient) gr.addColorStop(o, col); x.fillStyle = gr; x.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; S.background = t; }
  const sun = new THREE.DirectionalLight(sunColor, sunPower); sun.position.set(...sunPos); sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 160 }); sun.shadow.bias = -.0003; sun.shadow.normalBias = .03;
  S.add(sun, sun.target);
  // the flat set (grass, a straight road); a film with its own ground (look/mountain.js) passes ground: false
  if (ground) {
  const TL = new THREE.TextureLoader(), tex = (n, rep, srgb) => { const t = TL.load(ENV + n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshStandardMaterial({ color: '#a8d07a', map: tex('sparse_grass_diffuse_1k.jpg', [200, 200], true), normalMap: tex('sparse_grass_nor_gl_1k.jpg', [200, 200]), roughnessMap: tex('sparse_grass_rough_1k.jpg', [200, 200]) }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -.03; grass.receiveShadow = true; S.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(800, 8.6), new THREE.MeshStandardMaterial({ map: tex('asphalt_02_diffuse_1k.jpg', [200, 2.2], true), normalMap: tex('asphalt_02_nor_gl_1k.jpg', [200, 2.2]), roughnessMap: tex('asphalt_02_rough_1k.jpg', [200, 2.2]) }));
  road.rotation.x = -Math.PI / 2; road.receiveShadow = true; S.add(road);
  const paint = new THREE.MeshStandardMaterial({ color: '#efece2', roughness: .6 });
  const strip = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), paint); m.rotation.x = -Math.PI / 2; m.position.set(x, .004, z); m.receiveShadow = true; S.add(m); };
  strip(800, .15, 0, 3.95); strip(800, .15, 0, -3.95); for (let x = -400; x < 400; x += 12) strip(3, .13, x, 0);
  }
  const cam = new THREE.PerspectiveCamera(40, W / H, .1, 4000);
  // F is a focal length in px of this frame's height (so a 1080 x 1920 film is unchanged)
  // aim: the camera at look + L·(cos(down)·sin(yaw), sin(down), cos(down)·cos(yaw)); F gives the vertical field of view
  const aim = C => { const cd = Math.cos(C.down);
    cam.position.set(C.look[0] + C.L * cd * Math.sin(C.yaw), C.look[1] + C.L * Math.sin(C.down), C.look[2] + C.L * cd * Math.cos(C.yaw));
    cam.fov = 2 * Math.atan(H / 2 / C.F) * 180 / Math.PI; cam.updateProjectionMatrix(); cam.lookAt(...C.look); };
  // the sun's shadow box follows a point (the subject), so shadows stay sharp wherever the truck is
  const follow = ([x, y, z]) => { sun.position.set(x + sunPos[0], y + sunPos[1], z + sunPos[2]);   // relative to the subject's height too (mountain roads)
    sun.target.position.set(x, y, z); sun.target.updateMatrixWorld(); };
  // screen position (px, 1080 × 1920) of a world point, for labels pinned to the scene
  const toScreen = (p) => { const v = new THREE.Vector3(...p).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };
  return { R, S, cam, sun, aim, follow, toScreen, render: () => R.render(S, cam) };
}
