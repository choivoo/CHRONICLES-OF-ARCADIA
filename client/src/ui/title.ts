import { CLASS } from '../../../shared/data/classes/index.ts';
import { CLASSES } from '../../../shared/data/classes/index.ts';
import { G, connect, enter, leave, on, send, token } from '../net.ts';
import { play } from '../audio.ts';
import { $, btn, h, modal, portrait, root, sheetOf, toast } from './dom.ts';
/** 첫 화면: 접속, 캐릭터 선택·생성·삭제 */
const walkers = ['검사', '불꽃술사', '궁사'].map((_, i) => CLASSES[[0, 14, 27][i]]);
const el = h('main.title'); root.append(el); let pick = '', busy = false;
const layer = (n: string, s: number) => h('div.bgl', { style: `background-image:url(assets/bg/meadow_${n}.png);animation-duration:${s}s` });
const shell = (...kids: Parameters<typeof h>[2][]) => el.replaceChildren(h('div.bgs', layer('sky', 400), layer('far', 160), layer('mid', 80), layer('near', 44), h('div.parade', walkers.map((c, i) => portrait('char', `${c.id}_s${i + 2}`, 2, true)))), h('div.tbox', h('h1', h('small', 'CHRONICLES OF'), '아르카디아 연대기'), ...kids));
const status = () => h('p.net', { role: 'status' }, { off: '접속이 끊겼습니다', connecting: '서버에 연결하는 중…', on: '서버 연결됨', lost: '서버에 닿지 않습니다. 다시 시도하는 중…' }[G.status]);

function login() {
  const id = h('input', { type: 'text', placeholder: '아이디 (영문 소문자·숫자 4~20자)', autocomplete: 'username', autocapitalize: 'off', spellcheck: false, maxLength: 20, 'aria-label': '아이디' }) as HTMLInputElement; const pw = h('input', { type: 'password', placeholder: '비밀번호 (8자 이상)', autocomplete: 'current-password', maxLength: 72, 'aria-label': '비밀번호' }) as HTMLInputElement;
  const go = (t: string) => { if (G.status !== 'on') return toast('아직 서버에 연결되지 않았습니다', 'bad'); if (t === 'register') { if (!/^[a-z0-9_]{4,20}$/.test(id.value.toLowerCase())) return toast('아이디는 영문 소문자·숫자 4~20자입니다', 'bad'); if (pw.value.length < 8) return toast('비밀번호는 8자 이상이어야 합니다', 'bad'); } if (id.value && pw.value) send({ t, name: id.value.trim().toLowerCase(), pass: pw.value }); };
  shell(h('form.panel.login', { onsubmit: (e: Event) => { e.preventDefault(); go('login'); } }, id, pw, h('div.row', h('button.btn.gold', { type: 'submit' }, '모험 시작'), btn('새 계정', () => go('register')))), status()); el.querySelectorAll('.login .btn:not(.gold)').forEach(b => { (b as HTMLButtonElement).type = 'button'; });
}
function chars() {
  if (!G.chars.some(c => c.id === pick)) pick = G.chars[0]?.id ?? ''; const cur = G.chars.find(c => c.id === pick);
  shell(h('div.panel.chars', h('h2', '캐릭터 선택'), h('div.slots', G.chars.map(c => h('button.slot' + (c.id === pick ? '.on' : ''), { onclick: () => { if (pick === c.id) play1(); else { pick = c.id; chars(); } } }, portrait('char', sheetOf(c.cls, c.stage), 1.5, c.id === pick), h('b', c.name), h('small', `레벨 ${c.level}`), h('small', className(c.cls, c.stage)))), G.chars.length < 6 && h('button.slot.new', { onclick: create }, h('span', '＋'), h('b', '새 캐릭터'))),
    h('div.row', btn('이 캐릭터로 시작', play1, 'gold', cur ? null : '먼저 캐릭터를 만들어 주세요'), cur && btn('삭제', () => del(cur.id, cur.name), 'danger'), btn('로그아웃', () => leave(true)))), status());
}
export const className = (cls: string, stage: number) => CLASS[cls]?.stages[stage - 1]?.name ?? CLASS[cls]?.name ?? '';
const play1 = () => { if (pick && !busy) { busy = true; setTimeout(() => { busy = false; }, 1500); enter(pick); } };
function create() { const i = h('input', { type: 'text', maxLength: 10, placeholder: '한글·영문·숫자 2~10자', 'aria-label': '이름' }) as HTMLInputElement; modal('새 캐릭터', [h('div.row.center', portrait('char', 'novice', 2, true)), h('p', '누구나 이름 없는 모험가로 출발합니다. 레벨 10이 되면 60개의 길 가운데 하나를 고르고, 비전 30개의 길은 세상 어딘가에 숨어 있습니다.'), i], [['취소', null], ['만들기', () => { if (!/^[가-힣a-zA-Z0-9]{2,10}$/.test(i.value.trim())) { toast('이름은 한글·영문·숫자 2~10자입니다', 'bad'); return false; } send({ t: 'create', name: i.value.trim() }); }, 'gold']]); }
function del(id: string, name: string) { const i = h('input', { type: 'text', placeholder: name, 'aria-label': '이름 확인' }) as HTMLInputElement; modal('캐릭터 삭제', [h('p', `되돌릴 수 없습니다. 지우려면 「${name}」을(를) 그대로 입력하세요.`), i], [['취소', null], ['삭제', () => { if (i.value !== name) { toast('이름이 일치하지 않습니다', 'bad'); return false; } send({ t: 'delete', id, name }); }, 'danger']]); }

const show = (v: boolean) => { el.hidden = !v; $('ui').classList.toggle('ingame', !v); };
on('nosession', () => { show(true); login(); }); on('chars', () => { show(true); chars(); }); on('map', () => { busy = false; show(false); }); on('left', () => { show(true); shell(status()); play('meadow_town'); }); on('kicked', () => { show(true); shell(h('div.panel.login', h('p', '다른 곳에서 같은 캐릭터로 접속했습니다.'), btn('다시 접속', () => connect(), 'gold'))); });
on('net', () => { const n = el.querySelector('.net'); if (n) n.replaceWith(status()); });
export function begin() { show(true); shell(status()); play('meadow_town'); if (!token.get()) login(); connect(); }
