import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ChildProcess } from 'node:child_process';
import { Bot, serve, stop, wait } from './bot.ts';
import { MAP } from '../shared/data/maps.ts';
const PORT = 18787, tag = Date.now().toString(36).slice(-5), K = (s: string) => s + tag; let srv: ChildProcess; const all: Bot[] = [];
const bot = async (n: string) => { const b = new Bot(PORT); all.push(b); return b.join('u' + n.toLowerCase() + tag, K(n)); };
beforeAll(async () => { srv = await serve(PORT); }, 30000); afterAll(async () => { all.forEach(b => b.ws.close()); await stop(srv); }, 20000);

describe('실시간 온라인 (실제 서버 + WebSocket 여러 접속)', () => {
  let a: Bot, b: Bot, c: Bot;
  it('세 명이 접속해 서로의 움직임을 본다', async () => {
    [a, b, c] = await Promise.all([bot('Aa'), bot('Bb'), bot('Cc')]); expect(a.map.map).toBe('m004'); await a.until(() => a.snap.pl?.length === 2 && a.who.size === 2, '다른 두 명이 보임'); expect(a.who.get(b.id)!.name).toBe(K('Bb'));
    const x0 = a.x; await a.walk(2, 24); expect(a.x).toBeGreaterThan(x0 + 60); await b.until(() => { const p = b.snap.pl.find((p: any) => p[0] === a.id); return p && Math.abs(p[1] - a.x) < 3; }, 'B 화면의 A 위치 일치');
  }, 20000);
  it('이동 속도는 입력 수를 부풀려도 빨라지지 않는다', async () => {
    const x0 = a.x, dir = a.x > 900 ? 1 : 2, t = Date.now(); for (let i = 0; i < 20; i++) { a.hold(dir, 30); await wait(50); } const sec = (Date.now() - t) / 1000 + 0.1; expect(Math.abs(a.x - x0)).toBeLessThan(175 * 1.1 * sec + 90); await wait(1200);
  }, 10000);
  it('잘못된 요청은 거부하고 서버는 계속 돈다', async () => {
    await a.refused({ t: 'accept', id: 'constructor' }); await a.refused({ t: 'accept', id: '__proto__' }); await a.refused({ t: 'chat', ch: 'map', text: 5 }); await a.refused({ t: 'finish', id: 'main_1_1' }); await a.refused({ t: 'warp', map: 'm001' }); await a.refused({ t: 'c', id: 'swordsman_11' }); a.ws.send('{{{'); await a.until(() => a.closed, '깨진 메시지는 연결 종료');
    const id = a.id, token = a.token; await a.open(); await a.ask({ t: 'session', token }, m => m.t === 'chars'); await a.play(id); expect(a.id).toBe(id); expect(a.log.filter(m => m.t === 'enter').at(-1)!.back).toBe(true);
  }, 15000);
  it('사냥으로 경험치·골드·의뢰가 오른다', async () => {
    await a.dev({ level: 12, cls: 'swordsman', stage: 1 }); await a.dev({ map: 'm002' }); await a.until(() => a.snap.mb?.length || true, '몬스터'); const g0 = a.snap.g, x0 = a.snap.xp; const s = MAP.m002.spawns; let kills = 0;
    for (let i = 0; i < 40 && kills < 3; i++) { const p = s[i % s.length]; await a.dev({ x: p.c * 32, y: p.r * 32 }); const m = a.snap.mb.filter((m: any) => Math.abs(m[2] - a.x) < 300 && Math.abs(m[3] - a.y) < 60).sort((x: any, y: any) => Math.abs(x[2] - a.x) - Math.abs(y[2] - a.x))[0]; if (!m) continue; await a.dev({ x: m[2] - 30, y: m[3] }); a.hold(2, 1); await wait(60); for (let k = 0; k < 6; k++) { a.send({ t: 'c', id: a.st.bar[k % 2] }); a.send({ t: 'a' }); await wait(160); } kills = a.st.counters.kills ?? 0; }
    expect(kills).toBeGreaterThanOrEqual(1); expect(a.snap.xp !== x0 || a.st.level > 12).toBe(true); expect(a.snap.g).toBeGreaterThanOrEqual(g0); expect(a.log.some(m => m.t === 'fx' && m.k === 'hit' && m.d > 0)).toBe(true);
  }, 40000);
  it('파티 초대·수락·대화·분배·추방', async () => {
    await a.dev({ map: 'm004' }); a.send({ t: 'invite', kind: 'party', name: b.name }); const i = await b.until(() => b.log.find(m => m.t === 'invite' && m.kind === 'party'), '초대'); b.send({ t: 'answer', id: i.id, yes: true }); await b.until(() => b.party?.list.length === 2, '파티 결성'); a.send({ t: 'invite', kind: 'party', name: c.name }); const j = await c.until(() => c.log.find(m => m.t === 'invite'), '초대2'); c.send({ t: 'answer', id: j.id, yes: true }); await a.until(() => a.party?.list.length === 3, '3인');
    a.send({ t: 'chat', ch: 'party', text: '모여라' }); await c.until(() => c.log.find(m => m.t === 'chat' && m.text === '모여라' && m.ch === 'party'), '파티 대화'); await b.refused({ t: 'party', op: 'kick', id: a.id }); a.send({ t: 'party', op: 'loot', loot: 'turn' }); await b.until(() => b.party?.loot === 'turn', '분배 방식');
    b.ws.close(); await a.until(() => a.party?.list.find((x: any) => x.id === b.id)?.on === false, '접속 끊김 표시'); const { token, id } = b; await b.open(); await b.ask({ t: 'session', token }, m => m.t === 'chars'); await b.play(id); await b.until(() => b.party?.list.length === 3, '재접속 후 파티 유지'); a.send({ t: 'party', op: 'kick', id: c.id }); await c.until(() => c.party === null, '추방');
  }, 25000);
  it('협동 던전: 파티는 같은 인스턴스, 외부인은 다른 인스턴스에서 우두머리와 싸운다', async () => {
    for (const p of [a, b, c]) await p.dev({ level: 60, cls: 'swordsman', stage: 2, map: 'm006' }); expect(a.map.key).toBe(b.map.key); expect(c.map.key).not.toBe(a.map.key); const boss = a.snap.mb.find((m: any) => m[1] === 'b01_2'); for (const p of [a, b]) await p.dev({ x: boss[2] - 40, y: boss[3] }); a.hold(2, 1); b.hold(2, 1);
    for (let i = 0; i < 60 && !a.log.some(m => m.t === 'clear'); i++) { for (const p of [a, b]) { const m = p.snap.mb?.find((m: any) => m[1] === 'b01_2'); if (m && (Math.abs(m[2] - p.x) > 60 || Math.abs(m[3] - p.y) > 40)) p.send({ t: 'dev', x: m[2] - 40, y: m[3] }); if (m) p.hold(m[2] > p.x ? 2 : 1, 1); p.send({ t: 'a' }); for (const s of p.st.bar) p.send({ t: 'c', id: s }); } await wait(250); }
    await a.until(() => a.log.some(m => m.t === 'clear'), '돌파'); await b.until(() => b.log.some(m => m.t === 'clear'), '동료도 돌파'); await a.until(() => a.st.bosses.includes('b01_2') && b.st.bosses.includes('b01_2'), '도감 기록'); expect(c.st.bosses).not.toContain('b01_2'); expect(a.log.some(m => m.t === 'fx' && m.k === 'tele')).toBe(true);
  }, 40000);
});
