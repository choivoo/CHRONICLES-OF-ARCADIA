import { CLASS, activeSkill } from '../../../shared/data/classes/index.ts';
import { ITEM } from '../../../shared/data/items.ts';
import { MAP } from '../../../shared/data/maps.ts';
import { BOSS } from '../../../shared/data/monsters.ts';
import { STATUS_NAME } from '../../../shared/data/skillkit.ts';
import { TERRITORIES } from '../../../shared/data/territories.ts';
import { TILE, IN } from '../../../shared/physics.ts';
import { expNeed } from '../../../shared/formulas.ts';
import { RES_MAX } from '../../../shared/resource.ts';
import { complete } from '../../../shared/rules.ts';
import type { StatusKind } from '../../../shared/types.ts';
import { G, on, send } from '../net.ts';
import { conf, touchOn } from '../settings.ts';
import { SKILL_KEYS, input } from '../input.ts';
import { sound } from '../audio.ts';
import { world } from '../game.ts';
import { guide, pin, tracked } from '../quests.ts';
import { $, bar, btn, buffText, closeTop, cmd, h, icon, iconOf, modal, num, open, root, sheetOf, toast, toggle } from './dom.ts';
import { className } from './title.ts';

const hud = h('div.hud'); root.prepend(hud); const card = h('div.card'), buffs = h('div.buffs'), boss = h('div.boss'), party = h('div.pframes'), mini = h('div.mini'), quests = h('div.track'), menu = h('nav.menu'), bars = h('div.skills'), exp = h('div.exp'), chat = h('div.chat'), prompt = h('div.prompt'), death = h('div.death'), net = h('div.lost'), banner = h('div.banner'), touch = h('div.touch'), vign = h('div.vign');
hud.append(vign, card, buffs, party, boss, mini, quests, menu, chat, prompt, bars, touch, exp, banner, death, net); death.hidden = net.hidden = true;

// ── 캐릭터 정보 ──────────────────────────────────────────
const face = h('button.face', { onclick: () => toggle('bag'), 'aria-label': '소지품' }), who = h('div.who'), hp = bar(0, 1, 'hp'), rs = bar(0, 1, 'rs'), gold = h('small.gold'); card.append(face, h('div.cv', who, hp, rs, gold)); const xp = bar(0, 1, 'xp'); exp.append(xp);
const setBar = (e: HTMLElement, v: number, max: number, t: string) => { (e.firstChild as HTMLElement).style.width = `${Math.max(0, Math.min(100, v / max * 100))}%`; const s = e.lastChild as HTMLElement; if (s.textContent !== t) s.textContent = t; };
let shown = '', resCls = '';
function vital() {
  const s = G.snap, m = G.me; if (!s || !m?.cls || !m.level) return; const k = `${m.cls}:${m.stage}:${m.level}`; if (k !== shown) { shown = k; face.replaceChildren(h('div.head', { style: `background-image:url(assets/char/${sheetOf(m.cls, m.stage)}.png)` })); who.replaceChildren(h('b', `Lv.${m.level} ${G.name}`), h('small', className(m.cls, m.stage))); }
  setBar(hp, s.hp, s.mx, `${num(s.hp)}${s.sh ? ` (+${num(s.sh)})` : ''} / ${num(s.mx)}`); hp.classList.toggle('low', s.hp / s.mx < 0.3); vign.classList.toggle('on', s.hp / s.mx < 0.25 && !G.dead); const c = CLASS[m.cls], r = c.resource, max = RES_MAX[r]; if (resCls !== r) { resCls = r; rs.className = `bar rs r-${r}`; }
  if (r === 'balance') { (rs.firstChild as HTMLElement).style.cssText = `left:${Math.min(50, 50 + s.rs[0] / 2)}%;width:${Math.abs(s.rs[0]) / 2}%`; rs.lastChild!.textContent = `${c.resourceName} ${Math.round(s.rs[0])}`; } else setBar(rs, r === 'blood' ? s.hp : s.rs[0], r === 'blood' ? s.mx : max, s.rs[1] ? (r === 'heat' ? '과열!' : '재장전 중') : `${c.resourceName} ${Math.floor(r === 'blood' ? s.hp / s.mx * 100 : s.rs[0])}${r === 'blood' ? '%' : ''}`);
  gold.textContent = `${num(s.g)} 골드`; const need = expNeed(m.level); setBar(xp, s.xp, need, need === Infinity ? '최고 레벨' : `경험치 ${(s.xp / need * 100).toFixed(2)}%`);
  const bk = [...s.bf, ...s.st].join(); if (buffs.dataset.k !== bk) { buffs.dataset.k = bk; buffs.replaceChildren(...s.bf.map(b => h('span', { title: buffText(b), onclick: () => toast(buffText(b)) }, icon('b_' + b, 24))), ...s.st.map(b => h('span.bad', STATUS_NAME[b as StatusKind]))); }
}

// ── 우두머리 ─────────────────────────────────────────────
function bosses() { const b = G.snap?.mb.find(m => BOSS[m[1]] && (m[6] < 1000 || Math.abs(m[2] - world.body.x) < 420)); boss.hidden = !b; if (!b) { boss.dataset.id = ''; return; } const d = BOSS[b[1]], n = d.phases.length, ph = Math.min(n, Math.floor((1 - b[6] / 1000) * n) + 1); const k = `${b[0]}:${ph}`; if (boss.dataset.id !== k) { boss.dataset.id = k; boss.replaceChildren(h('div.bn', h('b', d.name), h('small', d.title), h('em', `${ph}/${n} 국면`)), h('div.bar.bhp', h('i'), Array.from({ length: n - 1 }, (_, i) => h('u', { style: `left:${(i + 1) / n * 100}%` })), h('span')), h('div.bsh', h('i'))); } const hpv = boss.querySelector('.bhp') as HTMLElement; setBar(hpv, b[6], 1000, `${(b[6] / 10).toFixed(1)}%`); const sh = boss.querySelector('.bsh') as HTMLElement; sh.hidden = !b[11]; (sh.firstChild as HTMLElement).style.width = `${b[11] / 50 * 100}%`; }

// ── 기술 단축칸 ──────────────────────────────────────────
interface Slot { el: HTMLElement; cd: HTMLElement; id: string } let slots: Slot[] = []; let atk: HTMLElement | null = null, barKey = '';
const hold = (e: HTMLElement, down: () => void, up: () => void) => { e.addEventListener('pointerdown', v => { v.preventDefault(); e.setPointerCapture(v.pointerId); e.classList.add('on'); down(); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(k, () => { e.classList.remove('on'); up(); }); e.addEventListener('contextmenu', v => v.preventDefault()); return e; };
const best = (k: 'hp' | 'mp') => (G.me?.bag ?? []).filter(i => ITEM[i.def]?.use?.[k]).sort((a, b) => ITEM[b.def].use![k]! - ITEM[a.def].use![k]!); const stock = (k: 'hp' | 'mp') => best(k).reduce((a, i) => a + i.n, 0);
/** 잃은 만큼에 맞는 가장 작은 물약을 고른다 */
const drink = (k: 'hp' | 'mp') => { const l = best(k); if (!l.length) return toast(k === 'hp' ? '생명 물약이 없습니다. 상인에게 살 수 있습니다' : '기력 물약이 없습니다', 'bad'); const lost = k === 'hp' ? G.snap!.mx - G.snap!.hp : 1e9; if (k === 'hp' && lost <= 0) return; cmd('use', { uid: ([...l].reverse().find(i => ITEM[i.def].use![k]! >= lost) ?? l[0]).uid }); }; on('potion', drink);
function skillBar() {
  const m = G.me; if (!m?.bar || !m.bag) return; const t = touchOn(); const k = JSON.stringify([m.bar, t, m.cls, best('hp')[0]?.def, best('mp')[0]?.def]); if (k !== barKey) {
    barKey = k; hud.classList.toggle('t', t); slots = []; const mk = (i: number) => { const id = m.bar[i], s = id ? activeSkill(id) : undefined; const cd = h('span.cd'); const e = h('button.sk.s' + i, { 'aria-label': s ? s.name : '빈 칸', title: s ? `${s.name}\n${s.desc}` : '빈 칸' }, s && icon('k_' + s.vfx), cd, !t && h('kbd', SKILL_KEYS[i].slice(3))); if (s) hold(e, () => input.skills.add(i), () => input.skills.delete(i)); else e.addEventListener('click', () => open('skill')); slots.push({ el: e, cd, id: id ?? '' }); return e; }; const row = Array.from({ length: 8 }, (_, i) => mk(i));
    const pot = (q: 'hp' | 'mp', key: string) => h('button.sk.pot.' + q, { onclick: () => drink(q), 'aria-label': q === 'hp' ? '생명 물약' : '기력 물약' }, iconOf(best(q)[0]?.def ?? q + '_1'), h('b'), !t && h('kbd', key)); atk = h('button.sk.atk', { 'aria-label': '기본 공격' }, icon('w_' + CLASS[m.cls].weapon, t ? 48 : 32), !t && h('kbd', 'X')); hold(atk, () => { input.attack = true; }, () => { input.attack = false; });
    bars.replaceChildren(h('div.grid', row), atk, h('div.pots', pot('hp', '9'), pot('mp', '0'))); touch.replaceChildren(); if (t) pad();
  }
  for (const q of ['hp', 'mp'] as const) { const b = bars.querySelector(`.pot.${q} b`); if (b) b.textContent = String(stock(q)); }
}
function cooldowns() { const s = G.snap; if (!s) return; const gone = performance.now() - G.cdAt; for (const k of slots) { if (!k.id) continue; const left = (s.cd[k.id] ?? 0) - gone; const total = activeSkill(k.id)!.cooldown * 1000; if (left > 50) { k.cd.style.height = `${Math.min(100, left / total * 100)}%`; k.el.dataset.cd = left > 950 ? String(Math.ceil(left / 1000)) : (left / 1000).toFixed(1); } else if (k.el.dataset.cd) { k.cd.style.height = '0'; delete k.el.dataset.cd; k.el.classList.add('ready'); setTimeout(() => k.el.classList.remove('ready'), 260); } } }
setInterval(cooldowns, 60);

// ── 화면 조작 단추 ───────────────────────────────────────
function pad() {
  const knob = h('i'), p = h('div.pad', { 'aria-label': '이동' }, h('span.a.l', '◀'), h('span.a.r', '▶'), h('span.a.u', '▲'), h('span.a.d', '▼'), knob); let id = -1; const reset = () => { id = -1; input.touch &= IN.jump; knob.style.transform = ''; };
  const mv = (e: PointerEvent) => { if (e.pointerId !== id) return; const r = p.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left) / R - 1, y = (e.clientY - r.top) / R - 1; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; } knob.style.transform = `translate(${x * R * 0.5}px,${y * R * 0.5}px)`; const was = input.touch; let b = input.touch & IN.jump; if (d > 0.22) { if (x < -0.3) b |= IN.left; if (x > 0.3) b |= IN.right; if (y < -0.55) b |= IN.up; if (y > 0.55) b |= IN.down; } input.touch = b; if (b & IN.up && !(was & IN.up) && Math.abs(x) < 0.45 && world.near?.kind !== 'npc') world.interact(); };
  p.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; p.setPointerCapture(id); mv(e); }); p.addEventListener('pointermove', mv); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) p.addEventListener(k, reset); const j = hold(h('button.sk.jump', { 'aria-label': '점프' }, '점프'), () => { input.touch |= IN.jump; }, () => { input.touch &= ~IN.jump; }); touch.replaceChildren(p, j);
}
on('conf', () => { barKey = ''; skillBar(); minimap(); track(); document.documentElement.style.setProperty('--ui', String(conf.ui / 100)); });

// ── 작은 지도 ────────────────────────────────────────────
const cv = h('canvas', { width: 160, height: 72 }) as HTMLCanvasElement, base = document.createElement('canvas'); let mk = 1, ox = 0, oy = 0;
function minimap() {
  const m = MAP[G.map]; if (!m) return; mini.replaceChildren(h('button.mt', { onclick: () => toggle('map') }, h('b', m.name + (G.hard ? ' · 심연' : '')), h('small', `${TERRITORIES[m.territory - 1].name} · 권장 ${m.level[0]}~${m.level[1]}`)), cv); cv.onclick = () => { sound('ui'); toggle('map'); };
  const W = base.width = 160, H = base.height = 72; mk = Math.min(W / m.cols, H / m.rows); ox = (W - m.cols * mk) / 2; oy = H - m.rows * mk; const g = base.getContext('2d')!; g.clearRect(0, 0, W, H); g.fillStyle = '#7a6a9a'; m.ground.forEach((r, c) => { if (r < m.rows) g.fillRect(ox + c * mk, oy + r * mk, mk + 0.5, H); }); g.fillStyle = '#c0a8e0'; m.plats.forEach(p => g.fillRect(ox + p.c * mk, oy + p.r * mk, p.w * mk, 1.5)); g.fillStyle = '#8a7aa8'; m.ladders.forEach(l => g.fillRect(ox + l.c * mk + mk / 3, oy + l.r0 * mk, 1, (l.r1 - l.r0) * mk)); g.fillStyle = '#ffe060'; m.npcs.forEach(n => g.fillRect(ox + n.c * mk, oy + n.r * mk - 4, 3, 4)); for (const p of m.portals) { if (p.hidden && !G.me?.visited?.includes(p.to)) continue; g.fillStyle = '#d880ff'; g.fillRect(ox + p.c * mk, oy + p.r * mk - 6, 4, 6); }
}
function dots() { const s = G.snap, g = cv.getContext('2d')!; if (!s || !G.map) return; g.clearRect(0, 0, 160, 72); g.drawImage(base, 0, 0); const dot = (x: number, y: number, c: string, z = 2) => { g.fillStyle = c; g.fillRect(ox + x / TILE * mk - z / 2, oy + y / TILE * mk - z, z, z); }; for (const m of s.mb) dot(m[2], m[3], BOSS[m[1]] ? '#ff3050' : '#ff9080', BOSS[m[1]] ? 5 : 2); for (const p of s.pl) dot(p[1], p[2], G.party?.list.some(q => q.id === p[0]) ? '#60ff80' : '#a0c8ff', 3); dot(world.body.x, world.body.y, '#ffffff', 4); }

// ── 의뢰 추적 ────────────────────────────────────────────
function track() { quests.hidden = !conf.tracker; if (!G.me?.quests) return; const g = guide(); const l = tracked().slice(0, innerHeight < 500 ? 2 : 4); quests.replaceChildren(...(g ? [h('div.go', `▶ ${MAP[g.next].name}`, g.to !== g.next && h('small', ` → ${MAP[g.to].name}`))] : []), ...l.map(({ q, n }) => h('button.tq' + (complete(q, n) ? '.ok' : '') + (pin.get() === q.id ? '.pin' : ''), { onclick: () => open('quest', { id: q.id }) }, h('b', q.title.replace(/^제(\d+)장.*— /, '$1장 ')), complete(q, n) ? h('small', '보고할 수 있습니다') : q.objectives.map((o, i) => h('small', `${o.text} ${Math.min(n[i], o.count)}/${o.count}`))))); }

// ── 대화창 ───────────────────────────────────────────────
const CH: [string, string][] = [['map', '주변'], ['world', '전체'], ['party', '파티'], ['guild', '길드'], ['whisper', '귓속말']]; let ch = 'map', to = ''; const log = h('div.log.scroll', { 'aria-live': 'polite' }), field = h('input', { type: 'text', maxLength: 120, placeholder: '대화 (Enter)', 'aria-label': '대화 입력', enterKeyHint: 'send' }) as HTMLInputElement, chBtn = h('button.ch', { onclick: () => { ch = CH[(CH.findIndex(c => c[0] === ch) + 1) % CH.length][0]; label(); } }), fold = h('button.fold', { onclick: () => { chat.classList.toggle('open'); log.scrollTop = 1e6; }, 'aria-label': '대화창 펼치기' }, '대화');
const label = () => { chBtn.textContent = CH.find(c => c[0] === ch)![1]; chBtn.dataset.c = ch; field.placeholder = ch === 'whisper' ? (to ? `${to}님에게` : '/이름 할 말') : '대화 (Enter)'; }; const line = (c: string, ...k: (Node | string)[]) => { const low = log.scrollTop + log.clientHeight > log.scrollHeight - 24; log.append(h('p.c-' + c, ...k)); while (log.children.length > 100) log.firstChild!.remove(); if (low) log.scrollTop = 1e6; };
chat.append(fold, log, h('form.say', { onsubmit: (e: Event) => { e.preventDefault(); let t = field.value.trim(); if (!t) { field.blur(); chat.classList.remove('open'); return; } const w = /^\/(\S+)\s+(.+)$/.exec(t); if (w) { ch = 'whisper'; to = w[1]; t = w[2]; label(); } if (ch === 'whisper' && !to) return toast('/이름 할 말 형식으로 적어 주세요', 'bad'); send({ t: 'chat', ch, text: t, to: ch === 'whisper' ? to : undefined }); field.value = ''; field.blur(); } }, chBtn, field, h('button.btn', { type: 'submit' }, '전송'))); label();
on('chat', c => line(c.ch, h('button.nm', { onclick: () => person(c.from) }, c.ch === 'whisper' ? (c.to ? `→ ${c.to}` : `${c.from} →`) : `[${CH.find(x => x[0] === c.ch)?.[1]}] ${c.from}`), ' ' + c.text)); on('chatfocus', () => { chat.classList.add('open'); field.focus(); }); export const whisper = (n: string) => { ch = 'whisper'; to = n; label(); chat.classList.add('open'); field.focus(); };
field.addEventListener('keydown', e => { if (e.key === 'Escape') field.blur(); e.stopPropagation(); });
/** 다른 사람을 눌렀을 때 */
export const person = (name: string) => { if (name === G.name) return; const w = [...G.who.values()].find(q => q.name === name); modal(name, h('p', w ? `레벨 ${w.level} ${className(w.cls, w.stage)}${w.guild ? ` · ${w.guild}` : ''}` : '다른 곳에 있는 모험가입니다.'), [['닫기', null], ['귓속말', () => whisper(name)], ['파티 초대', () => cmd('invite', { kind: 'party', name })], ...(w ? [['교환', () => cmd('invite', { kind: 'trade', name })] as [string, () => void]] : []), ...(G.guild ? [['길드 초대', () => cmd('invite', { kind: 'guild', name })] as [string, () => void]] : []), ['친구 추가', () => cmd('friend', { name })]]); };

// ── 파티 ─────────────────────────────────────────────────
on('party', () => party.replaceChildren(...(G.party?.list.filter(p => p.id !== G.id) ?? []).map(p => h('button.pf' + (p.on ? '' : '.off') + (p.dead ? '.dead' : ''), { onclick: () => toggle('party') }, h('b', `${p.id === G.party!.leader ? '★' : ''}${p.name}`), h('small', `Lv.${p.level}${p.map !== G.map && p.map ? ' · ' + MAP[p.map].name : ''}`), bar(p.hp, p.mx, 'hp', p.on ? p.dead ? '쓰러짐' : '' : '접속 끊김')))));

// ── 메뉴 ─────────────────────────────────────────────────
export const MENU: [string, string, string][] = [['bag', '소지품', 'I'], ['skill', '기술', 'K'], ['class', '전직', 'U'], ['quest', '의뢰', 'L'], ['map', '지도', 'M'], ['party', '파티', 'P'], ['guild', '길드', 'G'], ['friend', '친구', 'T'], ['ach', '기록', 'Y'], ['help', '도움말', 'H'], ['conf', '설정', 'O']];
menu.append(h('button.mbtn', { onclick: () => menu.classList.toggle('open'), 'aria-label': '메뉴' }, '메뉴'), h('div.ml', MENU.map(([k, l, key]) => h('button', { onclick: () => { menu.classList.remove('open'); toggle(k); }, title: `${l} (${key})`, 'data-w': k }, l, h('kbd', key))))); on('win', k => toggle(k)); on('esc', () => { if (menu.classList.contains('open')) menu.classList.remove('open'); else if (document.activeElement === field) field.blur(); else if (!closeTop() && hud.classList.contains('t')) menu.classList.add('open'); });

// ── 알림 ─────────────────────────────────────────────────
on('near', n => prompt.replaceChildren(...(n ? [h('button.btn.gold', { onclick: () => world.interact() }, n.label, !touchOn() && h('kbd', '↑'))] : [])));
on('dead', () => { death.hidden = false; const f = G.me!.bag.some(i => i.def === 'feather'); death.replaceChildren(h('div.panel', h('h2', '쓰러졌습니다'), h('p', '경험치 3%와 장비 내구도를 조금 잃었습니다. 동료가 불사조 깃털이나 부활 기술로 일으켜 줄 수도 있습니다.' + (f && !G.party ? ' (깃털은 다른 사람만 쓸 수 있습니다)' : '')), btn('수도에서 다시 일어나기', () => cmd('respawn'), 'gold'))); });
on('s', s => { if (!s.dd && !death.hidden) { G.dead = false; death.hidden = true; } }); let btimer = 0; const say = (b: { title: string; text: string; kind: string }) => { clearTimeout(btimer); banner.replaceChildren(h('div.' + b.kind, h('b', b.title), h('small', b.text))); btimer = window.setTimeout(() => banner.replaceChildren(), 2600); }; on('banner', say); on('ult', n => say({ title: n, text: '', kind: 'ult' }));
on('map', m => { death.hidden = true; const d = MAP[m.map]; say({ title: d.name + (m.hard ? ' · 심연' : ''), text: `${TERRITORIES[d.territory - 1].name} · 권장 레벨 ${d.level[0]}~${d.level[1]}`, kind: 'place' }); minimap(); track(); }); on('msg', m => { toast(m.text, m.kind); line('sys', m.text); }); let nr = 0; on('nores', m => { if (performance.now() - nr > 1200) { nr = performance.now(); toast(m.text, 'bad'); } });
on('pick', p => line('sys', p.gold ? `${num(p.gold)}골드를 주웠습니다` : `${ITEM[p.def].name}${p.n > 1 ? ` ${p.n}개` : ''}을(를) 얻었습니다`)); on('pick', p => { if (p.def && ITEM[p.def].rarity >= 2) toast(`${ITEM[p.def].name} 획득!`, 'good'); });
on('ach', a => { say({ title: `업적: ${a.name}`, text: `${a.desc} · ${num(a.gold)}골드`, kind: 'level' }); sound('quest'); line('sys', `업적 「${a.name}」 달성`); }); on('qready', q => { toast(`「${q.title}」 목표를 모두 마쳤습니다`, 'good'); sound('quest'); }); on('clear', c => say({ title: '돌파!', text: c.name + (c.hard ? ' (심연)' : ''), kind: 'level' }));
on('secret', s => { sound('quest'); modal('숨은 이야기가 드러났습니다', [h('p', s.text), h('p.hint', `「${CLASS[s.cls].name}」의 흔적입니다. 의뢰 창에서 「비전」 이야기를 찾아보세요.`)], [['알겠다', null, 'gold']]); }); on('unlock', u => modal('비전 직업 해금', [h('p', CLASS[u.cls].lore), h('p', `이제 스승에게서 「${CLASS[u.cls].name}」의 입문 시험을 받을 수 있습니다.`)], [['확인', null, 'gold']])); on('lore', l => modal(l.title, h('p.lore', l.text), [['덮는다', null, 'gold']]));
on('invite', i => { sound('quest'); const name = { party: '파티', guild: `길드 「${i.guild}」`, trade: '교환' }[i.kind as 'party']; const shut = modal(`${name} 초대`, h('p', `${i.from}님이 ${name}에 초대했습니다.`), [['거절', () => cmd('answer', { id: i.id, yes: false })], ['수락', () => cmd('answer', { id: i.id, yes: true }), 'gold']]); setTimeout(shut, 29000); });
on('net', () => { const l = G.status === 'lost' || (G.status === 'connecting' && !!G.me); net.hidden = !l || !G.me; net.textContent = '연결이 끊겼습니다. 다시 잇는 중… (캐릭터는 서버에 안전하게 남아 있습니다)'; }); on('map', () => { net.hidden = true; }); on('hurt', () => { vign.classList.remove('hit'); void vign.offsetWidth; vign.classList.add('hit'); }); on('left', () => { shown = barKey = ''; log.replaceChildren(); party.replaceChildren(); });
on('s', () => { vital(); bosses(); }); let sc = 0; on('s', () => { if (++sc % 3 === 0) dots(); }); on('st', () => { skillBar(); track(); }); on('guide', track);
document.addEventListener('gesturestart', e => e.preventDefault()); void $;
