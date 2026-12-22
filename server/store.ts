import pg from 'pg';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import type { CharState, GuildState } from './model.ts';
import type { ItemInst } from '../shared/types.ts';

export interface ItemRow extends ItemInst { place: string }
export interface Owned { id: string; items: ItemRow[] }
export interface CharRow { id: string; account: string; name: string; state: CharState; items: ItemRow[] }
export interface GuildRow { id: string; name: string; state: GuildState; items: ItemRow[] }
export interface SaveBatch { chars?: CharRow[]; guilds?: GuildRow[] }
export interface Store {
  init(): Promise<void>; close(): Promise<void>; readonly kind: string;
  createAccount(name: string, pass: string): Promise<string | null>; login(name: string, pass: string): Promise<string | null>;
  createSession(account: string): Promise<string>; session(token: string): Promise<string | null>;
  listChars(account: string): Promise<{ id: string; name: string; level: number; cls: string; stage: number }[]>;
  createChar(row: CharRow): Promise<boolean>; loadChar(account: string, id: string): Promise<CharRow | null>; deleteChar(account: string, id: string): Promise<boolean>;
  loadGuilds(): Promise<GuildRow[]>; deleteGuild(id: string): Promise<void>;
  /** 여러 소유자의 변경을 하나의 트랜잭션으로 저장한다 */ save(b: SaveBatch): Promise<void>;
}
const hashPass = (p: string) => { const s = randomBytes(16); return s.toString('hex') + ':' + scryptSync(p, s, 32).toString('hex'); };
const checkPass = (p: string, h: string) => { const [s, k] = h.split(':'); return timingSafeEqual(scryptSync(p, Buffer.from(s, 'hex'), 32), Buffer.from(k, 'hex')); };
const th = (t: string) => createHash('sha256').update(t).digest('hex');

export class PgStore implements Store {
  kind = 'postgresql'; private pool: pg.Pool;
  constructor(url: string, private schema: string) { this.pool = new pg.Pool({ connectionString: url, max: 8, ssl: /sslmode=require/.test(url) ? { rejectUnauthorized: process.env.PG_INSECURE_SSL !== '1' } : undefined }); this.pool.on('error', e => console.error('[db]', e.message)); }
  /** 여러 서버가 동시에 켜져도 표를 한 번만 만들도록 거래 잠금 안에서 실행한다 (여러 문장을 한 번에 보내면 한 거래로 묶인다) */
  async init() { await this.pool.query(`SELECT pg_advisory_xact_lock(727401);\n${this.schema}`); }
  async close() { await this.pool.end(); }
  async createAccount(name: string, pass: string) { const id = randomUUID(); const r = await this.pool.query('INSERT INTO accounts(id,name,pass) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [id, name, hashPass(pass)]); return r.rowCount ? id : null; }
  async login(name: string, pass: string) { const r = await this.pool.query('SELECT id,pass FROM accounts WHERE name=$1', [name]); return r.rows[0] && checkPass(pass, r.rows[0].pass) ? r.rows[0].id : null; }
  async createSession(a: string) { const t = randomBytes(24).toString('hex'); await this.pool.query("INSERT INTO sessions VALUES($1,$2,now()+interval '30 days')", [th(t), a]); await this.pool.query('DELETE FROM sessions WHERE expires_at<now()'); return t; }
  async session(t: string) { const r = await this.pool.query('SELECT account_id FROM sessions WHERE token_hash=$1 AND expires_at>now()', [th(t)]); return r.rows[0]?.account_id ?? null; }
  async listChars(a: string) { const r = await this.pool.query("SELECT id,name,level,cls,(state->>'stage')::int stage FROM characters WHERE account_id=$1 ORDER BY updated_at DESC", [a]); return r.rows; }
  async createChar(c: CharRow) { const db = await this.pool.connect(); try { await db.query('BEGIN'); const r = await db.query('INSERT INTO characters(id,account_id,name,level,cls,state) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING', [c.id, c.account, c.name, c.state.level, c.state.cls, JSON.stringify(c.state)]); if (r.rowCount) await this.putItems(db, [c]); await db.query('COMMIT'); return !!r.rowCount; } catch (e) { await db.query('ROLLBACK'); throw e; } finally { db.release(); } }
  async loadChar(a: string, id: string) { const r = await this.pool.query('SELECT * FROM characters WHERE id=$1 AND account_id=$2', [id, a]); if (!r.rows[0]) return null; return { id, account: a, name: r.rows[0].name, state: r.rows[0].state, items: await this.items(id) }; }
  private async items(owner: string): Promise<ItemRow[]> { return (await this.pool.query('SELECT uid,place,def,n,plus,dur FROM items WHERE owner=$1', [owner])).rows; }
  async deleteChar(a: string, id: string) { const db = await this.pool.connect(); try { await db.query('BEGIN'); const r = await db.query('DELETE FROM characters WHERE id=$1 AND account_id=$2', [id, a]); if (r.rowCount) await db.query('DELETE FROM items WHERE owner=$1', [id]); await db.query('COMMIT'); return !!r.rowCount; } catch (e) { await db.query('ROLLBACK'); throw e; } finally { db.release(); } }
  async loadGuilds() { const r = await this.pool.query('SELECT id,name,state FROM guilds'); return Promise.all(r.rows.map(async g => ({ ...g, items: await this.items(g.id) }))); }
  async deleteGuild(id: string) { await this.pool.query('DELETE FROM items WHERE owner=$1', [id]); await this.pool.query('DELETE FROM guilds WHERE id=$1', [id]); }
  private async putItems(db: pg.PoolClient, owners: Owned[]) {
    await db.query('DELETE FROM items WHERE owner = ANY($1::uuid[])', [owners.map(o => o.id)]);
    const rows = owners.flatMap(o => o.items.map(i => ({ ...i, owner: o.id }))); if (!rows.length) return;
    await db.query('INSERT INTO items(uid,owner,place,def,n,plus,dur) SELECT * FROM unnest($1::uuid[],$2::uuid[],$3::text[],$4::text[],$5::int[],$6::int[],$7::int[])', [rows.map(r => r.uid), rows.map(r => r.owner), rows.map(r => r.place), rows.map(r => r.def), rows.map(r => r.n), rows.map(r => r.plus), rows.map(r => r.dur)]);
  }
  async save(b: SaveBatch) {
    const db = await this.pool.connect();
    try { await db.query('BEGIN');
      for (const c of b.chars ?? []) await db.query('UPDATE characters SET level=$2,cls=$3,state=$4,updated_at=now() WHERE id=$1', [c.id, c.state.level, c.state.cls, JSON.stringify(c.state)]);
      for (const g of b.guilds ?? []) await db.query('INSERT INTO guilds(id,name,state) VALUES($1,$2,$3) ON CONFLICT(id) DO UPDATE SET state=$3,updated_at=now()', [g.id, g.name, JSON.stringify(g.state)]);
      await this.putItems(db, [...(b.chars ?? []), ...(b.guilds ?? [])]); await db.query('COMMIT');
    } catch (e) { await db.query('ROLLBACK'); throw e; } finally { db.release(); }
  }
}
/** 개발·단위 시험 전용. 서버를 끄면 모두 사라진다. */
export class MemoryStore implements Store {
  kind = 'memory'; acc = new Map<string, { id: string; pass: string }>(); ses = new Map<string, string>(); chars = new Map<string, string>(); guilds = new Map<string, string>();
  async init() {} async close() {}
  async createAccount(n: string, p: string) { if (this.acc.has(n)) return null; const id = randomUUID(); this.acc.set(n, { id, pass: hashPass(p) }); return id; }
  async login(n: string, p: string) { const a = this.acc.get(n); return a && checkPass(p, a.pass) ? a.id : null; }
  async createSession(a: string) { const t = randomBytes(24).toString('hex'); this.ses.set(th(t), a); return t; }
  async session(t: string) { return this.ses.get(th(t)) ?? null; }
  private all() { return [...this.chars.values()].map(s => JSON.parse(s) as CharRow); }
  async listChars(a: string) { return this.all().filter(c => c.account === a).map(c => ({ id: c.id, name: c.name, level: c.state.level, cls: c.state.cls, stage: c.state.stage })); }
  async createChar(c: CharRow) { if (this.all().some(x => x.name === c.name)) return false; this.chars.set(c.id, JSON.stringify(c)); return true; }
  async loadChar(a: string, id: string) { const s = this.chars.get(id); if (!s) return null; const c = JSON.parse(s) as CharRow; return c.account === a ? c : null; }
  async deleteChar(a: string, id: string) { const c = await this.loadChar(a, id); return !!c && this.chars.delete(id); }
  async loadGuilds() { return [...this.guilds.values()].map(s => JSON.parse(s) as GuildRow); }
  async deleteGuild(id: string) { this.guilds.delete(id); }
  async save(b: SaveBatch) {
    const ids = new Set([...(b.chars ?? []), ...(b.guilds ?? [])].map(o => o.id)); const seen = new Set<string>();
    for (const o of [...this.all(), ...(await this.loadGuilds())].filter(o => !ids.has(o.id)).concat(b.chars as never ?? [], b.guilds as never ?? [])) for (const i of o.items) { if (seen.has(i.uid)) throw new Error('아이템 uid 중복: ' + i.uid); seen.add(i.uid); }
    for (const c of b.chars ?? []) this.chars.set(c.id, JSON.stringify(c)); for (const g of b.guilds ?? []) this.guilds.set(g.id, JSON.stringify(g));
  }
}
