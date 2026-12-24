// A match against computers without a server: the rooms run in this page and saves go to the browser's database.
import { welcome, store, rooms } from './rooms.js';

const db = await new Promise(done => {
  const open = indexedDB.open('co-chien', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('files');
  open.onsuccess = () => done(open.result);
  open.onerror = () => done(null);
}).catch(() => null); // private windows may refuse: play on, saving reports the failure
const files = mode => db.transaction('files', mode).objectStore('files');
const found = new Map();
store.read = (code, kind) => found.get(`${code}.${kind}`);
store.write = (code, kind, data) => {
  if (!db) { if (kind === 'save') throw Error('no database'); return; }
  // shortcut: one save and one replay for each browser, list them by code when people ask for more
  const all = files('readwrite');
  all.delete(IDBKeyRange.bound(kind, kind + '/~'));
  all.put(data, `${kind}/${code}`);
};

// Ván đang chạy trong trang này, cho menu MIS. client.js không nạp thẳng tệp này được khi chưa vào trận nên lấy qua window.
window.CoChienVan = () => [...rooms.values()].findLast(r => r.game && !r.over)?.game;

// Looks like a WebSocket to client.js.
export async function localSocket(code) {
  if (db && code) for (const kind of ['save', 'replay']) {
    const data = await new Promise(done => { const q = files('readonly').get(`${kind}/${code}`); q.onsuccess = () => done(q.result); q.onerror = () => done(); });
    if (data) found.set(`${code}.${kind}`, data);
  }
  const on = {}, end = code => { if (page.readyState === 3) return; page.readyState = host.readyState = 3; on.close(); page.onclose({ code }); };
  const host = { readyState: 1, on: (k, f) => { on[k] = f; }, send: data => setTimeout(() => page.onmessage({ data })), close: end };
  const page = { readyState: 1, send: data => setTimeout(() => on.message(data)), close: end };
  welcome(host);
  setTimeout(() => page.onopen());
  return page;
}
