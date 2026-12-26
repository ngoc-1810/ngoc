// Lobbies and matches. The server runs this for everyone, local.js runs it inside the page for a match against computers.
import { Game } from './sim.js';
import { TICK, SEATS, CIVS, MODES, MAPS, AGES, LEVELS, WAVES, HIEU } from './rules.js';

const GRACE = 60_000; // ms a player may stay disconnected before losing
// shortcut: rooms live in this process's memory, move them out when one server is not enough
const ROOMS_MAX = 100;

const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => b.toString(16).padStart(2, '0')).join('');

// code -> { code, seats, opts, game, log, over, paused, loaded, seen, replay, speed }
// seats: [{ token, ws, left, name, civ, team, ai }], computers have ai and no token. A seat's place is its player number.
export const rooms = new Map();
const send = (ws, m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
const tell = (room, m) => room.seats.forEach(s => send(s.ws, m));
function newCode() {
  // Keep the eight-character save format and reserve codes of previous games.
  let code;
  do {
    code = String(10000000 + crypto.getRandomValues(new Uint32Array(1))[0] % 90000000);
  } while (rooms.has(code) || store.read(code, 'save') || store.read(code, 'replay'));
  return code;
}
const hostOf = room => room.seats.find(s => s.ws) ?? room.seats.find(s => s.token);

// ---------- saved matches and replays ----------

// Set by whoever runs the rooms: read(code, kind) gives what write(code, kind, data) got, or nothing.
export const store = { read() {}, write() {} };

function restore(code) {
  const saved = rooms.size < ROOMS_MAX && store.read(String(code), 'save');
  if (!saved) return null;
  const { game, ...rest } = saved;
  const room = { ...rest, game: Game.load(game), paused: true, loaded: true, over: false, seen: Date.now() };
  rooms.set(code, room);
  return room;
}

// ---------- lobby ----------

function lobby(room) {
  const seats = room.seats.map(({ name, civ, team, ai, token, ws }) => ({ name, civ, team, ai, mat: !!token && !ws }));
  room.seats.forEach((s, i) => send(s.ws, { k: 'lobby', seats, opts: room.opts, i, host: s === hostOf(room) }));
}

const text = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const has = (table, k) => typeof k === 'string' && Object.hasOwn(table, k);
const whole = (v, max) => Number.isInteger(v) && v >= 0 && v < max;

function dress(seat, m) {
  if (m.name !== undefined) seat.name = text(m.name, 16) || seat.name;
  if (has(CIVS, m.civ)) seat.civ = m.civ;
  if (whole(m.team, SEATS)) seat.team = m.team;
}

const freeTeam = room => [...Array(SEATS).keys()].find(t => !room.seats.some(s => s.team === t));
const anyCiv = () => { const all = Object.keys(CIVS); return all[Math.floor(Math.random() * all.length)]; };

function arrange(room, seat, m) {
  const host = seat === hostOf(room), other = whole(m.i, room.seats.length) ? room.seats[m.i] : undefined;
  if (m.c === 'me') dress(seat, m);
  else if (!host) return;
  else if (m.c === 'set') {
    if (has(MODES, m.mode)) room.opts.mode = m.mode;
    if (has(MAPS, m.map)) room.opts.map = m.map;
    if (whole(m.age, AGES.length)) room.opts.age = m.age;
    if (whole(m.dot - 1, WAVES.length)) room.opts.dot = m.dot;
  } else if (m.c === 'ai' && whole(m.level, LEVELS.length)) {
    if (other) { if (other.token) return; other.ai = m.level; dress(other, m); }
    else if (room.seats.length < SEATS) room.seats.push({ ai: m.level, name: `${LEVELS[m.level]} ${room.seats.length + 1}`, civ: anyCiv(), team: freeTeam(room) });
  } else if (m.c === 'side' && other) dress(other, { team: m.team, civ: other.token ? undefined : m.civ });
  else if (m.c === 'kick' && other && other !== seat) {
    room.seats.splice(m.i, 1);
    other.ws?.close(4001);
  } else if (m.c === 'go') {
    if (new Set(room.seats.map(s => s.team)).size < 2) return send(seat.ws, { k: 'say', from: -1, text: 'Cần ít nhất 2 đội. Thêm máy hoặc đổi đội.' });
    if (room.opts.mode === 'waves') {
      const sides = new Set(room.seats.filter(s => s.token).map(s => s.team));
      if (!room.seats.some(s => !s.token && !sides.has(s.team))) return send(seat.ws, { k: 'say', from: -1, text: 'Thủ thành cần ít nhất 1 máy khác đội làm giặc.' });
      if (room.opts.map === 'islands') return send(seat.ws, { k: 'say', from: -1, text: 'Giặc đi bộ, không qua được Quần đảo. Chọn bản đồ khác nhé.' });
    }
    room.game = new Game({ ...room.opts, players: room.seats.map(({ name, civ, team, ai }) => ({ name, civ, team, ai })) });
    room.log = [];
    return room.seats.forEach((s, p) => send(s.ws, room.game.memory(p)));
  }
  lobby(room);
}

// ---------- messages ----------

function say(room, seat, m) {
  const line = text(m.text, 120), from = room.seats.indexOf(seat), now = Date.now();
  if (!line || now - (seat.said ?? 0) < 300) return;
  seat.said = now;
  for (const s of room.seats) if (!m.team || s.team === seat.team) send(s.ws, { k: 'say', from, name: seat.name, text: line, team: !!m.team });
}

// Mic: chuyển lời chào nối tiếng (WebRTC) cho đúng một đồng đội.
function mic(room, seat, m) {
  const from = room.seats.indexOf(seat), team = i => (room.game?.players ?? room.seats)[i]?.team;
  if (whole(m.to, room.seats.length) && m.to !== from && team(m.to) === team(from)) send(room.seats[m.to].ws, { k: 'mic', from, d: m.d });
}

// Ra hiệu: đánh dấu một chỗ trên bản đồ cho cả đội, mỗi giây tối đa một lần.
function hieu(room, seat, m) {
  const from = room.seats.indexOf(seat), team = room.game?.players[from]?.team, now = Date.now();
  if (team === undefined || !whole(m.i, HIEU.length) || !Number.isFinite(m.x) || !Number.isFinite(m.y) || now - (seat.hieu ?? 0) < 1000) return;
  seat.hieu = now;
  room.seats.forEach((s, i) => { if (room.game.players[i].team === team) send(s.ws, { k: 'hieu', from, i: m.i, x: m.x, y: m.y }); });
}

function play(room, seat, m, bytes) {
  const { game } = room, p = room.seats.indexOf(seat);
  if (room.replay) { if (m.c === 'speed' && [0, 1, 2, 4, 8].includes(m.n)) room.speed = m.n; return; }
  if (m.c === 'pace' && [1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5].includes(m.n)) { room.pace = m.n; return; }
  if (room.over) return;
  if (m.c === 'pause') { room.paused = !room.paused; room.loaded = false; return tell(room, { k: 'say', from: -1, text: `${seat.name} ${room.paused ? 'tạm dừng' : 'cho chạy tiếp'}.` }); }
  if (m.c === 'save') {
    if (Date.now() - (room.savedAt ?? 0) < 5000) return;
    room.savedAt = Date.now();
    try {
      store.write(room.code, 'save', { code: room.code, opts: room.opts, log: room.log, game: game.save(), seats: room.seats.map(({ ws, left, said, hieu, ...s }) => s) });
      return tell(room, { k: 'say', from: -1, text: 'Đã lưu. Mở lại đúng link này để chơi tiếp.' });
    } catch (err) { console.error('save', err); return send(seat.ws, { k: 'say', from: -1, text: 'Không lưu được trận.' }); }
  }
  if (!room.paused) input(room, p, m, bytes);
}

// Every order is written down, so the match can be played again later.
const LENH = new Set(['act', 'build', 'cancel', 'chuong', 'del', 'explore', 'gieo', 'gift', 'lap', 'move', 'rally', 'resign', 'stance', 'stop', 'trade', 'train', 'tuDanh']); // các lệnh Game.command hiểu
const LOG_MAX = 8e6; // byte lệnh mỗi trận: nhật ký nằm trong bộ nhớ máy chủ
function input(room, p, m, bytes = 0) {
  if (!LENH.has(m.c)) return;
  room.bytes = (room.bytes ?? 0) + bytes;
  if (room.log.length < 300_000 && room.bytes < LOG_MAX) room.log.push([room.game.tick, p, m]);
  room.game.command(p, m);
}

// A new connection: anything with on('message' | 'close'), send, close and readyState.
export function welcome(ws) {
  let room, seat, quota = 400, at = Date.now(); // 50 tin mỗi giây, dồn được 400: kéo một dãy tường dài là hàng trăm lệnh cùng lúc
  ws.on('close', () => {
    if (seat?.ws !== ws) return;
    seat.ws = null;
    seat.left = Date.now();
    if (!room.game) lobby(room); // giữ ghế một lúc: mở Zalo gửi link mời là điện thoại hay ngắt mạng
  });
  ws.on('message', raw => {
    const now = Date.now();
    quota = Math.min(400, quota + (now - at) / 20);
    at = now;
    if (quota < 1) return;
    quota--;
    let m;
    try { m = JSON.parse(raw); } catch { return ws.close(); }
    if (!m || typeof m !== 'object') return ws.close();
    try { handle(m, raw.length); } catch (err) { console.error('message', err); } // m comes from strangers: a broken one must not stop the server
  });
  function handle(m, bytes) {
    if (seat) {
      if (seat.ws !== ws || !room.seats.includes(seat)) return;
      if (m.c === 'say') say(room, seat, m);
      else if (m.c === 'mic') mic(room, seat, m);
      else if (m.c === 'hoi') send(ws, { k: 'con' });
      else if (m.c === 'hieu') hieu(room, seat, m);
      else if (m.c === 'leave' && !room.game) { room.seats.splice(room.seats.indexOf(seat), 1); ws.close(); lobby(room); }
      else if (room.game) play(room, seat, m, bytes);
      else arrange(room, seat, m);
      return;
    }

    if (m.c === 'create' || m.c === 'watch') {
      if (rooms.size >= ROOMS_MAX) return send(ws, { k: 'err', m: 'Server đang quá nhiều phòng, thử lại sau.' });
      const code = newCode();
      room = { code, seats: [], opts: { mode: 'normal', map: 'land', age: 0 }, game: null, seen: Date.now() };
      if (m.c === 'watch') {
        const saved = store.read(String(m.room), 'replay');
        if (!saved) { room = null; return send(ws, { k: 'err', m: 'Không tìm thấy trận để xem lại.' }); }
        const { setup, log, ticks } = saved;
        Object.assign(room, { game: new Game(setup), log, ticks, replay: true, speed: 1, next: 0 });
        room.seats.push(seat = { ws });
        rooms.set(code, room);
        return send(ws, { ...room.game.memory(-1), ticks });
      }
      rooms.set(code, room);
    } else room = rooms.get(m.room) ?? restore(m.room);
    if (!room || room.replay) { room = null; return send(ws, { k: 'err', m: 'Phòng không tồn tại hoặc đã kết thúc.' }); }

    seat = room.seats.find(s => s.token && s.token === m.token) ?? (m.cu && room.seats.find(s => !s.ws && s.token === m.cu)) ?? (room.loaded && room.seats.find(s => s.token && !s.ws)); // cu: khoá cũ khi thẻ trước đã đóng
    if (!seat) {
      const full = room.game ? 'Trận đã bắt đầu.' : room.seats.length >= SEATS && `Phòng đã đủ ${SEATS} người.`;
      if (full) return send(ws, { k: 'err', m: full });
      room.seats.push(seat = { token: hex(16), name: 'Người ' + (room.seats.length + 1), civ: anyCiv(), team: freeTeam(room) });
      dress(seat, { name: m.name, civ: m.civ });
    }
    seat.ws?.close(4000); // the same player opened the room again elsewhere
    seat.ws = ws;
    room.over = false; // tell a returning player how it ended
    send(ws, { k: 'room', room: room.code, token: seat.token });
    if (room.game) send(ws, room.game.memory(room.seats.indexOf(seat)));
    else lobby(room);
    if (room.loaded && room.seats.every(s => !s.token || s.ws)) { room.loaded = false; room.paused = false; } // everyone is back
  }
}

function advance(room) {
  const { seats, game } = room, now = Date.now();
  if (room.replay) {
    for (let i = 0; i < room.speed && game.winner === null && game.tick < room.ticks; i++) {
      for (; room.log[room.next]?.[0] === game.tick; room.next++) game.command(room.log[room.next][1], room.log[room.next][2]);
      game.step();
    }
    if (room.speed) send(seats[0].ws, { ...game.view(-1), tick: game.tick });
    return;
  }
  const away = seats.map(s => (!s.token || s.ws ? 0 : now - s.left));
  if (room.paused) {
    for (const s of seats) if (s.token && !s.ws) s.left = now; // nobody loses while the match stands still
    if ((room.beat = (room.beat ?? 0) + 1) % 10 === 0) tell(room, { k: 'hold', wait: seats.filter(s => s.token && !s.ws).map(s => s.name) });
    return;
  }
  away.forEach((ms, p) => { if (ms > GRACE && !game.players[p].out) input(room, p, { c: 'resign' }); });
  room.acc = (room.acc ?? 0) + (room.pace ?? 1);
  while (room.acc >= 1 && game.winner === null) {
    game.step();
    room.acc -= 1;
  }
  const gone = away.map((ms, p) => ({ p, left: Math.ceil((GRACE - ms) / 1000) })).filter((e, p) => away[p] && !game.players[p].out);
  seats.forEach((s, p) => { if (s.ws) send(s.ws, { ...game.view(p), away: gone.length ? gone : undefined, tick: game.tick }); });
  room.over = game.winner !== null; // only after everyone was told
  if (room.over && !room.stored) {
    room.stored = true;
    store.write(room.code, 'replay', { setup: game.setup, log: room.log, ticks: game.tick });
  }
}

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (room.seats.some(s => s.ws)) room.seen = now;
    else if (now - room.seen > (room.replay ? 0 : GRACE)) { rooms.delete(code); continue; }
    if (!room.game && room.seen === now) {
      const con = room.seats.filter(s => !s.token || s.ws || now - s.left <= GRACE);
      if (con.length < room.seats.length) { room.seats = con; lobby(room); }
    }
    if (!room.game || room.over) continue;
    try { advance(room); } catch (err) {
      console.error('room', code, err); // one broken match must not stop the others
      room.seats.forEach(s => s.ws?.close());
      rooms.delete(code);
    }
  }
}, TICK * 1000).unref?.();
