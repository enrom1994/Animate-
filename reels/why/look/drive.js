// drive.js — moving a rig along the mountain route, and the particles that go with it (Road Reasons ep. 2).
//   route(d) -> { p, yaw, pitch }   the route by distance d (m): the right lane down the 7% grade, the gore at d = 0, then the
//                                    ramp's centreline (look/mountain.js rampAt)
//   placeRig(R, d, { sink })         sets the rig on the route: the chord from its nose to its tail follows the bend
//   profile({ v, tEnter, tStop })    -> t => d: steady v downhill, through the gore at tEnter, a constant deceleration to a stop
//                                    at tStop (the gravel and the climb), held after
//   makeSmoke(S, { color, size, rise, life, rate }) -> update(t, sources(τ) -> [Vector3...], strength(τ))
// Particles are worked out from time alone (born on a fixed beat, each one's age gives its place), so any frame can be drawn
// on its own, in any order, as the renderer needs.
import * as THREE from 'three';
import { rampAt, roadY } from './mountain.js';
const LANE = 1.9;
export function route(d) {
  if (d < 0) return { p: new THREE.Vector3(d, roadY(d), LANE), yaw: 0, pitch: -Math.atan(.07) };
  const r = rampAt(d); return { p: r.p, yaw: r.yaw, pitch: r.pitch };
}
// nose and tail of the rig in its own frame (look/rig.js: nose ~ +9.8, trailer rear ~ -12.6)
const NOSE = 9.5, TAIL = -12.2;
export function placeRig(R, d, { sink = 0 } = {}) {
  const a = route(d + NOSE).p, b = route(d + TAIL).p, dir = a.clone().sub(b), len = dir.length(); dir.divideScalar(len);
  const mid = b.clone().addScaledVector(dir, -TAIL / (NOSE - TAIL) * len);   // the rig's origin sits between, in proportion
  R.group.position.copy(mid).add(new THREE.Vector3(0, -sink, 0));
  R.group.rotation.set(0, Math.atan2(-dir.z, dir.x), Math.asin(dir.y), 'YZX');
  R.setRoll(d, R._liftDown ? d : 0);
}
export const profile = ({ v = 20, tEnter, tStop }) => { const T = tStop - tEnter, a = v / T;
  return t => t < tEnter ? -v * (tEnter - t) : t < tStop ? v * (t - tEnter) - .5 * a * (t - tEnter) ** 2 : v * T / 2; };
// a soft round puff texture, drawn once
const puff = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const H = (k, s) => { const v = Math.sin(k * 12.9898 + s * 78.233) * 43758.5453; return v - Math.floor(v); };
export function makeSmoke(S, { color = '#d9d4cc', size = 1.2, grow = 2.2, rise = 1.1, life = 2.6, rate = 30, gravity = 0, spread = .6, max = 1200, opacity = .55 } = {}) {
  const pool = Array.from({ length: max }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; S.add(s); return s; });
  const step = 1 / rate;
  return (t, sources, strength = () => 1) => {
    let n = 0; const k0 = Math.ceil((t - life) / step), k1 = Math.floor(t / step);
    // newest first: if the pool runs out, it is the oldest puffs (far behind, nearly faded) that go undrawn
    for (let k = k1; k >= k0 && n < max; k--) { const tb = k * step, age = t - tb; if (age < 0) continue; const st = strength(tb); if (st <= .02) continue;
      const src = sources(tb); for (let j = 0; j < src.length && n < max; j++) { if (H(k, j) > st) continue;   // fewer puffs when weaker
        const sp = pool[n++], u = age / life, base = src[j];
        sp.position.set(base.x + (H(k, j + 9) - .5) * spread + (H(k, j + 3) - .5) * spread * age, base.y + rise * age - .5 * gravity * age * age, base.z + (H(k, j + 5) - .5) * spread * (1 + age));
        const sc = size * (1 + grow * u) * (.7 + .6 * H(k, j + 7)); sp.scale.set(sc, sc, 1);
        sp.material.opacity = opacity * (1 - u) * Math.min(1, age * 6); sp.visible = true; } }
    for (let i = n; i < max; i++) pool[i].visible = false; };
}
