import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer, type WebSocket } from 'ws';
import { Game, type Conn } from './game.ts';
import { MemoryStore, PgStore } from './store.ts';

const here = fileURLToPath(new URL('.', import.meta.url)); const find = (...c: string[]) => c.find(existsSync) ?? c[0];
const prod = process.env.NODE_ENV === 'production', dev = process.env.ARCADIA_DEV === '1' && !prod; const url = process.env.DATABASE_URL;
if (!url && !dev) { console.error('DATABASE_URL 이 필요합니다. (개발용 임시 저장소는 ARCADIA_DEV=1 로만 켤 수 있습니다)'); process.exit(1); }
const store = url ? new PgStore(url, readFileSync(find(join(here, 'schema.sql'), join(here, '../../server/schema.sql')), 'utf8')) : new MemoryStore();
const game = new Game(store, dev); await game.init();
const root = find(join(here, '../dist/client'), join(here, '../client')) + sep; const MIME: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };

const zipped = new Map<string, Buffer>();
const http = createServer((q, s) => {
  const path = decodeURIComponentSafe((q.url ?? '/').split('?')[0]); if (path === '/health') { s.writeHead(200, { 'content-type': 'application/json' }); return s.end(JSON.stringify({ ok: true, store: store.kind, online: game.online.length, rooms: game.world.rooms.size })); }
  let f = normalize(join(root, path === '/' ? 'index.html' : path)); if (!f.startsWith(root) || !existsSync(f) || !statSync(f).isFile()) { if (extname(path)) { s.writeHead(404); return s.end(); } f = join(root, 'index.html'); if (!existsSync(f)) { s.writeHead(404); return s.end('client not built'); } }
const st = statSync(f), ext = extname(f), tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`; const head: Record<string, string> = { 'content-type': MIME[ext] ?? 'application/octet-stream', etag: tag, 'cache-control': /-[\w-]{8}\.\w+$/.test(f) ? 'public,max-age=31536000,immutable' : 'no-cache', 'x-content-type-options': 'nosniff' };
  if (q.headers['if-none-match'] === tag) { s.writeHead(304, head); return s.end(); } // 휴대기기 데이터 절약: 바뀌지 않은 그림은 다시 보내지 않는다
  if (/\.(html|js|css|json|webmanifest)$/.test(f) && String(q.headers['accept-encoding'] ?? '').includes('gzip')) { let z = zipped.get(f + tag); if (!z) zipped.set(f + tag, z = gzipSync(readFileSync(f))); s.writeHead(200, { ...head, 'content-encoding': 'gzip', vary: 'accept-encoding' }); return s.end(z); }
  s.writeHead(200, head); createReadStream(f).pipe(s);
});
function decodeURIComponentSafe(p: string) { try { return decodeURIComponent(p); } catch { return '/'; } }

const wss = new WebSocketServer({ server: http, path: '/ws', maxPayload: 16384, perMessageDeflate: { threshold: 512, zlibDeflateOptions: { level: 1 } } });
const alive = new WeakMap<WebSocket, boolean>();
wss.on('connection', (ws, req) => {
  const ip = (process.env.TRUST_PROXY === '1' && String(req.headers['x-forwarded-for'] ?? '').split(',').at(-1)!.trim()) || req.socket.remoteAddress || '?';
  const c: Conn = { account: null, player: null, ip, send: m => { if (ws.readyState !== 1) return; if (ws.bufferedAmount > 1 << 20) return ws.terminate(); ws.send(JSON.stringify(m)); }, close: () => ws.close(4000) };
  let tokens = 120, last = Date.now(), chain: Promise<void> = Promise.resolve(); alive.set(ws, true); ws.on('pong', () => alive.set(ws, true)); ws.on('error', () => {});
  ws.on('message', raw => {
    const n = Date.now(); tokens = Math.min(120, tokens + (n - last) * 0.06); last = n; if (--tokens < 0) return ws.close(4008, 'rate'); let m; try { m = JSON.parse(String(raw)); } catch { return ws.close(4007); } if (!m || typeof m.t !== 'string') return;
    if (c.player) void game.message(c, m); else chain = chain.then(() => game.message(c, m)); // 로그인 단계는 순서대로 처리
  });
  ws.on('close', () => { chain = chain.then(() => game.disconnect(c)); });
});
let prev = performance.now(), acc = 0; const loop = setInterval(() => { const t = performance.now(); acc = Math.min(acc + t - prev, 250); prev = t; while (acc >= 1000 / 30) { acc -= 1000 / 30; try { game.tick(); } catch (e) { console.error('[틱 오류]', e); } } }, 8);
const save = setInterval(() => void game.flush().catch(() => {}), 10000);
const beat = setInterval(() => { for (const ws of wss.clients) { if (!alive.get(ws)) { ws.terminate(); continue; } alive.set(ws, false); ws.ping(); } }, 15000);
const port = +(process.env.PORT ?? 8787); http.listen(port, () => console.log(`아르카디아 서버 시작: 포트 ${port}, 저장소 ${store.kind}${dev ? ' (개발 모드)' : ''}`));
let ending = false; const end = async () => { if (ending) return; ending = true; clearInterval(loop); clearInterval(save); clearInterval(beat); for (const p of game.world.chars.values()) p.saveDirty = true; try { await game.flush(); } catch (e) { console.error(e); } for (const ws of wss.clients) ws.close(1001); await store.close(); process.exit(0); };
process.on('SIGTERM', end); process.on('SIGINT', end);
