// cast.js — One Bad Day, film 1: the people of Anna Bågenholm's story, built on the shared rig (reels/why/look/people.js).
// Real people: none is a likeness. Each is told apart by clothing and colour, as the story needs (who is the skier, who is
// the rescuer, who is the doctor), never by caricature.
import { makePerson } from '/why/look/people.js';
export const CAST = {
  anna:      { skin: '#efc3a0', hair: 'long', hairCol: '#c9a46a', top: '#1f8a8a', topS: '#156a6a', legs: '#2a2f3a', boots: '#e8e8e8', hat: 'beanie', hatCol: '#e9e4d8' },
  marie:     { skin: '#e8b896', hair: 'bun', hairCol: '#5a3a24', top: '#6b4fa0', topS: '#53397f', legs: '#2a2f3a', boots: '#e8e8e8', hat: 'beanie', hatCol: '#2a2f3a' },
  torvind:   { skin: '#e2b08c', hair: 'short', hairCol: '#7a5a3a', top: '#e0a020', topS: '#b98014', legs: '#2a2f3a', boots: '#e8e8e8', hat: 'beanie', hatCol: '#1f3a6a' },
  mikalsen:  { skin: '#e0ae8a', hair: 'short', hairCol: '#9a9a9a', top: '#1f2a44', legs: '#1f2a44', boots: '#151515', glasses: true },
  rescuer1:  { skin: '#e8b896', hair: 'short', hairCol: '#3a2a20', top: '#d23a2a', bands: '#e8eef0', legs: '#1f1f24', boots: '#151515', hat: 'helmet', hatCol: '#f2f2f2' },
  rescuer2:  { skin: '#d9a07a', hair: 'short', hairCol: '#2a1a12', top: '#d23a2a', bands: '#e8eef0', legs: '#1f1f24', boots: '#151515', hat: 'helmet', hatCol: '#f2c400' },
  rescuer3:  { skin: '#efc3a0', hair: 'short', hairCol: '#b08850', top: '#d23a2a', bands: '#e8eef0', legs: '#1f1f24', boots: '#151515', hat: 'helmet', hatCol: '#f2f2f2' },
  gilbert:   { skin: '#e8b896', hair: 'short', hairCol: '#6a6a6a', top: '#3f7f6a', legs: '#3f7f6a', boots: '#e8e8e8', hat: 'surgical', hatCol: '#3f7f6a', mask: true },
  nurse1:    { skin: '#d9a07a', hair: 'bun', hairCol: '#2a1a12', top: '#4f7fa8', legs: '#4f7fa8', boots: '#e8e8e8', hat: 'surgical', hatCol: '#8fbfd8', mask: true },
  nurse2:    { skin: '#efc3a0', hair: 'short', hairCol: '#c9a46a', top: '#4f7fa8', legs: '#4f7fa8', boots: '#e8e8e8', hat: 'surgical', hatCol: '#8fbfd8', mask: true },
  surgeon2:  { skin: '#c98e6a', hair: 'short', hairCol: '#2a1a12', top: '#3f7f6a', legs: '#3f7f6a', boots: '#e8e8e8', hat: 'surgical', hatCol: '#3f7f6a', mask: true, glasses: true },
  annaDoctor:{ skin: '#efc3a0', hair: 'long', hairCol: '#c9a46a', top: '#f4f4f2', topS: '#7fa6c0', legs: '#3a4050', boots: '#2a2420' },
  annaGown:  { skin: '#efc3a0', hair: 'long', hairCol: '#c9a46a', top: '#a9cce0', legs: '#a9cce0', boots: '#a9cce0' },
};
export const person = name => { const P = makePerson('person', CAST[name]); P.userData.name = name; return P; };
