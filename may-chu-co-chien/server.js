import {table} from './tables.mjs';
import { upgradeLoanChien } from './loan-chien.mjs';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, rmSync, writeFileSync } from 'node:fs';
import { serialize, deserialize } from 'node:v8';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { welcome, store } from '../tro-choi/co-chien/rooms.js';

const ROOT = new URL('../', import.meta.url);
const TYPES = { json: 'application/json', webmanifest: 'application/manifest+json', jpeg: 'image/jpeg', html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', svg: 'image/svg+xml', wasm: 'application/wasm', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2' };

// The website itself, for playing over the same Wi-Fi without any other server.
export const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Content-Security-Policy', "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'");
  try {
    const { pathname, search } = new URL(req.url, 'http://x'), home = { '/': '/tro-choi/co-chien/', '/ban': '/tro-choi/ban/', '/ban/': '/tro-choi/ban/' }[pathname];
    if (home) return res.writeHead(302, { location: home + search }).end();
    const file = new URL('.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''), ROOT), path = file.href.slice(ROOT.href.length);
    if (!/^(tro-choi|giao-dien|anh|du-lieu)\/|^(index\.html|sw\.js|manifest\.webmanifest)$/.test(path)) throw Error('not served');
    // This server is the one to play on, whatever address the static site uses.
    const body = path === 'tro-choi/may-chu-phong.js' ? "window.NGOC_ROOM_SERVER = location.origin.replace('http', 'ws');" : await readFile(file);
    const type = TYPES[path.split('.').pop()] || 'application/octet-stream';
    res.writeHead(200, { 'content-type': type + (type.startsWith('text/') ? '; charset=utf-8' : ''), 'cache-control': 'no-cache',
      ...(path.startsWith('tro-choi/ban/') && { 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' }) }).end(body);
  } catch { res.writeHead(404).end('Not found'); }
});

// ---------- saved matches and replays ----------

const DIR = process.env.SAVES ? pathToFileURL(process.env.SAVES + '/') : new URL('./saves/', import.meta.url);
mkdirSync(DIR, { recursive: true });
const file = (code, kind) => (/^[0-9a-f]{8}$/.test(code) ? new URL(`${code}.${kind}`, DIR) : null);

store.read = (code, kind) => { const f = file(code, kind); return f && existsSync(f) && deserialize(readFileSync(f)); };
store.write = (code, kind, data) => {
  writeFileSync(file(code, kind), serialize(data));
  // shortcut: only the newest 200 files stay, use a real store when many people play
  const all = readdirSync(DIR).filter(n => /^[0-9a-f]{8}\.(save|replay)$/.test(n));
  if (all.length > 200) {
    const age = n => statSync(new URL(n, DIR)).mtimeMs;
    for (const n of all.sort((a, b) => age(a) - age(b)).slice(0, all.length - 200)) rmSync(new URL(n, DIR));
  }
};

const wss = new WebSocketServer({ noServer: true, maxPayload: 8192, perMessageDeflate: true });
wss.on('connection', (ws, req) => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => ws.terminate());
  if (req.url === '/ban/ws') table(ws);
  else welcome(ws);
});

// Keeps idle connections open through proxies and notices dead ones.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
}, 20_000).unref();

const PATHS = new Set(['/', '/co-chien/ws', '/ban/ws', '/loan-chien/ws']);
const reject = (socket, status) => socket.end('HTTP/1.1 ' + status + '\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
export function upgradeGame(req, socket, head) {
  if (!PATHS.has(req.url)) return reject(socket, '404 Not Found');
  if (req.url === '/loan-chien/ws') return upgradeLoanChien(req, socket, head);
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Chế độ LAN/Render chạy riêng cũng phải chặn trang ngoài mở WebSocket.
  // Máy chủ chung server.mjs có danh sách origin và giới hạn kết nối riêng.
  const allowed = new Set((process.env.ALLOWED_ORIGINS ?? 'https://ngoct1810.dpdns.org,https://ngoc-1810.github.io,http://localhost:8000,http://127.0.0.1:8000').split(',').map(x => x.trim()).filter(Boolean));
  let count = 0;
  server.on('upgrade', (req, socket, head) => {
    const origin = req.headers.origin;
    let same = false;
    try { const u = new URL(origin); same = ['http:', 'https:'].includes(u.protocol) && u.host === req.headers.host && u.origin === origin; } catch { /* không có Origin */ }
    if (!same && !allowed.has(origin)) return reject(socket, '403 Forbidden');
    if (!PATHS.has(req.url)) return reject(socket, '404 Not Found');
    if (count >= 160) return reject(socket, '503 Service Unavailable');
    count++;
    socket.once('close', () => { count--; });
    return upgradeGame(req, socket, head);
  });
  server.listen(process.env.PORT ?? 3000, () => console.log(`Cổ Chiến: http://localhost:${server.address().port}`));
}
