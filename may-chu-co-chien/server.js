import {table} from './tables.mjs';
import { upgradeLoanChien } from './loan-chien.mjs';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, rmSync, writeFileSync } from 'node:fs';
import { serialize, deserialize } from 'node:v8';
import { pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { welcome, store } from '../tro-choi/co-chien/rooms.js';

const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', svg: 'image/svg+xml', wasm: 'application/wasm' };
const FILES = ['index.html', 'style.css', 'cay-cong-nghe.css', 'cay-cong-nghe.js', 'client.js', 'art.js', 'rules.js', 'sim.js', 'ai.js', 'rooms.js', 'local.js', 'may-chu.js'];

export const server = http.createServer(async (req, res) => {
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  if (name === 'ban') return res.writeHead(302, {location: '/ban/'}).end();
  if ([
    'sanh.css', 'sanh.js', 'mic.css', 'mic.js', 'ho-so.css', 'ho-so.js', 'ban/', 'ban/index.html', 'ban/style.css', 'ban/khung.css', 'ban/sanh-ban.css', 'ban/tuy-chinh.mjs', 'ban/xuc-xac.mjs', 'ban/ui.mjs', 'ban/rules.mjs',
    'ban/chess.mjs', 'ban/chess.LICENSE.txt', 'ban/quan-co-vua.mjs', 'ban/ban-co-tuong.svg',
    'ban/ngua.mjs', 'ban/ngua-ui.mjs', 'ban/ngua.css', 'ban/jungle.css', 'ban/jungle-pieces.mjs',
    'ban/property-board.mjs', 'ban/ti-phu.mjs', 'ban/hieu-ung.mjs', 'ban/tien-len.mjs', 'ban/sam.mjs', 'ban/phom.mjs', 'ban/ai-co.mjs', 'ban/ai-worker.mjs', 'ban/ai-tro.mjs', 'ban/caro-ai.mjs', 'ban/nha-dat.mjs', 'ban/phan-tich.mjs', 'ban/co-the.mjs', 'ban/co-up.mjs', 'ban/engine.mjs', 'ban/sw-coi.js',
    'ban/engine/stockfish/stockfish-19-lite-single.js', 'ban/engine/stockfish/stockfish-19-lite-single.wasm',
    'ban/engine/fairy/stockfish.js', 'ban/engine/fairy/stockfish.wasm', 'ban/engine/fairy/stockfish.worker.js', 'ban/engine/fairy/xiangqi-c07e94a5c7cb.nnue.gz', 'ban/co-tuong.mjs', 'ban/co-tuong-hoc.mjs', 'ban/bai-ban.css', 'ban/bai-mat-la.mjs', 'ban/caro.mjs', 'ban/o-an-quan.mjs',
  ].includes(name)) {
    const path = name === 'ban/' ? 'ban/index.html' : name;
    try {
      const data = await readFile(new URL('../tro-choi/' + path, import.meta.url));
      const ext = path.split('.').pop();
      return res.writeHead(200, {'content-type': (TYPES[ext] || 'text/plain') + (ext === 'wasm' ? '' : '; charset=utf-8'),
        'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp'}).end(data);
    } catch { return res.writeHead(404).end(); }
  }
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
}, 20_000);

export function upgradeGame(req, socket, head) {
  if (req.url === '/loan-chien/ws') return upgradeLoanChien(req, socket, head);
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  server.on('upgrade', upgradeGame);
  server.listen(process.env.PORT ?? 3000, () => console.log(`Cổ Chiến: http://localhost:${server.address().port}`));

}
