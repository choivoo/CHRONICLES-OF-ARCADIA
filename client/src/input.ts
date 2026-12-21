import { IN } from '../../shared/physics.ts';
import { emit, on } from './net.ts';
/** 건반과 화면 단추를 같은 비트로 모은다. e.code 를 쓰므로 한글 입력 상태에서도 동작한다 */
export const input = { keys: 0, touch: 0, attack: false, skills: new Set<number>(), get bits() { return this.keys | this.touch; } };
const MOVE: Record<string, number> = { ArrowLeft: IN.left, ArrowRight: IN.right, ArrowUp: IN.up, ArrowDown: IN.down, Space: IN.jump, KeyC: IN.jump, AltLeft: IN.jump };
export const SKILL_KEYS = ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyQ', 'KeyW', 'KeyE', 'KeyR'];
const WIN: Record<string, string> = { KeyI: 'bag', KeyK: 'skill', KeyL: 'quest', KeyM: 'map', KeyP: 'party', KeyG: 'guild', KeyU: 'class', KeyO: 'conf', KeyY: 'ach', KeyT: 'friend', KeyH: 'help' };
const typing = () => /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '');
const clear = () => { input.keys = input.touch = 0; input.attack = false; input.skills.clear(); };
addEventListener('blur', clear); document.addEventListener('visibilitychange', clear); on('map', () => { input.touch &= ~IN.up; });
document.addEventListener('focusin', () => { if (typing()) clear(); });
addEventListener('keydown', e => {
  if (e.code === 'Escape') { emit('esc'); return; } if (typing()) return; if (e.ctrlKey || e.metaKey) return;
  const m = MOVE[e.code]; if (m) { e.preventDefault(); input.keys |= m; if (m === IN.up && !e.repeat) emit('interact'); return; }
  if (e.code === 'KeyX' || e.code === 'KeyZ') { input.attack = true; return; }
  const k = SKILL_KEYS.indexOf(e.code), d = /^Digit([1-8])$/.exec(e.code); if (k >= 0 || d) { input.skills.add(d ? +d[1] - 1 : k); return; } if (e.repeat) return;
  if (e.code === 'Digit9') emit('potion', 'hp'); else if (e.code === 'Digit0') emit('potion', 'mp'); else if (e.code === 'Enter') { e.preventDefault(); emit('chatfocus'); } else if (WIN[e.code]) emit('win', WIN[e.code]);
});
addEventListener('keyup', e => { const m = MOVE[e.code]; if (m) { if (e.code === 'AltLeft') e.preventDefault(); input.keys &= ~m; } if (e.code === 'KeyX' || e.code === 'KeyZ') input.attack = false; const k = SKILL_KEYS.indexOf(e.code), d = /^Digit([1-8])$/.exec(e.code); if (k >= 0 || d) input.skills.delete(d ? +d[1] - 1 : k); });
