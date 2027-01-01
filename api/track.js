// Vercel serverless function: "Leave your track" guestbook.
// Storage: Neon Postgres. The connection string is read ONLY from process.env.DATABASE_URL.
'use strict';
const crypto = require('crypto');

const CHOICES = ['here', 'interested', 'exploring'];
const ALLOWED_ORIGIN = /^https:\/\/(www\.)?fayedhammad\.online$|^https:\/\/[a-z0-9-]+\.vercel\.app$/;
const PER_IP_PER_DAY = 3;
const PER_HOUR_TOTAL = 60;

function cleanName(raw) {
  let n = String(raw == null ? '' : raw)
    .replace(/[\u0000-\u001f\u007f<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20);
  if (!n) return null;
  if (/(https?:|www\.|@|\.[a-z]{2,}(\/|$))/i.test(n)) return null; // no links or emails
  return n;
}

// Secret key for scrambling network addresses: TRACKS_SALT if set, otherwise the server's own DATABASE_URL.
// There is no constant fallback; without a secret the function refuses to run.
function hashKey() { return process.env.TRACKS_SALT || process.env.DATABASE_URL || ''; }

function clientHash(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = fwd || (req.socket && req.socket.remoteAddress) || 'unknown';
  return crypto.createHmac('sha256', hashKey()).update(ip).digest('hex');
}

function makeHandler(getSql) {
  let ready = null;
  async function ensure(sql) {
    if (!ready) {
      ready = (async () => {
        await sql`create table if not exists tracks (
          id bigserial primary key,
          created_at timestamptz not null default now(),
          choice text not null check (choice in ('here','interested','exploring')),
          name text check (name is null or char_length(name) between 1 and 20),
          approved boolean not null default false,
          ip_hash text not null
        )`;
        await sql`create index if not exists tracks_created_idx on tracks (created_at)`;
      })().catch((e) => { ready = null; throw e; });
    }
    return ready;
  }
  const count = async (sql) => (await sql`select count(*)::int as n from tracks`)[0].n;

  return async function handler(req, res) {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      const origin = req.headers.origin;
      const local = process.env.VERCEL_ENV !== 'production' && /^http:\/\/localhost(:\d+)?$/.test(origin || '');
      if (origin && !local && !ALLOWED_ORIGIN.test(origin)) { res.statusCode = 403; return res.end('{"error":"forbidden"}'); }
      const sql = getSql();
      if (!sql || !hashKey()) { res.statusCode = 503; return res.end('{"error":"unavailable"}'); }
      await ensure(sql);
      await sql`update tracks set ip_hash = '' where ip_hash <> '' and created_at < now() - interval '1 day'`; // network codes are only needed for the one-day limit

      if (req.method === 'GET') {
        const names = await sql`select name, choice from tracks where approved and name is not null order by created_at desc limit 12`;
        res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
        return res.end(JSON.stringify({ count: await count(sql), names }));
      }

      if (req.method === 'POST') {
        let body = req.body;
        if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
        if (!body || typeof body !== 'object') { res.statusCode = 400; return res.end('{"error":"bad request"}'); }
        if (String(body.hp || '') !== '') return res.end(JSON.stringify({ count: await count(sql) })); // honeypot: pretend it worked
        const choice = String(body.choice || '');
        if (!CHOICES.includes(choice)) { res.statusCode = 400; return res.end('{"error":"bad choice"}'); }
        const name = cleanName(body.name);
        const h = clientHash(req);
        const perIp = (await sql`select count(*)::int as n from tracks where ip_hash = ${h} and created_at > now() - interval '1 day'`)[0].n;
        if (perIp >= PER_IP_PER_DAY) { res.statusCode = 429; return res.end('{"error":"limit"}'); }
        const perHour = (await sql`select count(*)::int as n from tracks where created_at > now() - interval '1 hour'`)[0].n;
        if (perHour >= PER_HOUR_TOTAL) { res.statusCode = 429; return res.end('{"error":"busy"}'); }
        await sql`insert into tracks (choice, name, ip_hash) values (${choice}, ${name}, ${h})`;
        res.setHeader('Cache-Control', 'no-store');
        return res.end(JSON.stringify({ count: await count(sql) }));
      }

      res.statusCode = 405; res.setHeader('Allow', 'GET, POST');
      return res.end('{"error":"method"}');
    } catch (e) {
      res.statusCode = 500; // no details to the visitor
      return res.end('{"error":"server"}');
    }
  };
}

let cached = null;
function defaultSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!cached) cached = require('@neondatabase/serverless').neon(url);
  return cached;
}

module.exports = makeHandler(defaultSql);
module.exports.makeHandler = makeHandler;
module.exports.cleanName = cleanName;
