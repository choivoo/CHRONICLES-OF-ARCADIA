/** 부하 측정: 실제 서버 프로세스에 가짜가 아닌 WebSocket 접속 N개를 붙여 이동·공격시키고 스냅샷 간격과 CPU 를 잰다 */
import { readFileSync } from 'node:fs';
import { Bot, serve, stop, wait } from '../tests/bot.ts';
const N = +(process.argv[2] ?? 100), SEC = +(process.argv[3] ?? 15); const srv = await serve(18950, { TRUST_PROXY: '1' }); const tag = Date.now().toString(36).slice(-5);
const maps = ['m002', 'm003', 'm005', 'm012', 'm013', 'm015', 'm022', 'm023', 'm025', 'm032']; const bots: Bot[] = [];
for (let i = 0; i < N; i += 10) await Promise.all(Array.from({ length: Math.min(10, N - i) }, async (_, k) => { const n = i + k; const b = new Bot(18950, `10.0.${n >> 8}.${n & 255}`); await b.join(`load${tag}${n}`, `부하${tag.slice(-3)}${n}`); await b.dev({ level: 60, map: maps[n % maps.length] }); bots.push(b); }));
const cpu = () => { const f = readFileSync(`/proc/${srv.pid}/stat`, 'utf8').split(') ')[1].split(' '); return (+f[11] + +f[12]) * 10; }; const gaps: number[] = []; let bytes = 0;
bots.forEach(b => { let last = 0; b.ws.on('message', d => { bytes += (d as Buffer).length; const s = String(d); if (s.startsWith('{"n"') || s.startsWith('{"t":"s"')) { const t = performance.now(); if (last) gaps.push(t - last); last = t; } }); });
const c0 = cpu(), t0 = performance.now(); while (performance.now() - t0 < SEC * 1000) { bots.forEach((b, i) => { b.hold(1 + ((Math.floor(performance.now() / 1500) + i) % 2), 6); b.send({ t: 'a' }); }); await wait(200); }
const el = performance.now() - t0; gaps.sort((a, b) => a - b); const q = (p: number) => gaps[Math.floor(gaps.length * p)]?.toFixed(1);
console.log(JSON.stringify({ 접속: N, 측정초: +(el / 1000).toFixed(1), 서버CPU비율: +((cpu() - c0) / el * 100).toFixed(1) + '%', 스냅샷간격ms: { 중앙값: q(0.5), p95: q(0.95), p99: q(0.99) }, 접속당초당KB: +(bytes / N / el * 1000 / 1024).toFixed(1), 끊긴접속: bots.filter(b => b.closed).length }));
await stop(srv); process.exit(0);
