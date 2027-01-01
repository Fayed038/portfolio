// Vercel serverless function: "Leave your track" guestbook.
// Storage: Neon Postgres. The connection string is read ONLY from process.env.DATABASE_URL.
'use strict';
const crypto = require('crypto');

const CHOICES = ['here', 'interested', 'exploring'];
const ALLOWED_ORIGIN = /^https:\/\/(www\.)?fayedhammad\.online$|^https:\/\/[a-z0-9-]+\.vercel\.app$/;
const PER_IP_PER_DAY = 3;
const PER_HOUR_TOTAL = 60;
const VISITS_PER_IP_PER_HOUR = 30;
const VISITS_PER_HOUR_TOTAL = 1500;
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|uptime|checkly|curl|wget|python|node|axios|fetch|playwright|puppeteer|selenium|vercel|facebookexternalhit|whatsapp|telegram|discord|slack|twitter/i;

// ---- names go public straight away, so refuse obvious abuse (English, Bangla script and Banglish) ----
const STRONG = [ // matched inside the name with spaces and symbols removed
  'fuck', 'shit', 'bitch', 'cunt', 'nigg', 'faggot', 'whore', 'slut', 'bastard', 'asshole', 'dickhead', 'motherfuck', 'wanker', 'retard',
  'bokachoda', 'bokachuda', 'madarchod', 'madarchud', 'behenchod', 'bhenchod', 'bhosdi', 'chutiya', 'haramzada', 'haramjada', 'khanki', 'khankir', 'magirchele', 'magirpola',
  '\u09ae\u09be\u09a6\u09be\u09b0\u099a\u09cb\u09a6', '\u0996\u09be\u09a8\u0995\u09bf', '\u09b9\u09be\u09b0\u09be\u09ae\u099c\u09be\u09a6\u09be', '\u09ac\u09cb\u0995\u09be\u099a\u09cb\u09a6\u09be'
];
const WORDS = new Set([ // matched only as whole words
  'ass', 'arse', 'dick', 'cock', 'pussy', 'piss', 'porn', 'rape', 'rapist', 'nazi', 'hitler', 'twat', 'slag', 'tits',
  'magi', 'magir', 'chod', 'chodna', 'chodon', 'chudi', 'chuda', 'choda', 'chudbo', 'gandu', 'gaand', 'lund', 'lura', 'loda', 'baal', 'baler', 'baaler',
  'bessha', 'beshya', 'harami', 'shala', 'shalar', 'kutta', 'kuttar', 'kuttarbaccha', 'shuor', 'shuorer', 'shuar', 'bhosdike', 'chutia',
  '\u09ae\u09be\u0997\u09bf', '\u099a\u09cb\u09a6', '\u099a\u09c1\u09a6', '\u09b9\u09be\u09b0\u09be\u09ae\u09bf', '\u0995\u09c1\u09a4\u09cd\u09a4\u09be', '\u09b6\u09c1\u09af\u09bc\u09cb\u09b0', '\u09ac\u09c7\u09b6\u09cd\u09af\u09be', '\u0997\u09be\u09a8\u09cd\u09a1\u09c1', '\u09ac\u09be\u09b2\u09c7\u09b0'
]);
const prep = (t) => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
STRONG.forEach((w, i) => { STRONG[i] = prep(w); });
const WORDS_N = new Set([...WORDS].map(prep));
const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's', '!': 'i', '+': 't' };
const squash = (t) => t.replace(/(.)\1+/gu, '$1');

function isAbusive(name) {
  const latin = prep(name).replace(/[01345 7@$!+]/g, (c) => (c === ' ' ? ' ' : LEET[c] || c));
  const tokens = latin.split(/[^\p{L}\p{M}]+/u).filter(Boolean);
  const joined = tokens.join('');
  const forms = new Set([joined, squash(joined)]);
  for (const f of forms) for (const w of STRONG) if (f.includes(w) || f.includes(squash(w))) return true;
  for (const t of tokens) if (WORDS_N.has(t) || WORDS_N.has(squash(t))) return true;
  return false;
}

// Returns { name } (string or null) or { bad: true } when the name must be refused.
function checkName(raw) {
  const text = String(raw == null ? '' : raw).slice(0, 200);
  const n = text
    .replace(/[^\p{L}\p{M}\p{N} ._'\u2019-]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 20);
  if (!n) return { name: null };
  if (/(https?:|www\.|@|\.[a-z]{2,}(\/|$))/i.test(text.slice(0, 60))) return { bad: true }; // links and emails
  if ((n.match(/\d/g) || []).length >= 6) return { bad: true };                              // phone numbers
  if (isAbusive(n) || isAbusive(text.slice(0, 40))) return { bad: true };
  return { name: n };
}

// Secret key for scrambling network addresses: TRACKS_SALT if set, otherwise the server's own DATABASE_URL.
// There is no constant fallback; without a secret the function refuses to run.
function hashKey() { return process.env.TRACKS_SALT || process.env.DATABASE_URL || ''; }

function clientHash(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  const ip = fwd || (req.socket && req.socket.remoteAddress) || 'unknown';
  return crypto.createHmac('sha256', hashKey()).update(ip).digest('hex');
}

// ---- abuse log and optional e-mail alert (needs RESEND_API_KEY and ALERT_EMAIL; silent when they are not set) ----
const ALERT_AT = { limit: 10, busy: 1, name: 5, origin: 15, flood: 1 };
const ALERT_TEXT = {
  limit: 'Several people hit the daily track limit from the same networks. Possible spam or a script.',
  busy: 'The guestbook hit its hourly cap of 60 tracks. Probably a flood of fake taps.',
  name: 'Many names were refused for abusive words, links, emails or phone numbers.',
  origin: 'Requests from other websites were blocked. Someone may be trying to use the guestbook from outside.',
  flood: 'The visit counter hit its flood limit. Probably bots hammering the site.'
};
async function noteEvent(sql, kind) {
  try {
    const recent = (await sql`select count(*)::int as n from events where created_at > now() - interval '1 hour'`)[0].n;
    if (recent < 300) await sql`insert into events (kind) values (${kind})`;
    const n = (await sql`select count(*)::int as n from events where kind = ${kind} and created_at > now() - interval '1 hour'`)[0].n;
    if (n >= (ALERT_AT[kind] || 1e9)) await maybeAlert(kind, n, sql);
  } catch (e) { /* never break a request because of logging */ }
}
async function maybeAlert(kind, n, sql) {
  const key = process.env.RESEND_API_KEY, to = process.env.ALERT_EMAIL;
  if (!key || !to) return;
  const sent = (await sql`select count(*)::int as n from events where kind = 'alert' and created_at > now() - interval '1 hour'`)[0].n;
  if (sent > 0) return; // at most one e-mail an hour
  await sql`insert into events (kind) values ('alert')`;
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 4000);
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST', signal: ctl.signal,
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.ALERT_FROM || 'Portfolio alerts <onboarding@resend.dev>',
        to: [to],
        subject: 'Portfolio alert: ' + kind + ' (' + n + ' in the last hour)',
        text: ALERT_TEXT[kind] + '\n\nCount in the last hour: ' + n + '.\nNothing was broken: the limits already blocked it.\nTo hide or remove rows, use the Query page of the Neon database in Vercel. See the guestbook notes.'
      })
    });
  } catch (e) { /* ignore */ } finally { clearTimeout(t); }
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
          approved boolean not null default true,
          ip_hash text not null
        )`;
        await sql`create index if not exists tracks_created_idx on tracks (created_at)`;
        await sql`create table if not exists visits (
          id bigserial primary key,
          created_at timestamptz not null default now(),
          page text,
          ip_hash text not null default ''
        )`;
        await sql`create index if not exists visits_created_idx on visits (created_at)`;
        await sql`create table if not exists events (
          id bigserial primary key,
          created_at timestamptz not null default now(),
          kind text not null
        )`;
        await sql`create index if not exists events_created_idx on events (created_at)`;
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
      const badOrigin = !!(origin && !local && !ALLOWED_ORIGIN.test(origin));
      const sql = getSql();
      if (!sql || !hashKey()) { res.statusCode = badOrigin ? 403 : 503; return res.end(badOrigin ? '{"error":"forbidden"}' : '{"error":"unavailable"}'); }
      await ensure(sql);
      if (badOrigin) { await noteEvent(sql, 'origin'); res.statusCode = 403; return res.end('{"error":"forbidden"}'); }
      await sql`delete from events where created_at < now() - interval '7 days'`;
      await sql`update visits set ip_hash = '' where ip_hash <> '' and created_at < now() - interval '1 day'`;
      await sql`update tracks set ip_hash = '' where ip_hash <> '' and created_at < now() - interval '1 day'`; // network codes are only needed for the one-day limit

      if (req.method === 'GET') {
        const names = await sql`select name, choice from tracks where approved and name is not null order by created_at desc limit 12`;
        res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
        const visits = (await sql`select count(*)::int as n from visits`)[0].n;
        return res.end(JSON.stringify({ count: await count(sql), visits, names }));
      }

      if (req.method === 'POST') {
        let body = req.body;
        if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
        if (!body || typeof body !== 'object') { res.statusCode = 400; return res.end('{"error":"bad request"}'); }
        if (String(body.hp || '') !== '') return res.end(JSON.stringify({ count: await count(sql) })); // honeypot: pretend it worked
        if (body.kind === 'visit') { // one automatic visit per browser session; bots and floods are ignored quietly
          const ua = String(req.headers['user-agent'] || '');
          if (!ua || BOT_UA.test(ua)) return res.end('{"ok":true}');
          const page = ['home', 'work', 'about', 'contact'].includes(body.page) ? body.page : null;
          const vh = clientHash(req);
          const mine = (await sql`select count(*)::int as n from visits where ip_hash = ${vh} and created_at > now() - interval '1 hour'`)[0].n;
          const all = (await sql`select count(*)::int as n from visits where created_at > now() - interval '1 hour'`)[0].n;
          if (mine < VISITS_PER_IP_PER_HOUR && all < VISITS_PER_HOUR_TOTAL) await sql`insert into visits (page, ip_hash) values (${page}, ${vh})`;
          else if (all >= VISITS_PER_HOUR_TOTAL) await noteEvent(sql, 'flood');
          res.setHeader('Cache-Control', 'no-store');
          return res.end('{"ok":true}');
        }
        const choice = String(body.choice || '');
        if (!CHOICES.includes(choice)) { res.statusCode = 400; return res.end('{"error":"bad choice"}'); }
        const chk = checkName(body.name);
        if (chk.bad) { await noteEvent(sql, 'name'); res.statusCode = 422; return res.end('{"error":"name"}'); }
        const name = chk.name;
        const h = clientHash(req);
        const perIp = (await sql`select count(*)::int as n from tracks where ip_hash = ${h} and created_at > now() - interval '1 day'`)[0].n;
        if (perIp >= PER_IP_PER_DAY) { await noteEvent(sql, 'limit'); res.statusCode = 429; return res.end('{"error":"limit"}'); }
        const perHour = (await sql`select count(*)::int as n from tracks where created_at > now() - interval '1 hour'`)[0].n;
        if (perHour >= PER_HOUR_TOTAL) { await noteEvent(sql, 'busy'); res.statusCode = 429; return res.end('{"error":"busy"}'); }
        await sql`insert into tracks (choice, name, approved, ip_hash) values (${choice}, ${name}, ${name !== null}, ${h})`; // names show at once; hide one from Neon with: update tracks set approved = false where id = ...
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
module.exports.checkName = checkName;
