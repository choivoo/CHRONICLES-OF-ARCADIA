import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ChildProcess } from 'node:child_process';
import { Bot, serve, stop } from './bot.ts';
import { NPC } from '../shared/data/world.ts';
const PORT = 18788, tag = Date.now().toString(36).slice(-5), K = (s: string) => s + tag; let srv: ChildProcess; const all: Bot[] = [];
const ACH = 500; // 첫 교환 업적 보상
const bot = async (n: string) => { const b = new Bot(PORT); all.push(b); return b.join('u' + n.toLowerCase() + tag, K(n)); };
beforeAll(async () => { srv = await serve(PORT); }, 30000); afterAll(async () => { all.forEach(b => b.ws.close()); await stop(srv); }, 20000);

describe('경제·길드·저장 (실제 서버 + PostgreSQL)', () => {
  let a: Bot, c: Bot; beforeAll(async () => { [a, c] = await Promise.all([bot('Ee'), bot('Ff')]); }, 20000);
  it('교환: 잠금·확인 후에만 원자적으로 오간다', async () => {
    for (const p of [a, c]) { await p.dev({ map: 'm004', gold: 5000 }); } await a.dev({ item: 'mat_1_1', n: 10 }); a.send({ t: 'invite', kind: 'trade', name: c.name }); const i = await c.until(() => c.log.filter(m => m.t === 'invite' && m.kind === 'trade').at(-1), '교환 신청'); c.send({ t: 'answer', id: i.id, yes: true }); await a.until(() => a.trade, '교환창');
    const it0 = a.item('mat_1_1'), n0 = it0.n, ga = a.snap.g, gc = c.snap.g; await a.refused({ t: 'trade', op: 'offer', items: [[it0.uid, n0 + 1]], gold: 0 }); await a.refused({ t: 'trade', op: 'offer', items: [[it0.uid, -3]], gold: 0 }); await c.refused({ t: 'trade', op: 'offer', items: [], gold: -500 }); await a.refused({ t: 'sell', uid: it0.uid, n: 1 });
    a.send({ t: 'trade', op: 'offer', items: [[it0.uid, 4]], gold: 0 }); c.send({ t: 'trade', op: 'offer', items: [], gold: 700 }); await a.until(() => a.trade?.you.gold === 700, '제안 반영'); await a.refused({ t: 'trade', op: 'ok' }); a.send({ t: 'trade', op: 'lock' }); c.send({ t: 'trade', op: 'lock' }); await a.until(() => a.trade?.you.locked && a.trade?.me.locked, '잠금'); a.send({ t: 'trade', op: 'ok' }); c.send({ t: 'trade', op: 'ok' });
    await c.until(() => c.item('mat_1_1')?.n === 4, '물건 도착'); await a.until(() => a.item('mat_1_1')?.n === n0 - 4 && a.snap.g === ga + 700 + ACH && c.snap.g === gc - 700 + ACH, '정산');
  }, 25000);
  it('길드: 창설·가입·권한·창고·기부', async () => {
    const g = 'npc_1_6'; for (const p of [a, c]) { await p.dev({ gold: 20000, level: 60 }); await p.at(g); } await a.dev({ item: 'mat_1_2', n: 5 }); a.send({ t: 'guild', op: 'create', name: K('길드') }); await a.until(() => a.guild, '창설'); a.send({ t: 'invite', kind: 'guild', name: c.name }); const i = await c.until(() => c.log.filter(m => m.t === 'invite' && m.kind === 'guild').at(-1), '길드 초대'); c.send({ t: 'answer', id: i.id, yes: true }); await c.until(() => c.guild, '가입');
    a.send({ t: 'guild', op: 'put', uid: a.item('mat_1_2').uid, n: 5 }); const it = await c.until(() => c.guild?.storage[0], '길드 창고'); await c.refused({ t: 'guild', op: 'take', uid: it.uid, n: 5 }); await c.refused({ t: 'guild', op: 'notice', text: '점령' }); await c.refused({ t: 'guild', op: 'promote', id: c.id, rank: 'master' }); a.send({ t: 'guild', op: 'promote', id: c.id, rank: 'officer' }); await c.until(() => c.guild?.members[c.id].rank === 'officer', '승급'); c.send({ t: 'guild', op: 'take', uid: it.uid, n: 5 }); await c.until(() => c.item('mat_1_2')?.n >= 5, '출고');
    a.send({ t: 'guild', op: 'quest', id: 'guild_1' }); await a.until(() => a.guild?.quests.guild_1, '길드 의뢰'); c.send({ t: 'guild', op: 'donate', gold: 1000 }); await a.until(() => a.guild?.quests.guild_1.n[0] === 1000, '길드원 기부가 함께 집계'); a.send({ t: 'guild', op: 'quest', id: 'guild_1' }); await a.until(() => a.guild?.done.guild_1, '길드 의뢰 완수');
  }, 30000);
  it('전직 의뢰로 직업을 얻고 장비 제한이 적용된다', async () => {
    const d = await bot('Dd'); await d.dev({ level: 10 }); await d.at('npc_1_5'); d.send({ t: 'accept', id: 'adv_archer_1' }); await d.until(() => d.st.quests.adv_archer_1, '의뢰 수락'); d.send({ t: 'finish', id: 'adv_archer_1' }); await d.until(() => d.st.cls === 'archer' && d.st.stage === 1, '궁수 전직'); expect(d.st.equip.weapon).toBeUndefined(); await d.refused({ t: 'equip', uid: d.item('wp_sword_1').uid }); d.send({ t: 'equip', uid: d.item('wp_bow_2').uid }); await d.until(() => d.st.equip.weapon?.def === 'wp_bow_2', '활 장착'); await d.refused({ t: 'accept', id: 'adv_archer_2' }); await d.refused({ t: 'accept', id: 'hid_dragonslayer_1' });
    expect(NPC.npc_1_5.role).toBe('스승');
  }, 20000);
  it.skipIf(!process.env.DATABASE_URL)('PostgreSQL: 서버를 껐다 켜도 모두 남는다', async () => {
    const bag = a.st.bag, g = a.snap.g, lv = a.st.level, tok = a.token, id = a.id, cg = c.snap.g; await stop(srv); srv = await serve(PORT); const e = new Bot(PORT); all.push(e); await e.open(); await e.ask({ t: 'session', token: tok }, m => m.t === 'chars'); await e.play(id); expect(e.st.level).toBe(lv); expect(e.snap.g).toBe(g); expect(cg).toBeGreaterThan(0); expect(e.st.bag.map((i: any) => i.uid).sort()).toEqual(bag.map((i: any) => i.uid).sort()); await e.until(() => e.guild?.name === K('길드'), '길드 유지'); expect(Object.keys(e.guild!.members)).toHaveLength(2);
  }, 40000);
});
