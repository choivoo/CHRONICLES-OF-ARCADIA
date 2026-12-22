import type { ItemInst } from '../../../shared/types.ts';
import { ITEM, RARITY, RARITY_COLOR, SET_BONUS, SLOT_NAME } from '../../../shared/data/items.ts';
import { BUFF_NAME, TRAITS, WEAPON_NAME } from '../../../shared/data/skillkit.ts';
import { CLASS } from '../../../shared/data/classes/index.ts';
import { canEquip, plusMul } from '../../../shared/formulas.ts';
import { G, on, send } from '../net.ts';
import { manifest } from '../game.ts';
import { sound } from '../audio.ts';
import { josa } from '../../../shared/ko.ts';

type Kid = Node | string | number | false | null | undefined | Kid[];
type Props = Record<string, unknown>;
/** h('button.btn.on', {onclick}, '글자') — 글자는 언제나 텍스트로만 들어가므로 다른 사용자의 말이 HTML 로 해석되지 않는다 */
export function h(sel: string, props: Props | Kid = null, ...kids: Kid[]): HTMLElement {
  const [tag, ...cls] = sel.split('.'); const e = document.createElement(tag || 'div'); if (cls.length) e.className = cls.join(' ');
  if (props && typeof props === 'object' && !(props instanceof Node) && !Array.isArray(props)) for (const [k, v] of Object.entries(props)) { if (v === undefined || v === false || v === null) continue; if (k === 'onclick') e.addEventListener('click', ev => { sound('ui'); (v as (e: Event) => void)(ev); }); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener); else if (k === 'style') e.style.cssText = String(v); else if (k in e && k !== 'list') (e as unknown as Props)[k] = v; else e.setAttribute(k, String(v)); } else kids.unshift(props as Kid);
  const add = (c: Kid): void => { if (Array.isArray(c)) c.forEach(add); else if (c instanceof Node) e.append(c); else if (c !== null && c !== undefined && c !== false) e.append(josa(String(c))); }; kids.forEach(add); return e;
}
export const $ = (id: string) => document.getElementById(id)!;
export const num = (n: number) => Math.round(n).toLocaleString('ko-KR');
export const root = $('ui');
export const icon = (name: string, size = 32): HTMLElement => { const f = manifest.icons[name] ?? manifest.icons.dust ?? [0, 0]; const [W, H] = manifest.iconSize, k = size / 32; return h('i.ic', { style: `width:${size}px;height:${size}px;background-position:${-f[0] * k}px ${-f[1] * k}px;background-size:${W * k}px ${H * k}px` }); };
export const iconOf = (def: string, size = 32) => icon(ITEM[def]?.icon ?? 'm_dust', size);
export const sheetOf = (cls: string, stage: number) => cls === 'novice' ? 'novice' : `${cls}_s${Math.max(1, stage)}`;
/** 움직이는 캐릭터 그림. dir = char | npc */
export const portrait = (dir: string, id: string, k = 1, run = false) => h('div.por', { style: `width:${64 * k}px;height:${76 * k}px` }, h('div.spr' + (dir === 'npc' ? '.npc' : run ? '.run' : ''), { style: `background-image:url(assets/${dir}/${id}.png);transform:scale(${k})` }));
export const btn = (label: Kid, onclick: () => void, cls = '', off: string | null | boolean = null) => h('button.btn' + (cls ? '.' + cls : ''), { onclick: () => { if (off) { toast(typeof off === 'string' ? off : '지금은 할 수 없습니다', 'bad'); return; } onclick(); }, 'aria-disabled': off ? 'true' : undefined }, label);
export const cell = (i: { def: string; n?: number; plus?: number; dur?: number }, onclick?: () => void, sel = false) => { const d = ITEM[i.def]; return h('button.cell' + (sel ? '.sel' : ''), { onclick, title: d?.name, 'aria-label': d?.name, style: `--r:${RARITY_COLOR[d?.rarity ?? 0]}` }, iconOf(i.def), (i.n ?? 1) > 1 && h('b.n', i.n! > 9999 ? '9999+' : i.n), !!i.plus && h('b.p', '+' + i.plus), i.dur === 0 && h('b.x', '파손')); };
export const bar = (v: number, max: number, cls: string, text?: string) => h('div.bar.' + cls, h('i', { style: `width:${Math.max(0, Math.min(100, max ? v / max * 100 : 0))}%` }), h('span', text ?? `${num(v)} / ${num(max)}`));

const STAT: Record<string, string> = { atk: '공격력', def: '방어력', hp: '생명력', str: '힘', dex: '민첩', int: '지능', luk: '행운', vit: '체력' };
const statsOf = (def: string, plus = 0): Record<string, number> => { const d = ITEM[def], m = plusMul(plus); return Object.fromEntries(Object.entries({ atk: (d.atk ?? 0) * m, def: (d.def ?? 0) * m, hp: (d.hp ?? 0) * m, ...d.stats }).filter(([, v]) => v).map(([k, v]) => [k, Math.round(v as number)])); };
/** 물건 설명. 장비는 지금 착용한 것과 비교해 준다 */
export function itemInfo(def: string, inst?: Partial<ItemInst>): HTMLElement {
  const d = ITEM[def], me = G.me; const mine = statsOf(def, inst?.plus); const worn = d.slot && me?.equip?.[d.slot]; const old = worn && worn.uid !== inst?.uid ? statsOf(worn.def, worn.plus) : null; const why = d.type === 'equip' && me ? canEquip(me.cls, me.stage, me.level, def) : null;
  const kind = d.type === 'equip' ? `${SLOT_NAME[d.slot!]}${d.weapon ? ` · ${WEAPON_NAME[d.weapon]}` : d.armor && d.armor !== 'any' ? ` · ${{ heavy: '판금', light: '가죽', cloth: '비단' }[d.armor]}` : ''}` : d.type === 'use' ? '소모품' : '재료';
  return h('div.info', h('div.ih', iconOf(def, 48), h('div', h('b', { style: `color:${RARITY_COLOR[d.rarity]}` }, d.name + (inst?.plus ? ` +${inst.plus}` : '')), h('small', `${RARITY[d.rarity]} · ${kind} · 레벨 ${d.level}`))), d.type === 'equip' && h('ul.stats', [...new Set([...Object.keys(mine), ...Object.keys(old ?? {})])].map(k => { const v = mine[k] ?? 0, df = old ? v - (old[k] ?? 0) : 0; return h('li', h('span', STAT[k] ?? k), h('b', `+${num(v)}`), old && df !== 0 && h('em.' + (df > 0 ? 'up' : 'dn'), (df > 0 ? '▲' : '▼') + num(Math.abs(df)))); }), inst?.dur !== undefined && h('li', h('span', '내구도'), h('b' + (inst.dur < 20 ? '.bad' : ''), `${inst.dur} / 100`))),
    d.set && setInfo(d.set), d.classId && h('p.hint', `${CLASS[d.classId].name} 전용`), h('p', d.desc), why && h('p.bad', why), d.price > 0 && h('small', `판매가 ${num(Math.max(1, Math.floor(d.price * 0.25 * (1 + (inst?.plus ?? 0) * 0.2))))}골드`));
}
function setInfo(set: string) { const s = SET_BONUS(set), n = Object.values(G.me?.equip ?? {}).filter(i => i && i.dur > 0 && ITEM[i.def].set === set).length; const four = Object.entries(s.four).map(([k, v]) => TRAITS[k].text(String(v))).join(', '); return h('div.set', h('b', `${s.name} (${n}/5)`), h('p' + (n >= 2 ? '.good' : ''), `2부위: 생명력 +${num(s.two.hp)}`), h('p' + (n >= 4 ? '.good' : ''), `4부위: ${four}`), h('p' + (n >= 5 ? '.good' : ''), `5부위: 모든 피해 +${s.five.dmg}%`)); }
export const buffText = (b: string) => BUFF_NAME[b] ?? b;

// ── 알림과 확인창 ────────────────────────────────────────
const toasts = h('div.toasts', { role: 'status', 'aria-live': 'polite' }); root.append(toasts);
export function toast(text: string, kind = 'info') { const same = [...toasts.children].find(c => c.textContent === josa(text)); same?.remove(); const t = h('div.toast.' + kind, text); toasts.append(t); while (toasts.children.length > 4) toasts.firstChild!.remove(); if (kind === 'bad') sound('bad'); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3600); }
export function modal(title: string, body: Kid, actions: [string, (() => void | boolean) | null, string?][]) { const close = () => m.remove(); const m = h('div.modal', { role: 'dialog', 'aria-label': title }, h('div.panel', h('h3', title), h('div.mb', body), h('div.row.end', actions.map(([l, f, c]) => btn(l, () => { if (f?.() !== false) close(); }, c ?? ''))))); root.append(m); (m.querySelector('input') as HTMLInputElement | null)?.focus(); return close; }
export const confirm = (title: string, text: Kid, yes: () => void, label = '확인', danger = false) => modal(title, h('p', text), [['취소', null], [label, yes, danger ? 'danger' : 'gold']]);
export function askNumber(title: string, max: number, f: (n: number) => void, label = '확인') { if (max <= 1) return f(1); const i = h('input', { type: 'number', min: 1, max, value: String(max), inputMode: 'numeric' }) as HTMLInputElement; modal(title, h('div.row', i, h('span', `/ ${num(max)}`)), [['취소', null], [label, () => { const n = Math.floor(+i.value); if (!(n >= 1 && n <= max)) { toast('수량이 올바르지 않습니다', 'bad'); return false; } f(n); }, 'gold']]); }

// ── 창 관리 ──────────────────────────────────────────────
export interface Win { title: string; events?: string[]; wide?: boolean; render: (arg: any) => Kid; closed?: () => void }
const defs = new Map<string, Win>(), opened = new Map<string, { el: HTMLElement; body: HTMLElement; arg: any; late: boolean }>(); const layer = h('div.wins'); root.append(layer);
export const defWin = (name: string, w: Win) => { defs.set(name, w); for (const e of w.events ?? ['st']) on(e, () => refresh(name)); };
export const isOpen = (n: string) => opened.has(n);
export function open(name: string, arg?: unknown) {
  const w = defs.get(name); if (!w || !G.me?.d) return; const was = opened.get(name); if (was) { was.arg = arg; paint(name); layer.append(was.el); return; } if (innerWidth < 1180) closeAll(); sound('open');
  const body = h('div.body'); const el = h('section.win.panel.w-' + name + (w.wide ? '.wide' : ''), { role: 'dialog', 'aria-label': w.title }, h('header', h('h2', w.title), h('button.x', { onclick: () => close(name), 'aria-label': '닫기' }, '✕')), body); opened.set(name, { el, body, arg, late: false }); layer.append(el); layer.classList.toggle('two', opened.size > 1); drag(el); paint(name);
}
export function close(name: string) { const o = opened.get(name); if (!o) return; o.el.remove(); opened.delete(name); layer.classList.toggle('two', opened.size > 1); defs.get(name)!.closed?.(); }
export const closeAll = () => [...opened.keys()].forEach(close); export const toggle = (n: string, arg?: unknown) => isOpen(n) ? close(n) : open(n, arg);
export const closeTop = () => { const m = root.querySelector('.modal:last-of-type'); if (m) { m.remove(); return true; } const k = [...opened.keys()].at(-1); if (k) close(k); return !!k; };
export function refresh(name: string) { const o = opened.get(name); if (!o || o.late) return; o.late = true; requestAnimationFrame(() => { o.late = false; if (opened.get(name) === o) paint(name); }); }
/** 내용만 다시 그리고 스크롤 위치는 지킨다. 글자를 입력하는 중이면 손대지 않는다 */
function paint(name: string) { const o = opened.get(name)!; const a = document.activeElement; if (a && o.body.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) { a.addEventListener('blur', () => setTimeout(() => refresh(name), 120), { once: true }); return; } const at = [...o.body.querySelectorAll('.scroll')].map(s => s.scrollTop); const k = defs.get(name)!.render(o.arg); o.body.replaceChildren(...[k].flat(9).filter((x): x is Node => x instanceof Node)); [...o.body.querySelectorAll('.scroll')].forEach((s, i) => { s.scrollTop = at[i] ?? 0; }); }
function drag(el: HTMLElement) { const hd = el.querySelector('header')!; hd.addEventListener('pointerdown', e => { if ((e.target as HTMLElement).closest('button') || innerWidth < 900) return; const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; hd.setPointerCapture(e.pointerId); const mv = (q: PointerEvent) => { el.style.cssText = `position:absolute;margin:0;left:${Math.max(0, Math.min(innerWidth - 80, q.clientX - dx))}px;top:${Math.max(0, Math.min(innerHeight - 40, q.clientY - dy))}px`; }; hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', () => hd.removeEventListener('pointermove', mv), { once: true }); }); }
export const tabs = (list: [string, string][], cur: string, set: (k: string) => void) => h('nav.tabs', { role: 'tablist' }, list.map(([k, l]) => h('button' + (k === cur ? '.on' : ''), { role: 'tab', 'aria-selected': k === cur ? 'true' : 'false', onclick: () => set(k) }, l)));
export const cmd = (t: string, m: Record<string, unknown> = {}) => send({ t, ...m });
