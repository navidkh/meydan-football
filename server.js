// Meydan server: static files, one save file in /data, optional password. No dependencies.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const DATA = process.env.DATA_DIR || '/data', PORT = +process.env.PORT || 8080, PASS = process.env.PASSWORD || '';
const VERSION = fs.readFileSync(path.join(__dirname, 'VERSION'), 'utf8').trim(), WEB = path.join(__dirname, 'web');
const MIME = { html: 'text/html; charset=utf-8', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', json: 'application/manifest+json', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2' };
const files = {}; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else { let b = fs.readFileSync(f); if (e.name === 'sw.js') b = Buffer.from(b.toString().replace('__VERSION__', VERSION)); const x = e.name.split('.').pop(); files[path.relative(WEB, f).split(path.sep).join('/')] = { b, t: MIME[x] || 'text/plain', z: /png|woff2/.test(x) ? null : zlib.gzipSync(b) }; } } })(WEB);
fs.mkdirSync(DATA, { recursive: true }); const SAVE = path.join(DATA, 'save.json');
const token = crypto.createHmac('sha256', PASS).update('meydan').digest('hex');
const same = (a, b) => { const h = (x) => crypto.createHash('sha256').update(String(x)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };
const cookie = (r) => (/(?:^|; )meydan=([^;]+)/.exec(r.headers.cookie || '') || [])[1] || '';
const body = (r, max) => new Promise((ok, no) => { const b = []; let n = 0; r.on('data', (d) => { if ((n += d.length) > max) { no(Error('too big')); r.destroy(); } else b.push(d); }); r.on('end', () => ok(Buffer.concat(b))); r.on('error', no); });
const login = (m) => `<!DOCTYPE html><html lang="en"><meta name="viewport" content="width=device-width"><title>Meydan</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b2a6b;color:#fff;font:18px system-ui"><form method="post" action="login" style="display:grid;gap:14px;width:min(320px,88vw)"><h1 style="margin:0">Meydan</h1><label for="p">Password</label><input id="p" name="p" type="password" autofocus autocomplete="current-password" style="font:inherit;padding:12px;border-radius:8px;border:0"><button style="font:inherit;font-weight:700;padding:12px;border-radius:8px;border:0;background:#ffc21a">Sign in</button><p role="alert">${m}</p></form>`;
let fails = 0; setInterval(() => { fails = 0; }, 6e4).unref();
http.createServer(async (q, s) => {
  const send = (c, b, h = {}) => { s.writeHead(c, { 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN', ...h }); s.end(b); }, html = { 'Content-Type': MIME.html };
  try {
    const u = new URL(q.url, 'http://x').pathname.slice(1) || 'index.html';
    if (u === 'health') return send(200, 'ok');
    if (PASS) {
      if (u === 'login' && q.method === 'POST') {
        if (fails > 10) return send(429, login('Too many tries. Wait a minute.'), html);
        if (!same(new URLSearchParams((await body(q, 2000)).toString()).get('p') || '', PASS)) { fails++; return send(401, login('That password is wrong.'), html); }
        return send(303, '', { Location: './', 'Set-Cookie': `meydan=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000${q.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}` });
      }
      if (!same(cookie(q), token) && !/^(icon(-\d+)?\.(png|svg)|manifest\.json)$/.test(u)) return u.startsWith('api/') ? send(401, '') : send(401, login(''), html);
    }
    if (u === 'api/version') return send(200, VERSION, { 'Content-Type': 'text/plain' });
    if (u === 'api/save') {
      if (q.method === 'GET') return fs.existsSync(SAVE) ? send(200, fs.readFileSync(SAVE), { 'Content-Type': 'application/json' }) : send(404, '');
      if (q.method !== 'PUT') return send(405, ''); if (!q.headers['x-game']) return send(403, '');
      const b = await body(q, 5e6); JSON.parse(b); fs.writeFileSync(SAVE + '.tmp', b); if (fs.existsSync(SAVE)) fs.copyFileSync(SAVE, SAVE + '.bak'); fs.renameSync(SAVE + '.tmp', SAVE); return send(204);
    }
    if (!Object.hasOwn(files, u)) return send(404, 'Not found'); const f = files[u], gz = f.z && /gzip/.test(q.headers['accept-encoding'] || '');
    send(200, gz ? f.z : f.b, { 'Content-Type': f.t, ...(gz ? { 'Content-Encoding': 'gzip' } : {}) });
  } catch (e) { console.error(e.message); if (!s.headersSent) send(400, 'Bad request'); }
}).listen(PORT, () => console.log(`Meydan ${VERSION} on port ${PORT}${PASS ? ', password on' : ''}`));
for (const g of ['SIGTERM', 'SIGINT']) process.on(g, () => process.exit(0));
