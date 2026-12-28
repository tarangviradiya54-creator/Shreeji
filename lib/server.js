const { neon } = require('@neondatabase/serverless');
const crypto = require('crypto');

function db() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL environment variable is missing');
  return neon(process.env.DATABASE_URL);
}
function b64(v) { return Buffer.from(JSON.stringify(v)).toString('base64url'); }
function sign(payload) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error('JWT_SECRET must be at least 32 characters');
  const body = b64({ ...payload, exp: Math.floor(Date.now()/1000) + 60*60*24*2 }); // login lasts 2 days (or until 🔒 lock)
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return body + '.' + sig;
}
function verify(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  const [body, sig] = token.split('.');
  if (!body || !sig) throw new Error('લોગિન જરૂરી છે');
  const expected = crypto.createHmac('sha256', process.env.JWT_SECRET || '').update(body).digest();
  let actual; try { actual = Buffer.from(sig, 'base64url'); } catch { throw new Error('Invalid session'); }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) throw new Error('Invalid session');
  const data = JSON.parse(Buffer.from(body, 'base64url').toString());
  if (!data.exp || data.exp < Math.floor(Date.now()/1000)) throw new Error('Session expired');
  return data;
}
function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') };
}
function checkPassword(pw, salt, hash) {
  const actual = crypto.scryptSync(pw, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
}
// Tables/users only need checking once per warm server instance, not on every request.
let ready = null;
async function setup() {
  if (!ready) ready = init().catch(e => { ready = null; throw e; });
  return ready;
}
async function init() {
  const sql = db();
  await sql`CREATE TABLE IF NOT EXISTS app_users (role TEXT PRIMARY KEY CHECK (role IN ('owner','staff')), salt TEXT NOT NULL, password_hash TEXT NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS sales (id BIGINT PRIMARY KEY, date TEXT NOT NULL, time TEXT NOT NULL, name TEXT NOT NULL, price NUMERIC NOT NULL, qty INTEGER NOT NULL, total NUMERIC NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`CREATE TABLE IF NOT EXISTS expenses (id BIGINT PRIMARY KEY, date TEXT NOT NULL, time TEXT NOT NULL, name TEXT NOT NULL, amount NUMERIC NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  for (const role of ['owner','staff']) {
    const envName = role === 'owner' ? 'OWNER_PASSWORD' : 'STAFF_PASSWORD';
    const initial = process.env[envName];
    if (initial && initial.length >= 8) {
      const found = await sql`SELECT salt,password_hash FROM app_users WHERE role = ${role}`;
      if (!found.length) {
        const h = hashPassword(initial);
        await sql`INSERT INTO app_users (role,salt,password_hash) VALUES (${role},${h.salt},${h.hash}) ON CONFLICT (role) DO NOTHING`;
      } else if (role === 'owner' && !checkPassword(initial, found[0].salt, found[0].password_hash)) {
        // The owner password can't be changed inside the app, so the OWNER_PASSWORD
        // setting in Vercel is always the owner password. Changing it there (and
        // redeploying) resets a forgotten owner password. Staff password is untouched.
        const h = hashPassword(initial);
        await sql`UPDATE app_users SET salt=${h.salt},password_hash=${h.hash},updated_at=NOW() WHERE role='owner'`;
      }
    }
  }
  return sql;
}
function send(res, status, body) { res.status(status).json(body); }
function method(req, res, allowed) { if (!allowed.includes(req.method)) { res.setHeader('Allow', allowed.join(', ')); send(res,405,{error:'Method not allowed'}); return false; } return true; }
module.exports = { db, setup, sign, verify, hashPassword, checkPassword, send, method };
