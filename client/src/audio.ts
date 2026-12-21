import { rng } from '../../shared/rng.ts';
import { conf } from './settings.ts';
import { on } from './net.ts';
/** 모든 소리는 실행 중에 합성한다. 외부 음원을 쓰지 않는다 */
let ac: AudioContext | null = null, sfx: GainNode, bgm: GainNode, noise: AudioBuffer;
const boot = () => {
  if (!ac) { ac = new AudioContext(); sfx = ac.createGain(); bgm = ac.createGain(); const comp = ac.createDynamicsCompressor(); sfx.connect(comp); bgm.connect(comp); comp.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; volume(); if (want) play(want); }
  if (ac.state === 'suspended' && !document.hidden) void ac.resume();
};
for (const e of ['pointerdown', 'keydown']) addEventListener(e, boot, { passive: true });
document.addEventListener('visibilitychange', () => { if (ac) void (document.hidden ? ac.suspend() : ac.resume()); });
const volume = () => { if (!ac) return; sfx.gain.value = (conf.sfx / 100) ** 1.5 * 0.5; bgm.gain.value = (conf.bgm / 100) ** 1.5 * 0.32; }; on('conf', volume);

function tone(f: number, to: number, dur: number, type: OscillatorType, vol: number, at = 0, out: AudioNode = sfx) { const a = ac!, t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02); }
function hiss(f: number, to: number, dur: number, vol: number, q = 1, at = 0, type: BiquadFilterType = 'bandpass', out: AudioNode = sfx) { const a = ac!, t = a.currentTime + at, s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.02); }
/** 속성마다 음색(기본 높이, 파형, 잡음 색)을 달리한다 */
const EL: Record<string, [number, OscillatorType, number]> = { steel: [880, 'triangle', 4200], fire: [150, 'sawtooth', 900], ice: [1500, 'sine', 6500], volt: [420, 'square', 5200], wind: [600, 'sine', 2400], earth: [90, 'triangle', 380], light: [1180, 'sine', 5000], dark: [130, 'sawtooth', 600], spirit: [700, 'sine', 1800], poison: [240, 'sine', 1200], blood: [180, 'triangle', 1400], arcane: [820, 'triangle', 3000], time: [1040, 'square', 2600], nature: [520, 'triangle', 2100], star: [1320, 'triangle', 5600], void: [70, 'square', 500] };
let last: Record<string, number> = {};
export function sound(name: string, el = 'steel', vol = 1) {
  if (!ac || ac.state !== 'running' || !conf.sfx) return; const n = performance.now(); if (n - (last[name] ?? 0) < 45) return; last[name] = n; const [f, w, h] = EL[el] ?? EL.steel, v = vol;
  switch (name) {
    case 'slash': case 'spin': case 'dash': hiss(h * 1.4, h * 0.4, 0.16, 0.5 * v, 1.2); tone(f, f * 0.6, 0.12, w, 0.12 * v); if (name === 'spin') hiss(h, h * 1.8, 0.2, 0.3 * v, 2, 0.08); break;
    case 'thrust': hiss(h * 0.8, h * 2, 0.1, 0.5 * v, 3); tone(f * 1.3, f * 0.8, 0.09, w, 0.12 * v); break;
    case 'slam': tone(120, 38, 0.32, 'triangle', 0.8 * v); hiss(h * 0.5, 80, 0.3, 0.5 * v, 0.7, 0, 'lowpass'); break;
    case 'leap': case 'blink': tone(f * 0.6, f * 1.8, 0.16, w, 0.2 * v); hiss(h * 0.5, h * 1.5, 0.15, 0.2 * v); break;
    case 'shot': case 'pierce': case 'homing': case 'fan': tone(f * 1.6, f * 0.5, 0.16, w, 0.22 * v); hiss(h, h * 0.5, 0.1, 0.25 * v, 2); break;
    case 'chain': case 'beam': tone(f * 2, f, name === 'beam' ? 0.4 : 0.22, 'sawtooth', 0.16 * v); hiss(h, h * 0.7, name === 'beam' ? 0.4 : 0.2, 0.3 * v, 4); break;
    case 'rain': case 'field': case 'trap': case 'pull': for (let i = 0; i < 4; i++) tone(f * (1 + i * 0.25), f * 0.7, 0.18, w, 0.12 * v, i * 0.07); hiss(h * 0.6, h * 0.3, 0.4, 0.2 * v); break;
    case 'nova': case 'boom': tone(200, 34, 0.45, 'triangle', 0.8 * v); hiss(h, 90, 0.45, 0.6 * v, 0.6, 0, 'lowpass'); break;
    case 'heal': case 'buff': case 'shield': case 'summon': case 'form': [1, 1.25, 1.5, 2].forEach((k, i) => tone(f * 0.7 * k, f * 0.7 * k, 0.22, 'triangle', 0.16 * v, i * 0.06)); break;
    case 'counter': case 'mark': tone(1400, 900, 0.16, 'square', 0.12 * v); hiss(5000, 3000, 0.12, 0.35 * v, 5); break;
    case 'hit': tone(210, 80, 0.09, 'square', 0.2 * v); hiss(1800, 500, 0.08, 0.4 * v, 0.8); break; case 'crit': tone(300, 70, 0.16, 'square', 0.3 * v); hiss(3400, 500, 0.15, 0.6 * v, 0.7); break;
    case 'hurt': tone(260, 90, 0.18, 'sawtooth', 0.28); hiss(700, 200, 0.14, 0.4); break; case 'jump': tone(280, 520, 0.11, 'square', 0.09); break; case 'land': hiss(400, 120, 0.08, 0.22, 0.8, 0, 'lowpass'); break;
    case 'coin': tone(990, 990, 0.06, 'square', 0.1); tone(1320, 1320, 0.14, 'square', 0.1, 0.06); break; case 'pick': tone(600, 900, 0.09, 'triangle', 0.2); break; case 'kill': tone(340, 60, 0.22, 'square', 0.16); break;
    case 'ui': tone(700, 760, 0.04, 'square', 0.07); break; case 'open': tone(480, 720, 0.07, 'triangle', 0.16); break; case 'bad': tone(200, 150, 0.14, 'square', 0.12); break; case 'portal': tone(200, 900, 0.4, 'sine', 0.25); hiss(600, 3000, 0.4, 0.2, 2); break;
    case 'warn': tone(660, 660, 0.09, 'square', 0.14); tone(660, 660, 0.09, 'square', 0.14, 0.14); break; case 'level': [523, 659, 784, 1047, 1319].forEach((k, i) => tone(k, k, 0.26, 'square', 0.13, i * 0.09)); break;
    case 'quest': [659, 784, 1047].forEach((k, i) => tone(k, k, 0.2, 'triangle', 0.24, i * 0.09)); break; case 'advance': [392, 523, 659, 784, 1047, 1319, 1568].forEach((k, i) => tone(k, k, 0.4, 'square', 0.12, i * 0.11)); break; case 'die': [440, 370, 311, 220].forEach((k, i) => tone(k, k * 0.97, 0.35, 'triangle', 0.25, i * 0.18)); break;
  }
}

// ── 배경음: 지역마다 음계·빠르기·진행이 다른 곡을 씨앗에서 만든다 ──
const SCALE: Record<string, number[]> = { meadow: [0, 2, 4, 7, 9], forest: [0, 2, 3, 7, 9], volcano: [0, 1, 4, 5, 7], bamboo: [0, 2, 5, 7, 9], snow: [0, 2, 4, 7, 11], desert: [0, 1, 4, 5, 8], swamp: [0, 2, 3, 6, 7], ruins: [0, 3, 5, 7, 10], sky: [0, 2, 4, 6, 9], abyss: [0, 1, 3, 6, 8], oblivion: [0, 2, 3, 7, 8], celestial: [0, 4, 5, 7, 11] };
const ROOT: Record<string, number> = { meadow: 60, forest: 57, volcano: 52, bamboo: 62, snow: 64, desert: 55, swamp: 53, ruins: 56, sky: 65, abyss: 49, oblivion: 54, celestial: 61 };
interface Song { step: number; len: number; lead: (number | null)[]; bass: number[]; pad: number[][]; drum: number; wave: OscillatorType }
function compose(key: string): Song {
  const [theme, mode] = key.split('_'); const r = rng('bgm:' + key), sc = SCALE[theme] ?? SCALE.meadow, root = ROOT[theme] ?? 60; const bars = 8, len = bars * 8; const deg = (d: number) => root + 12 * Math.floor(d / 5) + sc[((d % 5) + 5) % 5];
  const prog = Array.from({ length: bars }, (_, i) => i % 4 === 0 ? 0 : Math.floor(r() * 5)); const motif = Array.from({ length: 8 }, () => r() < (mode === 'town' ? 0.45 : 0.6) ? Math.floor(r() * 7) - 1 : null); if (motif[0] === null) motif[0] = 2;
  const lead = Array.from({ length: len }, (_, i) => { const bar = i >> 3, m = motif[i % 8]; if (bar % 4 === 3 && i % 8 > 4) return null; return m === null ? (r() < 0.08 ? deg(5 + prog[bar]) : null) : deg(5 + m + prog[bar] + (bar % 4 === 2 ? 2 : 0)); });
  return { step: mode === 'boss' ? 0.145 : mode === 'town' ? 0.27 : 0.21 + r() * 0.03, len, lead, bass: prog.map(p => deg(p) - 24), pad: prog.map(p => [deg(p), deg(p + 2), deg(p + 4)]), drum: mode === 'boss' ? 2 : mode === 'town' ? 0 : 1, wave: ['square', 'triangle'][Math.floor(r() * 2)] as OscillatorType };
}
let want = '', song: Song | null = null, pos = 0, next = 0, loop = 0; const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
export function play(key: string) {
  want = key; if (!ac) return; song = compose(key); pos = 0; next = ac.currentTime + 0.4; if (loop) return;
  loop = window.setInterval(() => { if (!song || !ac || ac.state !== 'running') return; if (!conf.bgm) { next = ac.currentTime + 0.2; return; } if (next < ac.currentTime - 1) next = ac.currentTime + 0.1; while (next < ac.currentTime + 0.35) { const s = song, i = pos % s.len, bar = i >> 3, b = i % 8, at = next - ac.currentTime; const n = s.lead[i]; if (n !== null) tone(hz(n), hz(n), s.step * 1.7, s.wave, s.wave === 'square' ? 0.11 : 0.24, at, bgm); if (b % (s.drum === 2 ? 2 : 4) === 0) tone(hz(s.bass[bar]), hz(s.bass[bar]), s.step * 2.6, 'triangle', 0.4, at, bgm); if (b === 0) for (const p of s.pad[bar]) tone(hz(p), hz(p), s.step * 7.5, 'sine', 0.09, at, bgm); else if (b % 2 === 1) { const p = s.pad[bar][(b >> 1) % 3]; tone(hz(p + 12), hz(p + 12), s.step, 'sine', 0.06, at, bgm); } if (s.drum) { if (b === 0 || (s.drum === 2 && b === 4)) tone(120, 45, 0.12, 'sine', 0.5, at, bgm); if (b === 4) hiss(1800, 900, 0.1, 0.2, 0.8, at, 'bandpass', bgm); if (b % 2) hiss(8000, 7000, 0.03, 0.09, 1, at, 'highpass', bgm); } pos++; next += s.step; } }, 100);
}
