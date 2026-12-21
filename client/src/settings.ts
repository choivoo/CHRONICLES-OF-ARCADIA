import { emit } from './net.ts';
/** 기기마다 다른 설정이라 브라우저에만 저장한다 */
const small = matchMedia('(pointer: coarse)').matches;
export const conf = { sfx: 70, bgm: 45, effects: small ? 'mid' : 'high' as 'high' | 'mid' | 'low', shake: true, numbers: true, names: true, touch: 'auto' as 'auto' | 'on' | 'off', ui: 100, tracker: true };
const KEY = 'arcadia.settings'; try { Object.assign(conf, JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* 손상된 설정은 버린다 */ }
if (matchMedia('(prefers-reduced-motion: reduce)').matches && !localStorage.getItem(KEY)) { conf.effects = 'low'; conf.shake = false; }
export const setConf = <K extends keyof typeof conf>(k: K, v: (typeof conf)[K]) => { conf[k] = v; try { localStorage.setItem(KEY, JSON.stringify(conf)); } catch { /* 저장 불가 */ } emit('conf', k); };
export const touchOn = () => conf.touch === 'on' || (conf.touch === 'auto' && small);
