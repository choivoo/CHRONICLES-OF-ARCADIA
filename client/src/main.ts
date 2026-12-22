import { MAP } from '../../shared/data/maps.ts';
import { NPC } from '../../shared/data/world.ts';
import './style.css';
import { G, on } from './net.ts';
import { conf } from './settings.ts';
import { setManifest, start, world } from './game.ts';
import { begin } from './ui/title.ts';
import './ui/hud.ts';
import './ui/windows.ts';
import './ui/map.ts';

document.documentElement.style.setProperty('--ui', String(conf.ui / 100));
try {
  const [m] = await Promise.all([fetch('assets/manifest.json').then(r => { if (!r.ok) throw new Error('그림 목록을 받지 못했습니다'); return r.json(); }), document.fonts.load('11px Galmuri11', '가0'), document.fonts.load('bold 11px Galmuri11', '가0')]); setManifest(m); start(); on('ready', begin);
} catch (e) { console.error(e); const p = document.createElement('p'); p.className = 'fatal'; p.textContent = '게임 자료를 받지 못했습니다. 연결을 확인하고 새로 고쳐 주세요.'; document.body.append(p); }
/** 개발 서버에서만 시험 도구가 상태를 들여다볼 수 있다 */
on('enter', m => { if (m.dev) (globalThis as Record<string, unknown>).__arcadia = { G, world, npcs: () => MAP[G.map].npcs.map(n => ({ id: n.id, role: NPC[n.id].role, x: n.c * 32 + 16, y: n.r * 32 })) }; });
