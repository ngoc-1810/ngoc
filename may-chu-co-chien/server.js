import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, rmSync, writeFileSync } from 'node:fs';
import { serialize, deserialize } from 'node:v8';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { welcome, store } from '../tro-choi/co-chien/rooms.js';

const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript' };
const FILES = ['index.html', 'style.css', 'client.js', 'art.js', 'rules.js', 'sim.js', 'ai.js', 'rooms.js', 'local.js', 'may-chu.js'];

export const server = http.createServer(async (req, res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  if (!FILES.includes(name)) return res.writeHead(404).end('Not found');
  try {
    // This server is the one to play on, whatever address the static site uses.
    const body = name === 'may-chu.js' ? "export const SERVER = location.origin.replace('http', 'ws');" : await readFile(new URL('../tro-choi/co-chien/' + name, import.meta.url));
    res.writeHead(200, { 'content-type': TYPES[name.split('.')[1]] + '; charset=utf-8', 'cache-control': 'no-cache' }).end(body);
  } catch (err) {
    console.error(err);
    res.writeHead(500).end('Server error');
  }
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

const wss = new WebSocketServer({ server, maxPayload: 4096, perMessageDeflate: true });
wss.on('connection', ws => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => ws.terminate());
  welcome(ws);
});

// Keeps idle connections open through proxies and notices dead ones.
setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
}, 20_000);

server.listen(process.env.PORT ?? 3000, () => console.log(`Cổ Chiến: http://localhost:${server.address().port}`));
