import {
  N, setSize, TICK, POP_MAX, SEATS, WILD, CARGO, GOODS, AGES, MODES, WAVES, MAPS, LEVELS, UNITS, BUILDINGS, TECHS, CIVS, RES, NOT_OURS,
  stats, item, price, refuse, shoreFits, reveal,
  HIEU,
} from './rules.js';
import { SERVER } from './may-chu.js';
import { TEAM, FRAMES, iso, blit, solid, building, site, nature, unit, ground, icon } from './art.js';

const $ = id => document.getElementById(id);
const cv = $('view'), g = cv.getContext('2d', { alpha: false }), mg = $('map').getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// What this browser knows about the match.
const units = new Map(), blds = new Map(), res = new Map();
const MOST = 144 * 144; // tiles of the largest map
const vis = new Uint8Array(MOST), seen = new Uint8Array(MOST), water = new Uint8Array(MOST);
let players = [], who = [], me = 0, stock = null, live = false, fresh = false, snapAt = 0;

// What the player is doing.
const cam = { x: 0, y: N * 16, z: 1 }, mouse = { x: 0, y: 0, on: false }, held = new Set(), groups = {};
let advancing = false, patrolling = false, lastAlarm = null;
let sel = [], placing = null, drag = null, fx = [], flash = null, alarmAt = -1e9;

const get = id => units.get(id) || blds.get(id) || res.get(id);
const defOf = e => UNITS[e.t] || BUILDINGS[e.t] || RES[e.t];
const pos = (u, now) => { const k = Math.min(1, (now - snapAt) / (TICK * 1000)); return [u.px + (u.x - u.px) * k, u.py + (u.y - u.py) * k]; };
const toWorld = (sx, sy) => [(sx - innerWidth / 2) / cam.z + cam.x, (sy - innerHeight / 2) / cam.z + cam.y];
const toTile = (wx, wy) => [wx / 64 + wy / 32, wy / 32 - wx / 64];
// How much larger than a person something is on screen.
const UP = 1.3; // lính bộ, dân: vẽ to hơn sprite gốc cho dễ nhìn trên điện thoại
const BIG = { cavalry: 1.6, scout: 1.6, horsebow: 1.6, chariot: 1.6, chariotbow: 1.6, elephant: 1.9, wildelephant: 1.7, catapult: 1.6, ballista: 1.6, fishboat: 1.8, tradeboat: 2.6, transport: 2.6, galley: 2.6, fireship: 2.6, catship: 2.6 };
const ally = o => o === me || (!!players[o] && !!players[me] && players[o].team === players[me].team);
const ringOf = o => (o === me ? '#f4f0dc' : o === WILD ? '#fff3b0' : ally(o) ? '#9fe08a' : '#ff6a55');
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lookAt = e => { [cam.x, cam.y] = iso(e.x + (defOf(e).w || 0) / 2, e.y + (defOf(e).w || 0) / 2); };
const finished = () => new Set([...blds.values()].filter(b => b.o === me && b.p === 1).map(b => b.t));

// ---------- sound ----------

let audio, volume = 80, noise;
const lastSound = new Map();
try { volume = Number(localStorage.getItem('coChien.am') ?? 80); } catch {}
$('am').value = volume;
$('am').oninput = e => { volume = +e.target.value; try { localStorage.setItem('coChien.am', volume); } catch {} };
$('am').onchange = () => SOUND.pick();

// Limit overlapping voices in large battles. Pan from the camera centre.
function battleSound(kind, e) {
  if (!audio || !volume || !onScreen(e)) return;
  const t = audio.currentTime;
  if (t - (lastSound.get(kind) ?? -1) < (kind === 'chop' || kind === 'mine' ? .38 : .085)) return;
  lastSound.set(kind,t);
  const pan = Math.max(-1, Math.min(1, (iso(e.x,e.y)[0] - cam.x) * cam.z * 2 / innerWidth));
  const notes = {
    hit: [[185,55,.13,'triangle',.09],[2350,2280,.22,'sine',.022],[3720,3650,.16,'sine',.014]],
    shot: [[310,125,.06,'sine',.06]],
    rock: [[135,43,.38,'triangle',.14],[65,38,.4,'sine',.11]],
    die: [[205,65,.28,'triangle',.1],[105,42,.25,'sine',.08]],
    chop: [[190,90,.07,'triangle',.05]],
    mine: [[1900,1850,.12,'sine',.012]],
  }, hiss = { // from Hz, to Hz, seconds, volume: steel, arrow, stones, body, axe, pick
    hit: [5200,2600,.07,.12], shot: [3200,900,.2,.09], rock: [900,140,.55,.3], die: [700,200,.22,.1], chop: [1500,500,.06,.1], mine: [4200,2400,.04,.07],
  };
  for (const note of notes[kind]) beep(...note,0,pan);
  gust(...hiss[kind],pan);
}
function gust(from, to, time, vol, pan) {
  if (!noise) { noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = audio.currentTime, src = audio.createBufferSource(), f = audio.createBiquadFilter(), v = audio.createGain(), stereo = audio.createStereoPanner();
  src.buffer = noise; f.type = 'bandpass'; f.Q.value = .8; stereo.pan.value = pan;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + time);
  v.gain.setValueAtTime(vol * volume / 80, t); v.gain.exponentialRampToValueAtTime(.001, t + time);
  src.connect(f).connect(v).connect(stereo).connect(audio.destination); src.start(t, Math.random() * .4, time);
}
addEventListener('pointerdown', () => { audio ??= new AudioContext(); });
function beep(from, to, time, type = 'triangle', vol = 0.08, delay = 0, pan = 0) {
  if (!audio || !volume) return;
  const t = audio.currentTime + delay, o = audio.createOscillator(), v = audio.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + time);
  v.gain.setValueAtTime(vol * volume / 80, t);
  v.gain.exponentialRampToValueAtTime(0.001, t + time);
  o.connect(v);
  if (pan && audio.createStereoPanner) {
    const stereo = audio.createStereoPanner();
    stereo.pan.value = pan;
    v.connect(stereo).connect(audio.destination);
  } else v.connect(audio.destination);
  o.start(t);
  o.stop(t + time);
}
const SOUND = {
  holy: () => [523, 784, 1046].forEach((f, i) => beep(f, f, 0.3, 'sine', 0.06, i * 0.08)),
  pick: () => beep(520, 640, 0.07),
  order: () => beep(330, 260, 0.09),
  no: () => beep(160, 110, 0.18, 'square', 0.04),
  ready: () => { beep(440, 440, 0.12); beep(660, 660, 0.18, 'triangle', 0.08, 0.1); },
  alarm: () => { for (const d of [0, 0.28]) beep(250, 330, 0.26, 'sawtooth', 0.06, d); },
  age: () => [392, 523, 659, 784].forEach((f, i) => beep(f, f, 0.45, 'triangle', 0.1, i * 0.16)),
};

// ---------- connection ----------

let ws, nghe = 0, room = null, token = null, over = false, watching = false, local = false; // local: the match runs inside this page
const send = m => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };

async function connect(hello) {
  $('phu').hidden = $('start').hidden = true;
  if (!local && !room) banner('Đang nối máy chủ…');
  nghe = performance.now();
  const s = ws = local ? await (await import('./local.js')).localSocket(hello.room) : new WebSocket(SERVER);
  if (!local && !room) setTimeout(() => { if (s === ws && s.readyState === 0) banner('Máy chủ miễn phí đang thức dậy, chờ khoảng 1 phút…'); }, 4000);
  s.onopen = () => send(hello);
  s.onmessage = e => { if (s !== ws) return; nghe = performance.now(); const m = JSON.parse(e.data); ON[m.k]?.(m); };
  s.onclose = e => {
    if (over || s !== ws) return;
    if (e.code === 4000) return banner('Phòng này đang mở ở tab khác.');
    if (e.code === 4001) return fail('Chủ phòng đã mời bạn ra.');
    if (watching) return fail('Mất kết nối.');
    if (!room) { if (!$('error').textContent) fail('Không kết nối được server. Thử lại sau.'); return; }
    banner('Mất kết nối, đang nối lại…');
    setTimeout(() => { if (s === ws) noiLai(); }, 1000);
  };
}
const noiLai = () => connect({ c: 'join', room, token, ...self() });
// Đổi wifi sang 4G hay máy vừa ngủ dậy thì trình duyệt có khi không báo đứt: lâu không nghe tin gì thì tự nối đường mới.
function hoiMang() {
  if (!room || local || watching || over || document.hidden) return;
  if (performance.now() - nghe > (live ? 8000 : 15000)) { banner('Mất kết nối, đang nối lại…'); const s = ws; noiLai(); s.close(); }
  else if (!live) send({ c: 'hoi' });
}
setInterval(hoiMang, 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) return; nghe = Math.min(nghe, performance.now() - (live ? 4000 : 11000)); if (!live) hoiMang(); });

const dongDoi = lai => window.Mic?.ds(players.flatMap((p, i) => (i !== me && p.ai === undefined && p.team === players[me]?.team ? [i] : [])), lai);
const ON = {
  room(m) {
    if (local && !location.hash) {
      if (tranNgay) vaoMan(tranNgay);
      else if (CD.man) { vaoMan(CD.man.dat); localStorage.setItem('cc-man', JSON.stringify([m.room, CD.man.id])); }
      else send({ c: 'ai', level: 0 }); // a new match against computers needs one
    } else if (local) { // mở lại trận đã lưu: vẫn là màn chiến dịch đó
      const [code, id] = JSON.parse(localStorage.getItem('cc-man')) ?? [];
      CD.chon(code === m.room && id);
    }
    ({ room, token } = m);
    sessionStorage.setItem(room, token); // per tab, so a reload returns to the same seat
    if (!local) localStorage.setItem('cc-ghe', JSON.stringify([room, token])); // lỡ đóng thẻ, mở lại link vẫn về đúng ghế
    history.replaceState(null, '', (local ? '#may-' : '#') + room);
    $('room-number').hidden = $('invite').hidden = local;
    $('room-code').textContent = room;
    $('link').value = location.href;
    $('ten-muc').hidden = local || !!$('name').value; // vào bằng link thì chưa qua chỗ đặt tên
    if (!local) window.Mic?.vaoPhong({ gui: (to, d) => send({ c: 'mic', to, d }), ten: i => players[i]?.name });
    $('start').hidden = true;
    $('chat').hidden = local; // chơi với máy thì không cần ô nhắn tin
    banner('');
  },
  lobby(m) {
    if (CD.man || tranNgay) return; // màn chiến dịch đặt sẵn hết rồi, vào thẳng trận
    $('wait').hidden = false; $('nhom-tab').hidden = true;
    const doiCho = m.seats.length < players.length || m.i !== me; // có người rời thì số ghế dồn lại
    me = m.i;
    players = m.seats;
    dongDoi(doiCho);
    const pick = (table, v, data, off) => `<select ${data} ${off ? 'disabled' : ''}>${Object.entries(table).map(([k, d]) => `<option value="${k}" ${k === String(v) ? 'selected' : ''}>${d.name ?? d}</option>`).join('')}</select>`;
    const teams = Array.from({ length: SEATS }, (_, i) => 'Đội ' + (i + 1));
    $('seats').innerHTML = m.seats.map((s, i) => {
      const bot = s.ai !== undefined, mine = i === m.i, edit = m.host && bot;
      return `<tr style="--doi:${TEAM[i]}"><td><img src="${icon(QUAN[s.civ], i)}" alt=""></td><td>${bot && m.host ? pick(LEVELS, s.ai, `data-ai="${i}" aria-label="Độ khó"`) : esc(s.name)}${mine ? ' (bạn)' : s.mat ? ' <small>mất mạng</small>' : ''}</td>`
        + `<td>${edit ? pick(CIVS, s.civ, `data-civ="${i}" aria-label="Dân tộc"`) : CIVS[s.civ].name}</td><td>${pick(teams, s.team, `data-team="${i}" aria-label="Đội"`, !mine && !m.host)}</td>`
        + `<td>${m.host && !mine ? `<button data-kick="${i}" aria-label="Bỏ ${esc(s.name)}">✕</button>` : ''}</td></tr>`;
    }).join('');
    for (const id of ['map-kind', 'mode', 'first-age']) {
      $(id).value = { 'map-kind': m.opts.map, mode: m.opts.mode, 'first-age': m.opts.age }[id];
      $(id).nextElementSibling.inert = !m.host;
      $(id).veNut();
    }
    $('go').hidden = $('bot').hidden = !m.host;
    $('bot').disabled = m.seats.length >= SEATS;
    $('status').textContent = m.host ? '' : 'Đang chờ chủ phòng bắt đầu';
  },
  say(m) {
    const note = toast(m.from < 0 ? m.text : `${m.name}${m.team ? ' (đội)' : ''}: ${m.text}`, false, 9000);
    if (m.from >= 0) note.style.color = `color-mix(in srgb, ${TEAM[m.from]} 55%, white)`;
    SOUND.pick();
  },
  mic(m) { window.Mic?.nhan(m.from, m.d); },
  hieu(m) {
    const [chu, mau] = HIEU[m.i], ten = m.from === me ? 'Bạn' : players[m.from].name, p = toast(`${ten}: ${chu}`, false, 8000);
    p.style.color = mau; p.className = 'hieu'; p.onclick = () => { [cam.x, cam.y] = iso(m.x, m.y); };
    fx = [...fx.filter(e => e.k !== 'hieu' || e.from !== m.from), { k: 'hieu', from: m.from, x: m.x, y: m.y, chu: `${ten}: ${chu}`, color: mau, at: performance.now() }];
    if (m.from !== me) { lastAlarm = iso(m.x, m.y); SOUND.ready(); }
  },
  hold(m) { banner(m.wait.length ? 'Đang chờ: ' + m.wait.join(', ') : 'Đang tạm dừng'); },
  start(m) {
    for (const pool of [units, blds, res]) pool.clear();
    setSize(m.size);
    me = m.p;
    players = m.players;
    if (!local) dongDoi();
    who = []; mau = []; mauAt = 0; mauBuoc = 5000;
    water.fill(0);
    for (let i = 0; i < N * N; i++) water[i] = +m.water[i];
    sized();
    watching = me < 0;
    $('speed').hidden = !watching;
    $('pause').hidden = $('save').hidden = $('quit').hidden = $('idle').hidden = watching;
    for (let i = 0; i < N * N; i++) seen[i] = +m.seen[i];
    for (const r of m.res) res.set(r.id, r);
    sel = [];
    cham.clear(); chamTruoc = null;
    for (const key of Object.keys(groups)) delete groups[key];
    datLuuNhom(false);
    datNoiCham(false);
    $('touch-groups').hidden = $('econ-open').hidden = watching;
    $('nhan').hidden = local || watching;
    $('hieu').hidden = !players.some((p, i) => i !== me && p.ai === undefined && p.team === players[me]?.team);
    fx = [];
    live = fresh = true;
    boGoiYNgang = false; hienGoiYNgang();
    aimAttack(false);
    lastAlarm = null;
    if (m.mode === 'outpost') toast('Tiền đồn · F2 chọn quân · A tiến công', false, 7000);
    soDot = m.dot ?? WAVES.length;
    if (m.mode === 'waves') toast(`Giữ làng qua ${soDot} đợt giặc. Xây nhà lính, chòi canh, tường đá.`, false, 9000);
    dotGiac = null;
    $('lobby').hidden = $('chat').hidden = true;
    $('who').hidden = false;
    $('top').hidden = $('panel').hidden = false;
    hienGoiYNgang();
  },
  snap: apply,
  err(m) { fail(m.m); },
};

function fail(text) {
  room = null;
  ws?.close();
  history.replaceState(null, '', location.pathname);
  $('error').textContent = text;
  $('lobby').hidden = $('start').hidden = $('nhom-tab').hidden = false;
  $('phu').hidden = !!CD.man;
  $('wait').hidden = $('top').hidden = $('panel').hidden = $('who').hidden = $('chat').hidden = true;
  banner('');
  scenery();
}

function apply(s) {
  const now = performance.now(), old = stock;
  vis.fill(0);
  if (watching || MIS.bat('sang')) vis.fill(1);
  for (const e of [...s.u, ...s.b]) if (ally(e.o)) reveal(vis, e);
  vis.forEach((v, i) => { if (v) seen[i] = 1; });

  const ids = new Set(s.u.map(u => u.id)), keep = new Set(s.b.map(b => b.id));
  for (const u of s.u) {
    const was = units.get(u.id);
    [u.px, u.py] = was ? pos(was, now) : [u.x, u.y];
    if (was && u.hp < was.hp) {
      if (u.o === me) alarm(u);
      battleSound('hit', u);
      fx.push({ k: 'hit', x: u.x, y: u.y, at: now });
      fx.push({ k: 'dmg', x: u.x, y: u.y, v: was.hp - u.hp, at: now });
    }
    if (u.o === me && !was && !fresh) SOUND.ready();
    units.set(u.id, u);
  }
  for (const id of units.keys()) if (!ids.has(id)) units.delete(id);
  for (const b of s.b) {
    const was = blds.get(b.id);
    if (was && b.hp < was.hp) {
      if (b.o === me) alarm(b);
      fx.push({ k: 'dmg', x: b.x + BUILDINGS[b.t].w / 2, y: b.y + BUILDINGS[b.t].w / 2, v: was.hp - b.hp, at: now });
    }
    if (b.o === me && was?.p < 1 && b.p === 1) SOUND.ready();
    blds.set(b.id, b);
  }
  // An enemy building stays on the map until we look at its place again and it is gone.
  for (const [id, b] of blds) if (!keep.has(id) && (ally(b.o) || inView(b))) blds.delete(id);
  for (const r of s.r) if (r.n) res.set(r.id, r); else res.delete(r.id);
  for (const e of s.e) {
    if (e.k === 'gift') {
      if (e.to === me) toast(`${players[e.o].name} tặng bạn ${GOODS[e.g]}.`);
      continue;
    }
    fx.push({ ...e, at: now });
    if (e.k === 'shot' || e.k === 'die') battleSound(e.rock ? 'rock' : e.k, e);
    else if (onScreen(e)) SOUND[e.k]?.();
  }
  snapAt = now;
  stock = { ...s.me, tech: new Set(s.me.tech) };
  sel = sel.filter(get);

  if (fresh) {
    const home = [...blds.values()].find(b => b.o === me && b.t === 'tc') || s.u.find(u => u.o === me) || s.b[0];
    if (home) lookAt(home);
    cam.z = matchMedia('(any-pointer:coarse) and (max-height:520px)').matches ? .65 : 1; // điện thoại ngang thấp: lùi xa thấy đủ làng; không giữ độ phóng của cảnh nền
  } else {
    if (stock.age > old.age) { SOUND.age(); toast('Bạn đã lên ' + AGES[stock.age].name); }
    for (const t of stock.tech) if (!old.tech.has(t)) { SOUND.ready(); toast('Xong: ' + TECHS[t].name); }
    s.who.forEach((w, p) => {
      if (p === me) return;
      if (w.age > who[p]?.age) toast(`${players[p].name} đã lên ${AGES[w.age].name}`, !ally(p));
      if (w.out && who[p] && !who[p].out) toast(`${players[p].name} đã thua`);
    });
  }
  who = s.who;
  if (s.wave && dotGiac && s.wave[0] > dotGiac[0]) {
    SOUND.alarm();
    toast(`Giặc tới! Đợt ${s.wave[0]}/${soDot}: ${Object.keys(WAVES[s.wave[0] - 1]).map(t => UNITS[t].name.toLowerCase()).join(', ')}.`, true, 7000);
    if (s.wave[0] > 1 && !watching) toast('Giữ được đợt trước, làng được thưởng tài nguyên.', false, 6000);
  }
  dotGiac = s.wave;
  layMau();
  fresh = false;
  banner(s.away ? s.away.map(a => `${players[a.p].name} mất kết nối, thua sau ${a.left} giây nếu không quay lại.`).join(' ') : watching && s.win === null ? 'Đang xem lại' : '');
  const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  fill('who', players.map((p, i) => `<button data-p="${i}" class="${who[i].out ? 'out' : ''}" ${i === me || watching ? 'disabled' : ''}><i style="background:${TEAM[i]}"></i>${esc(p.name)} <small>đội ${p.team + 1} · đời ${who[i].age + 1}</small></button>`).join('')
    + (s.wave ? `<p class="clock">${s.wave[0] ? `Đợt ${s.wave[0]}/${soDot} · ${s.wave[2]} giặc` : `${soDot} đợt giặc`}${s.wave[1] === null ? '' : ` · đợt ${s.wave[0] + 1} sau ${clock(s.wave[1])}`}</p>` : '')
    + s.clocks.map(c => `<p class="clock">Đội ${c.team + 1} ${c.k === 'wonder' ? 'giữ kỳ quan' : 'giữ đủ cổ vật'}: thắng sau ${clock(c.left)}</p>`).join('') + `<small>${clock(s.tick * TICK)}</small>` + mucTieu(s));
  paintFog();
  hud();
  if (s.win !== null) finish(s.win, s.tick);
}

const inView = b => { for (let y = 0; y < defOf(b).w; y++) for (let x = 0; x < defOf(b).w; x++) if (vis[(b.y + y) * N + b.x + x]) return true; };
const onScreen = e => { const [x, y] = iso(e.x, e.y); return Math.abs(x - cam.x) * cam.z < innerWidth / 2 && Math.abs(y - cam.y) * cam.z < innerHeight / 2; };

function alarm(e) {
  if (onScreen(e) || performance.now() - alarmAt < 8000) return;
  lastAlarm = iso(e.x, e.y);
  alarmAt = performance.now();
  SOUND.alarm();
  toast(defOf(e).name + ' bị đánh! Nhấn Space để xem.', true);
  fx.push({ k: 'ping', x: e.x, y: e.y, at: alarmAt });
}

// Biểu đồ sức mạnh từng người trong trận: lấy mẫu mỗi 5 giây, dài quá thì bỏ bớt một nửa.
let mau = [], mauAt = 0, mauBuoc = 5000, dotGiac = null, soDot = WAVES.length;
const sucManh = w => w.got / 10 + w.kills * 20 + (w.tech - 1) * 40 + w.age * 150;
function layMau() {
  const now = performance.now();
  if (now - mauAt < mauBuoc) return;
  mauAt = now; mau.push(who.map(sucManh));
  if (mau.length > 240) { mau = mau.filter((_, i) => i % 2 === 0); mauBuoc *= 2; }
}
function veBieuDo() {
  const el = $('bieu-do'); mau.push(who.map(sucManh));
  el.hidden = mau.length < 4;
  if (el.hidden) return;
  const max = Math.max(1, ...mau.flat()), W = 520, H = 120;
  el.innerHTML = `<p>Sức mạnh qua thời gian</p><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Biểu đồ sức mạnh từng người chơi">`
    + [.25, .5, .75].map(k => `<path d="M0 ${H * k}H${W}" stroke="#ffffff22"/>`).join('')
    + players.map((_, p) => `<polyline fill="none" stroke="${TEAM[p]}" stroke-width="3" stroke-linejoin="round" vector-effect="non-scaling-stroke" points="${mau.map((m, i) => `${(i / (mau.length - 1) * W).toFixed(1)},${(H - 4 - (m[p] ?? 0) / max * (H - 8)).toFixed(1)}`).join(' ')}"/>`).join('') + '</svg>';
}

// Hai sao phụ của màn chiến dịch, xem được ngay trong trận.
const ketQua = (tick, thang) => ({ thang, ha: who[me].kills, mat: who[me].lost, tg: tick * TICK });
const mucTieu = s => (CD.man && !watching ? CD.man.dk.slice(1).map(([chu, dat]) => `<small class="muc-tieu${dat(ketQua(s.tick)) ? ' co' : ''}">${dat(ketQua(s.tick)) ? '★' : '☆'} ${chu}</small>`).join('') : '');

function finish(team, tick) {
  over = true;
  placing = null;
  ws.close();
  const won = players[me]?.team === team;
  $('result').textContent = watching ? 'Hết trận' : won ? 'Chiến thắng' : 'Thất bại';
  $('why').textContent = team < 0 ? 'Không còn ai sống sót.' : !dotGiac ? `Đội ${team + 1} thắng.` : players.find(p => p.team === team)?.horde ? `Làng thất thủ ở đợt ${dotGiac[0]}/${soDot}.` : `Giữ được làng qua ${soDot} đợt giặc.`;
  $('score').innerHTML = '<tr><th></th><th>Đời</th><th>Hạ</th><th>Mất</th><th>Khai thác</th><th>Nghiên cứu</th></tr>'
    + players.map((p, i) => `<tr><td><i style="background:${TEAM[i]}"></i> ${esc(p.name)}<span>, ${CIVS[p.civ]?.name ?? ''}</span></td>${[who[i].age + 1, who[i].kills, who[i].lost, who[i].got, who[i].tech - 1].map(v => `<td>${v}</td>`).join('')}</tr>`).join('');
  $('replay').hidden = watching;
  veBieuDo();
  if (!watching) {
    const sao = CD.ket(ketQua(tick, won)), ke = CD.man && won && CD.ke();
    $('ket-mo').hidden = !CD.man || !won; $('ket-mo').textContent = CD.man?.dat.su ?? '';
    $('man-ke').hidden = !CD.man; $('man-ke').textContent = ke ? `Màn ${ke.so}: ${ke.ten}` : 'Đánh lại màn này';
    $('man-ke').onclick = () => { location.href = `${location.pathname}?man=${(ke || CD.man).id}`; };
    THACH.ket(tranNgay && $('replay').parentElement, { w: +won, g: Math.round(tick * TICK), h: who[me]?.kills ?? 0 });
    HoSo.ghi({ game: 'co-chien', thang: won, ha: Math.min(20, who[me]?.kills ?? 0), sao, khoa: room }, 600);
  }
  if (won) SOUND.age(); else if (!watching) SOUND.alarm();
  $('gift').close();
  $('end').showModal();
}

function banner(text) {
  $('banner').hidden = !text;
  if ($('banner').textContent !== text) $('banner').textContent = text;
}

function toast(text, bad, time = 4000) {
  const p = document.createElement('p');
  p.textContent = text;
  if (bad) p.className = 'bad';
  $('toasts').append(p);
  setTimeout(() => p.remove(), time);
  return p;
}

// ---------- drawing ----------

const fog = document.createElement('canvas');
const fogCtx = fog.getContext('2d');
let fogData, land;
const ripples = [];
function drawWater(now, near) {
  g.save();
  g.lineWidth = 1.5;
  g.strokeStyle = '#d5f8ff';
  for (const [x,y,seed] of ripples) {
    if (!near(x,y)) continue;
    const phase = now * .0017 + seed;
    const dx = 5 * Math.sin(phase), dy = 2 * Math.cos(phase);
    g.globalAlpha = .23 + .2 * Math.sin(phase * 2);
    g.beginPath();
    g.moveTo(x-10+dx, y+dy);
    g.quadraticCurveTo(x+dx,y-4+dy,x+10+dx,y+dy);
    g.moveTo(x-3+dx,y+4+dy);
    g.lineTo(x+6+dx,y+4+dy);
    g.stroke();
  }
  g.restore();
}
// The map just changed its size.
function sized() {
  fog.width = fog.height = N;
  fogData = fogCtx.createImageData(N, N);
  land = ground(water);
  ripples.length = 0;
  for (let i = 0; i < N*N; i++) {
    if (water[i] && Math.sin(i * 73.17) > .45)
      ripples.push([...iso(i%N+.5, Math.floor(i/N)+.5), i * 2.39]);
  }
}
function paintFog() {
  for (let i = 0; i < N * N; i++) fogData.data[i * 4 + 3] = vis[i] ? 0 : seen[i] ? 115 : 255;
  fogCtx.putImageData(fogData, 0, 0);
}

let dpr = 1, netVe = 1, veCham = 0; // net: máy vẽ không kịp thì tự hạ độ nét, tối thiểu 1 điểm ảnh CSS
function resize() {
  dpr = Math.max(Math.min(1, devicePixelRatio), MucHinh.net() * (MucHinh.muc === 'thap' ? 1 : netVe)); // màn 3x vẽ gấp 2.25 lần điểm ảnh, nóng máy mà mắt không thấy khác
  cv.width = innerWidth * dpr;
  cv.height = innerHeight * dpr;
}
addEventListener('resize', resize);
resize();

function diamond(x, y, w, fill, stroke) {
  g.beginPath();
  for (const p of [[x, y], [x + w, y], [x + w, y + w], [x, y + w]]) g.lineTo(...iso(...p));
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); }
}

function ring(x, y, rad, color) {
  g.beginPath();
  g.ellipse(x, y, rad, rad / 2, 0, 0, 7);
  g.strokeStyle = color;
  g.lineWidth = 1.6;
  g.stroke();
}

function bar(x, y, w, part) {
  g.fillStyle = '#1a1007';
  g.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
  g.fillStyle = part > 0.5 ? '#6ecb3c' : part > 0.25 ? '#f0b429' : '#e2432f';
  g.fillRect(x - w / 2, y, w * part, 3);
}

function canPlace(t, x, y) {
  const w = BUILDINGS[t].w, hit = e => { const k = defOf(e).w || 1; return e.x < x + w && e.x + k > x && e.y < y + w && e.y + k > y; };
  if (x < 0 || y < 0 || x + w > N || y + w > N) return false;
  for (let b = y; b < y + w; b++) for (let a = x; a < x + w; a++) if (!seen[b * N + a]) return false;
  return shoreFits(water, t, x, y) && ![...blds.values()].some(hit) && ![...res.values()].some(hit);
}

function ghostAt() {
  const [x, y] = toTile(...toWorld(mouse.x, mouse.y)), half = BUILDINGS[placing].w / 2;
  return [Math.round(x - half), Math.round(y - half)];
}

function drawBuilding(b, now) {
  const [x, y] = iso(b.x, b.y), s = building(b.t, b.o, who[b.o]?.age ?? 0);
  if (b.p === 1) {
    blit(g, s, x, y);
    if (b.hp < b.m * .55 && b.t !== 'farm') {
      const w = BUILDINGS[b.t].w;
      g.save();
      g.translate(x, y + w * 16 - (b.t === 'tower' ? 66 : w * 9));
      const burning = b.hp < b.m * .3;
      for (let i = 0; i < 6; i++) {
        const p = (now / 1650 + i / 6 + b.id * .19) % 1;
        g.globalAlpha = .62 * (1 - p);
        g.fillStyle = burning ? '#31281f' : '#766854';
        g.beginPath();
        g.arc(p * 16 + Math.sin(p * 8) * 3, -p * 50, 4 + p * 9, 0, 7);
        g.fill();
      }
      if (burning) {
        const glow = g.createRadialGradient(0, -3, 1, 0, -3, 23);
        glow.addColorStop(0, '#ff9a0aba');
        glow.addColorStop(1, '#ff510000');
        g.globalAlpha = .94;
        g.fillStyle = glow;
        g.fillRect(-24, -27, 48, 48);
        for (let i = -2; i <= 2; i++) {
          const h = 20 - Math.abs(i) * 4 + Math.sin(now / 85 + i * 4) * 4;
          g.fillStyle = i % 2 ? '#ffb529' : '#ed551c';
          g.beginPath();
          g.moveTo(i * 4 - 5, 3);
          g.quadraticCurveTo(i * 4 - 3, -9, i * 4 + 4, -h);
          g.quadraticCurveTo(i * 4 + 2, -8, i * 4 + 5, 2);
          g.quadraticCurveTo(i * 4, 10 - Math.abs(i) * 2, i * 4 - 5, 3);
          g.fill();
          g.fillStyle = '#ffe483';
          g.beginPath();
          g.ellipse(i * 4, 1, 2.6, h * .26, .22, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.restore();
    }
    return;
  }
  blit(g, site(BUILDINGS[b.t].w, BUILDINGS[b.t].shore), x, y);
  const h = s.h * b.p;
  if (h > 2) g.drawImage(s.c, 0, (s.c.height * (s.h - h)) / s.h, s.c.width, (s.c.height * h) / s.h, x - s.ax, y - s.ay + s.h - h, s.w, h);
}

const LASTS = { hit: 300, dmg: 700, die: 5000, shot: 260, mark: 450, ping: 4000, holy: 900, hieu: 8000 };
function drawEffect(e, now) {
  const k = (now - e.at) / LASTS[e.k], [x, y] = iso(e.x, e.y);
  if (e.k === 'hit') {
    g.save();
    g.globalAlpha = 1 - k;
    g.translate(x, y - 16 + 18 * k * k);
    g.rotate(k * .65);
    g.beginPath();
    g.arc(0, 0, 3 + k * 13, 0, Math.PI * 2);
    g.strokeStyle = '#ffda83';
    g.lineWidth = 2 * (1 - k);
    g.stroke();
    for (let i = 0; i < 6; i++) {
      g.rotate(Math.PI / 3);
      g.fillStyle = i % 2 ? '#ff8b38' : '#fff7bf';
      g.fillRect(2 + k * 16, -1, 8 * (1 - k), 2);
    }
    g.restore();
  }
  if (e.k === 'mark') ring(x, y, 18 * (1 - k), e.color);
  if (e.k === 'hieu') {
    ring(x, y, 26 + 6 * Math.sin(now / 180), e.color);
    g.save();
    g.font = `bold ${15 / cam.z}px system-ui, sans-serif`;
    g.textAlign = 'center'; g.lineWidth = 4 / cam.z; g.strokeStyle = '#000'; g.fillStyle = e.color;
    g.strokeText(e.chu, x, y - 34); g.fillText(e.chu, x, y - 34);
    g.restore();
  }
  if (e.k === 'dmg') {
    g.save();
    g.globalAlpha = Math.max(0, 1 - k * k);
    g.font = 'bold 13px system-ui, sans-serif';
    g.textAlign = 'center';
    g.lineWidth = 3;
    g.strokeStyle = 'rgba(0,0,0,0.75)';
    g.fillStyle = e.v >= 20 ? '#ff6b4a' : '#ffe680';
    g.strokeText('-' + e.v, x, y - 28 - k * 26);
    g.fillText('-' + e.v, x, y - 28 - k * 26);
    g.restore();
  }
  if (e.k === 'holy') for (const d of [0, 0.25]) ring(x, y - k * 40, 22 * Math.max(0, 1 - k + d), '#ffe680');
  if (e.k === 'shot') {
    const [tx, ty] = iso(e.tx, e.ty), from = e.h ? 80 : 20, at = p => [x + (tx - x) * p, y - from + (ty - 12 - y + from) * p - Math.sin(p * Math.PI) * 22];
    const [px, py] = at(k), [nx, ny] = at(k + .01);
    g.save();
    g.translate(px, py);
    g.rotate(Math.atan2(ny - py, nx - px));
    if (e.rock) {
      g.rotate(k * 9);
      g.fillStyle = '#53493e';
      g.beginPath();
      g.arc(0, 0, 6, 0, 7);
      g.fill();
      g.fillStyle = '#c1b5a3';
      g.fillRect(-4, -3, 5, 3);
    } else {
      g.fillStyle = '#442a17';
      g.fillRect(-19, -1.5, 19, 3);
      g.fillStyle = '#ffdda2';
      g.fillRect(-19, -1, 19, 1);
      g.fillStyle = '#fff7df';
      g.beginPath();
      g.moveTo(2, 0);
      g.lineTo(-5, -3);
      g.lineTo(-5, 3);
      g.fill();
      g.fillRect(-19, -2, 4, 4);
    }
    g.restore();
  }
  if (e.k === 'die') {
    g.globalAlpha = Math.min(1, (1 - k) * 2);
    if (UNITS[e.t]) {
      g.save();
      g.translate(x, y);
      g.rotate((Math.min(1, k * 14) * -Math.PI * e.f) / 2);
      blit(g, unit(e.t, e.o, 0, 0, e.f), 0, 0);
      g.restore();
    } else {
      blit(g, site(BUILDINGS[e.t].w, BUILDINGS[e.t].shore), x, y);
      const [cx, cy] = iso(e.x + BUILDINGS[e.t].w / 2, e.y + BUILDINGS[e.t].w / 2);
      for (let i = 0; i < 9 && k < 0.5; i++) {
        g.beginPath();
        g.arc(cx + Math.sin(i * 2.4) * 46, cy + Math.cos(i * 1.7) * 20 - k * 120, 12 + k * 46, 0, 7);
        g.fillStyle = `rgba(120,104,82,${0.5 - k})`;
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }
}

function drawHarvest(u,x,y,phase) {
  const p = (phase + .25) % 1 * 3;
  if (p >= 1) return;
  g.save();
  g.translate(x, y - (u.a === 2 ? 10 : 4));
  g.scale(u.f,1);
  g.globalAlpha = 1 - p*p;
  g.fillStyle = u.a === 2 ? '#ffd18c' : u.a === 3 ? (u.task === 'gold' ? '#ffdc49' : '#e3e5ec')
    : u.task === 'berry' ? '#c23147' : u.task === 'meat' ? '#ad6042' : '#ecd465';
  for (let i = 0; i < 4; i++) {
    const picking = u.task === 'berry' || u.task === 'meat';
    const dx = picking ? 16 - 18*p + i : 21 + (i-2)*7*p;
    const dy = -Math.sin(p*Math.PI)*(6+i*3) - (picking ? p*6 : 0);
    g.fillRect(dx,dy,u.a === 2 ? 4 : 2.5,2);
  }
  g.restore();
}

function draw(now) {
  const z = cam.z * dpr, picked = new Set(sel);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#000'; // same as unexplored land
  g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(z, 0, 0, z, cv.width / 2 - cam.x * z, cv.height / 2 - cam.y * z);
  { // chỉ cắt phần mặt đất đang thấy: vẽ cả tấm bản đồ mỗi khung làm điện thoại tụt còn ~15 fps
    const k = land.width / (N * 64), hw = innerWidth / 2 / cam.z + 2, hh = innerHeight / 2 / cam.z + 2;
    const x0 = Math.max(-N * 32, cam.x - hw), x1 = Math.min(N * 32, cam.x + hw), y0 = Math.max(0, cam.y - hh), y1 = Math.min(N * 32, cam.y + hh);
    if (x1 > x0 && y1 > y0) g.drawImage(land, (x0 + N * 32) * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, x0, y0, x1 - x0, y1 - y0);
  }

  const halfW = innerWidth / 2 / cam.z + 110, halfH = innerHeight / 2 / cam.z + 130;
  const near = (x, y) => Math.abs(x - cam.x) < halfW && Math.abs(y - cam.y) < halfH;
  if (ripples.length) drawWater(now, near);
  const blink = flash && now - flash.at < 900 && Math.floor((now - flash.at) / 150) % 2 === 0 ? flash.id : null;

  // Flat things first, then everything upright from back to front.
  const list = [];
  for (const b of blds.values()) {
    const w = BUILDINGS[b.t].w, [x, y] = iso(b.x + w / 2, b.y + w / 2);
    if (!near(x, y)) continue;
    if (b.t === 'farm') drawBuilding(b, now);
    else list.push([b.x + b.y + w, () => drawBuilding(b, now)]);
    if (picked.has(b.id) || b.id === blink) diamond(b.x, b.y, w, null, b.id === blink ? '#fff3b0' : ringOf(b.o));
  }
  for (const e of fx) if (e.k === 'die') drawEffect(e, now);
  for (const r of res.values()) {
    const [x, y] = iso(r.x + 0.5, r.y + 0.5);
    if (!near(x, y)) continue;
    if (picked.has(r.id) || r.id === blink) ring(x, y, 24, '#fff3b0');
    if (r.t === 'meat' || r.t === 'fish') blit(g, nature(r.t, r.id), x, y);
    else list.push([r.x + r.y + 1, () => blit(g, nature(r.t, r.id), x, y)]);
  }
  for (const u of units.values()) {
    const [tx, ty] = pos(u, now), [x, y] = iso(tx, ty), big = BIG[u.t] || UP;
    if (!near(x, y)) continue;
    if (picked.has(u.id) || u.id === blink) ring(x, y, 12 * big, ringOf(u.o));
    list.push([tx + ty, () => {
      if (!UNITS[u.t].sea) {
        g.beginPath();
        g.ellipse(x + 2, y, big > UP ? 17 : 10, big > UP ? 6 : 4.4, 0, 0, 7);
        g.fillStyle = 'rgba(15,12,2,.32)';
        g.fill();
      }
      const pace = u.a === 1 ? 1.5 * UNITS[u.t].speed : u.a ? 0.95 : 0.3;
      if (u.a === 1 && !UNITS[u.t].sea && big > UP) {
        for (let i = 0; i < 3; i++) {
          const phase = (now / 460 + i / 3 + u.id * .17) % 1;
          g.beginPath();
          g.arc(x - u.f * (6 + phase * 14), y - phase * 5, 2 + phase * 4, 0, 7);
          g.fillStyle = 'rgba(224,193,131,' + (1 - phase) * .42 + ')';
          g.fill();
        }
      }
      const phase = (now * .001 * pace + u.id * 3 / FRAMES) % 1;
      const s = unit(u.t, u.o, u.a, Math.floor(phase * FRAMES), u.f, u.task), k = BIG[u.t] ? 1 : UP;
      g.drawImage(s.c, x - s.ax * k, y - s.ay * k, s.w * k, s.h * k);
      if (u.t === 'villager' && u.a >= 2 && u.a <= 4) { drawHarvest(u,x,y,phase); if (u.a < 4 && Math.random() < .06) battleSound(u.a === 2 ? 'chop' : 'mine', u); }
    }]);
  }
  list.sort((a, b) => a[0] - b[0]);
  for (const [, paint] of list) paint();
  for (const e of fx) if (e.k !== 'die') drawEffect(e, now);
  if (live && !$('chat').hidden && !$('hieu').hidden) ring(cam.x, cam.y, 26, '#fff'); // chỗ sắp được đánh dấu

  if (netVe === 1 && MucHinh.muc !== 'thap') { // bóng mây trôi; máy yếu (đã hạ độ nét) thì bỏ
    g.save();
    g.fillStyle = 'rgba(20,30,40,.13)';
    for (let i = 0; i < 6; i++) {
      const cx = ((now * .006 + i * 977) % (N * 90)) - N * 45, cy = (i * 613) % (N * 32);
      g.beginPath();
      g.ellipse(cx, cy, 260 + i * 37 % 140, 110 + i * 23 % 60, 0, 0, 7);
      g.ellipse(cx + 150, cy + 40, 170, 80, 0, 0, 7);
      g.fill();
    }
    g.restore();
  }
  if (live) {
    g.save();
    g.transform(32, 16, -32, 16, 0, 0);
    g.drawImage(fog, 0, 0);
    g.restore();
    diamond(0, 0, N, null, '#000'); // hide the thin seam along the edge of the map
  }
  { // ngày đêm: một vòng 8 phút, đêm chỉ tối nhẹ để vẫn chơi được
    const d = Math.sin(now / 480000 * 2 * Math.PI), a = Math.max(0, -d) * .3, dusk = Math.max(0, .35 - Math.abs(d)) * .4;
    if (a + dusk > .01) {
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = a > dusk ? `rgba(18,28,70,${a})` : `rgba(160,70,20,${dusk})`;
      g.fillRect(0, 0, cv.width, cv.height);
      g.restore();
    }
  }

  // Draw only the first unit's route to keep formations readable.
  const leader = units.get(sel[0]);
  if (leader?.o === me && leader.route?.length) {
    g.save();
    let from = iso(...pos(leader, now));
    g.lineWidth = 2;
    g.font = 'bold 12px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    leader.route.forEach(([tx, ty, attack], i) => {
      const [x, y] = iso(tx, ty);
      g.strokeStyle = attack === 2 ? '#84e4fc' : attack ? '#ff8866' : '#ffe39a';
      g.setLineDash([6, 4]);
      g.beginPath();
      g.moveTo(...from);
      g.lineTo(x, y);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = '#241d15';
      g.beginPath();
      g.arc(x, y, 9, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.fillStyle = g.strokeStyle;
      g.fillText(String(i + 1), x, y);
      from = [x, y];
    });
    g.restore();
  }

  for (const id of sel) {
    const home = blds.get(id);
    if (!home?.rally || home.o !== me) continue;
    const w = BUILDINGS[home.t].w;
    const [x, y] = iso(home.rally.x + .5, home.rally.y + .5);
    g.save();
    g.strokeStyle = '#ffe39a';
    g.lineWidth = 2;
    g.setLineDash([6, 6]);
    g.beginPath();
    g.moveTo(...iso(home.x + w / 2, home.y + w / 2));
    g.lineTo(x, y);
    g.stroke();
    g.setLineDash([]);
    g.translate(x, y);
    g.fillStyle = '#392414';
    g.fillRect(-2,-44,4,44);
    g.fillStyle = TEAM[me];
    g.beginPath();
    g.moveTo(0,-44);
    g.lineTo(25,-40 + 2 * Math.sin(now / 160));
    g.lineTo(0,-28);
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
  }
  for (const id of sel) {
    const e = get(id);
    if (!e?.hp) continue;
    if (UNITS[e.t]) {
      const [x, y] = iso(...pos(e, now));
      bar(x, y - 8 - 32 * (BIG[e.t] || UP), 22, e.hp / e.m);
    } else {
      const w = BUILDINGS[e.t].w, [x, y] = iso(e.x + w / 2, e.y + w / 2);
      bar(x, y - (e.t === 'farm' ? 20 : e.t === 'wall' ? 44 : e.t === 'wonder' ? 180 : e.t === 'tower' ? 120 : 84), w * 24, e.hp / e.m);
    }
  }
  if (placing && mouse.on && mouse.land) {
    for (const [x, y] of drag?.wall ? wallLine(drag.wall, ghostAt()) : [ghostAt()]) {
      const ok = canPlace(placing, x, y);
      diamond(x, y, BUILDINGS[placing].w, ok ? 'rgba(120,230,90,.4)' : 'rgba(235,60,40,.5)', ok ? '#b7f59a' : '#ff8a76');
      g.globalAlpha = 0.65;
      blit(g, building(placing, me, stock?.age ?? 0), ...iso(x, y));
      g.globalAlpha = 1;
    }
  }
  const finger = cham.size === 1 ? cham.values().next().value : null;
  const khoanh = finger?.khoanh && finger.keo ? finger : null;
  if (drag?.box || khoanh) {
    const { x, y } = khoanh?.dau ?? drag;
    const end = khoanh ?? mouse;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (khoanh) {
      g.fillStyle = '#fff3b025';
      g.fillRect(x, y, end.x - x, end.y - y);
    }
    g.strokeStyle = '#fff3b0';
    g.lineWidth = khoanh ? 2 : 1.2;
    g.strokeRect(x, y, end.x - x, end.y - y);
  }
  MucHinh.hau(g, { quang: .22, vien: .22 });
}

let resourceMap = false;
$('map-mode').onclick = () => {
  resourceMap = !resourceMap;
  $('map-mode').setAttribute('aria-pressed', String(resourceMap));
};
function drawMap(now) {
  const W = 440, k = W / (2 * N);
  mg.setTransform(1, 0, 0, 1, 0, 0);
  mg.clearRect(0, 0, W, W / 2);
  mg.setTransform(k, k / 2, -k, k / 2, W / 2, 0);
  mg.fillStyle = '#7b8f42';
  mg.fillRect(0, 0, N, N);
  mg.fillStyle = '#2f6f9e';
  for (let i = 0; i < N * N; i++) if (water[i]) mg.fillRect(i % N, Math.floor(i / N), 1.05, 1.05);
  for (const r of res.values()) {
    mg.fillStyle = { tree: '#30501f', berry: '#b5303a', gold: '#f2c832', stone: '#c3beb2', meat: '#b5303a', fish: '#cfe6f2' }[r.t];
    const size = resourceMap && r.t !== 'tree' ? 2.8 : 1;
    mg.fillRect(r.x + .5 - size/2, r.y + .5 - size/2, size, size);
  }
  mg.drawImage(fog, 0, 0);
  mg.globalCompositeOperation = 'lighter';
  mg.fillStyle = '#26281e';
  mg.fillRect(0, 0, N, N);
  mg.globalCompositeOperation = 'source-over';
  for (const b of blds.values()) { mg.fillStyle = TEAM[b.o]; mg.fillRect(b.x, b.y, BUILDINGS[b.t].w, BUILDINGS[b.t].w); }
  if (!resourceMap) for (const u of units.values()) { mg.fillStyle = '#fff'; mg.fillRect(u.x - 1.3, u.y - 1.3, 2.6, 2.6); mg.fillStyle = TEAM[u.o]; mg.fillRect(u.x - 0.9, u.y - 0.9, 1.8, 1.8); }
  const lead = units.get(sel[0]);
  if (lead?.o === me) {
    let x = lead.x, y = lead.y;
    mg.lineWidth = 2/k;
    for (const [tx,ty,attack] of lead.route || []) {
      mg.strokeStyle = attack ? '#ff7950' : '#ffeb80';
      mg.beginPath();
      mg.moveTo(x,y);
      mg.lineTo(tx,ty);
      mg.stroke();
      x = tx; y = ty;
    }
    mg.strokeStyle = '#fff';
    mg.strokeRect(lead.x-2,lead.y-2,4,4);
  }
  for (const e of fx) if (e.k === 'ping' || e.k === 'hieu') {
    mg.strokeStyle = e.color ?? '#ff3b22';
    mg.lineWidth = 0.8;
    const s = 3 + (((now - e.at) / 60) % 10);
    mg.strokeRect(e.x - s / 2, e.y - s / 2, s, s);
  }
  mg.strokeStyle = '#d9b46a';
  mg.lineWidth = 1.5 / k;
  mg.strokeRect(0, 0, N, N);
  mg.setTransform(1, 0, 0, 1, 0, 0);
  const s = k / 32, w = innerWidth / cam.z, h = innerHeight / cam.z;
  mg.strokeStyle = '#fff';
  mg.lineWidth = 2;
  mg.strokeRect((cam.x - w / 2) * s + W / 2, (cam.y - h / 2) * s, w * s, h * s);
}

let last = performance.now();
MucHinh.hang($('cd-hinh'));
MucHinh.khiDoi = () => { netVe = 1; resize(); };
function loop(now) {
  const dt = Math.min(0.1, (now - last) / 1000), step = (1000 * dt) / cam.z;
  veCham = now - last > Math.max(22, 1400 * MucHinh.chuKy) && now - last < 500 ? veCham + 1 : Math.max(0, veCham - .5);
  if (veCham > 45 && dpr > 1) { netVe *= .8; veCham = 0; resize(); }
  last = now;
  if (live) {
    const edge = (a, b, v, max) => (held.has(b) || (mouse.on && v > max - 6)) - (held.has(a) || (mouse.on && v < 6));
    cam.x += step * edge('ArrowLeft', 'ArrowRight', mouse.x, innerWidth);
    cam.y += step * edge('ArrowUp', 'ArrowDown', mouse.y, innerHeight);
    const [x, y] = toTile(cam.x, cam.y).map(v => Math.min(N, Math.max(0, v)));
    [cam.x, cam.y] = iso(x, y);
    drawMap(now);
  } else nhinSanh(now);
  fx = fx.filter(e => now - e.at < LASTS[e.k]);
  draw(now);
  requestAnimationFrame(loop);
}

// ---------- bottom panel ----------

const costText = cost => Object.entries(cost).map(([k, v]) => `${v} ${GOODS[k]}`).join(', ');

// Everything the current selection can be told to do.
function commands() {
  const mine = sel.map(get).filter(e => e?.o === me), done = finished(), b = blds.get(sel[0]);
  const make = (t, d, name, run) => ({ t, pic: t, key: d.key || 'V', text: `${name}: ${costText(t === 'age' ? d.cost : price(t, stock))}`, why: refuse(t, stock, done), run });
  if (mine.some(e => e.t === 'villager')) return Object.entries(BUILDINGS).filter(([, d]) => !d.shore || water.includes(1)).map(([t, d]) => make(t, d, stats(t, stock.tech).name, () => { placing = t; }));
  if (!production() && (mine.length !== 1 || b?.p !== 1)) return [];
  const train = (t, batch) => send({ c: 'train', id: b.id, ids: sel, t, count: UNITS[t] && (batch || $('batch').getAttribute('aria-pressed') === 'true') ? 5 : 1 });
  const list = Object.entries(UNITS).filter(([, d]) => d.from === b.t).map(([t, d]) => make(t, d, stats(t, stock.tech).name, batch => train(t, batch)));
  const busy = new Set([...blds.values()].filter(v => v.o === me).flatMap(v => v.q || []));
  // Of each chain of technologies only the next step is shown.
  for (const [t, d] of Object.entries(TECHS))
    if (d.at === b.t && !stock.tech.has(t) && !busy.has(t) && (!d.needs || stock.tech.has(d.needs)) && d.age <= stock.age + 1)
      list.push({ ...make(t, { ...d, key: '▲' }, d.name, () => train(t)), pic: d.pic });
  if (b.t === 'market') {
    const fair = stock.tech.has('gold2'), sellGold = fair ? 100 : 75, buyGold = fair ? 100 : 130;
    for (const k of ['f', 'w', 's']) {
      list.push({ t: `sell-${k}`, pic: k, key: '−', text: `Bán 100 ${GOODS[k]} → ${sellGold} vàng`, why: stock[k] < 100 ? `Thiếu ${GOODS[k]}` : '', run: () => send({ c: 'trade', side: 'sell', k }) });
      list.push({ t: `buy-${k}`, pic: k, key: '+', text: `Mua 100 ${GOODS[k]} (${buyGold} vàng)`, why: stock.g < buyGold ? 'Thiếu vàng' : '', run: () => send({ c: 'trade', side: 'buy', k }) });
    }
  }
  if (b.t === 'tc' && AGES[stock.age + 1] && !busy.has('age')) list.push(make('age', AGES[stock.age + 1], 'Lên ' + AGES[stock.age + 1].name, () => train('age')));
  return list.filter(c => c.why !== NOT_OURS);
}

function use(c, batch = false) {
  if (!c) return;
  if (c.why) { SOUND.no(); toast(c.why, true); } else { SOUND.pick(); c.run(batch); }
}

// Rebuild a part of the page only when it changed, so clicks and keyboard focus are not lost.
const shown = {};
function fill(id, html) {
  if (shown[id] === html) return;
  shown[id] = html;
  $(id).innerHTML = html;
}

for (const k of 'fwgs') {
  const label = $(k).parentElement;
  label.tabIndex = 0;
  label.setAttribute('role','button');
  label.onclick = () => {
    const workers = [...units.values()].filter(u => u.o === me && RES[u.task]?.gives === k);
    if (!workers.length) return toast('Chưa có dân khai thác ' + GOODS[k]);
    const next = workers[(workers.findIndex(u => u.id === sel[0])+1) % workers.length];
    choose([next.id]);
    lookAt(next);
  };
  label.onkeydown = e => {
    if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      e.stopPropagation();
      label.click();
    }
  };
}
const nhomViec = [['idle','Đang rảnh'], ['f','Kiếm thức ăn'], ['w','Đốn gỗ'], ['g','Khai vàng'], ['s','Khai đá'], ['other','Xây dựng / việc khác']];
const nutViec = nhomViec.map(([k, title]) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.job = k;
  const label = document.createElement('span'), count = document.createElement('b');
  label.textContent = title;
  button.append(label, count);
  $('econ-jobs').append(button);
  return { k, button, count };
});
function danTheoViec() {
  const buckets = Object.fromEntries(nhomViec.map(([k]) => [k, []]));
  for (const u of units.values()) {
    if (u.o !== me || u.t !== 'villager') continue;
    const resource = RES[u.task]?.gives;
    buckets[u.idle ? 'idle' : Object.hasOwn(buckets, resource) ? resource : 'other'].push(u);
  }
  return buckets;
}
function veKinhTe() {
  const buckets = danTheoViec();
  $('gieo').checked = !!stock.gieo;
  const count = Object.values(buckets).reduce((n, list) => n + list.length, 0);
  const info = count + ' dân · ' + buckets.idle.length + ' đang rảnh';
  const summary = $('econ-summary');
  if (summary.textContent !== info) summary.textContent = info;
  for (const { k, button, count: badge } of nutViec) {
    const n = buckets[k].length;
    if (badge.textContent !== String(n)) badge.textContent = String(n);
    const unavailable = String(!n);
    if (button.getAttribute('aria-disabled') !== unavailable) button.setAttribute('aria-disabled', unavailable);
  }
}
$('econ-open').onclick = () => {
  if (!live || watching || $('econ').open) return;
  veKinhTe();
  $('econ').showModal();
};
$('econ-jobs').onclick = e => {
  const job = e.target.closest('button')?.dataset.job;
  const list = job && danTheoViec()[job];
  if (!list?.length) return veKinhTe();
  $('econ').close();
  choose(list.map(u => u.id));
  lookAt(list[0]);
};
$('home-base').onclick = () => {
  const homes = [...blds.values()].filter(v => v.o === me && v.t === 'tc' && v.p === 1);
  const b = homes[(homes.findIndex(v => v.id === sel[0]) + 1) % homes.length];
  if (b) { choose([b.id]); lookAt(b); }
  else toast('Không có nhà chính');
};
$('all-army').onclick = () => {
  if (watching) return;
  const army = [...units.values()].filter(u => u.o === me && u.t !== 'villager' && UNITS[u.t].atk);
  if (army.length) choose(army.map(u => u.id));
  else toast('Chưa có quân chiến đấu');
};
function hud() {
  if (!stock) return;
  veNhomCham();
  if ($('econ').open) veKinhTe();
  $('touch-route').disabled = watching || !sel.some(id => units.get(id)?.o === me && !units.get(id).load);
  for (const k of 'fwgs') $(k).textContent = stock[k];
  $('pop').textContent = `${stock.pop}/${stock.cap}`;
  $('pop').parentElement.style.setProperty('--capacity', Math.min(100,100*stock.pop/Math.max(1,stock.cap))+'%');
  $('pop').className = stock.pop >= stock.cap && stock.cap < POP_MAX ? 'full' : '';
  $('age').textContent = AGES[stock.age].name;
  const jobs = { f:0, w:0, g:0, s:0 };
  for (const u of units.values()) {
    const resource = RES[u.task]?.gives;
    if (u.o === me && resource in jobs) jobs[resource]++;
  }
  for (const k of 'fwgs') {
    const label = $(k).parentElement;
    label.dataset.workers = jobs[k];
    label.title = GOODS[k] + ' · ' + jobs[k] + ' đang khai thác · Nhấn để tìm từng dân';
    label.setAttribute('aria-label', GOODS[k] + ' ' + stock[k] + ', ' + jobs[k] + ' đang khai thác');
  }
  $('tactics').hidden = !hasArmy();
  const stances = new Set(armySelected().map(id => units.get(id).stance || 'active'));
  if (document.activeElement !== $('stance')) $('stance').value = stances.size === 1 ? [...stances][0] : '';
  if ((advancing || patrolling) && $('tactics').hidden) aimAttack(false);
  $('advance').setAttribute('aria-pressed', String(advancing));
  $('rally').hidden = !production();
  $('explore').hidden = watching || !sel.length || sel.some(id => units.get(id)?.o !== me || units.get(id).t !== 'scout');
  $('lap').setAttribute('aria-pressed', String(!!blds.get(sel[0])?.lap));
  $('chuong').setAttribute('aria-pressed', String(!!stock.chuong));
  $('clear-flag').hidden = !sel.some(id => blds.get(id)?.rally);
  const idle = idlers().length;
  $('idle').textContent = 'Dân rảnh: ' + idle;
  $('idle').className = idle ? 'some' : '';

  fill('buttons', commands().map((c, i) =>
    `<button data-i="${i}" class="${c.why ? 'off' : ''}" aria-label="${c.text}${UNITS[c.t] ? ' · Shift để luyện 5' : ''}${c.why ? '. ' + c.why : ''}"><img src="${icon(c.pic, me)}" alt=""><kbd>${c.key}</kbd></button>`).join(''));

  const list = sel.map(get), e = list[0];
  $('info').className = list.length > 1 ? 'many' : '';
  if (!e) return fill('info', '<p class="tip">Chọn dân để xây nhà và khai thác. Chọn nhà chính để tạo thêm dân.</p>');
  if (list.length > 1 && production()) return fill('info', list.map(v =>
    `<button class="producer" data-id="${v.id}" title="${defOf(v).name} · ${v.q.length} đang chờ"><img src="${icon(v.t, v.o)}" alt="${defOf(v).name}"><b>${v.q.length}</b></button>`).join(''));
  if (list.length > 1) return fill('info', list.map(u => `<button data-id="${u.id}" aria-label="${defOf(u).name}"><img src="${icon(u.t, u.o)}" alt=""></button>`).join(''));
  const d = e.o === me ? stats(e.t, stock.tech) : defOf(e);
  fill('info', `<img src="${icon(e.t, e.o)}" alt=""><h2>${d.name}${e.o !== me && players[e.o] ? ` (${esc(players[e.o].name)})` : ''}</h2>`
    + (e.hp ? '<progress id="hp" aria-label="Máu"></progress>' : '') + '<p id="more"></p><progress id="work" aria-label="Tiến độ" max="1"></progress>'
    + `<div id="queue">${(e.q || []).map((t,i) => `<button data-index="${i}" data-type="${t}" title="Huỷ ${item(t,stock.age).name}, hoàn tiền" aria-label="Huỷ ${item(t,stock.age).name}"><img src="${icon(t === 'age' ? t : TECHS[t]?.pic || t, me)}" alt=""></button>`).join('')}</div>`);
  if (e.hp) { $('hp').max = e.m; $('hp').value = e.hp; }
  const now = e.q?.[0], time = now && item(now, stock.age).time;
  $('work').hidden = !(e.p < 1 || now);
  $('work').value = e.p < 1 ? e.p : now ? e.qt / time : 0;
  $('more').textContent = [
    e.advancing && 'Đang tiến công',
    e.hp && `Máu ${e.hp}/${e.m}`,
    d.atk > 0 && `Đánh ${d.atk}`,
    d.range > 0 && `Tầm ${d.range}`,
    e.load && `Chở ${e.load.length}/${CARGO}`,
    (d.arm || d.prc) && `Giáp ${d.arm || 0}/${d.prc || 0}`,
    d.bonus && `Khắc ${Object.entries(d.bonus).map(([k, v]) => `${({ inf: 'bộ', arch: 'cung', cav: 'kỵ', siege: 'máy', priest: 'thầy tu', wall: 'tường', tower: 'chòi' }[k] || k)} +${v}`).join(', ')}`,
    e.c && e.n ? `Đang mang ${e.n} ${GOODS[e.c]}` : '',
    (res.has(e.id) || e.t === 'farm') && e.n ? `Còn ${e.n} ${GOODS[RES[e.t].gives]}` : '',
    e.nup && `${e.nup} dân đang nấp`,
    UNITS[e.lap] && `Luyện lặp ${stats(e.lap, stock.tech).name}`,
    e.p < 1 && 'Đang xây',
    UNITS[now] && e.qt >= time && 'Cần xây thêm nhà dân',
  ].filter(Boolean).join(' · ');
}

const idlers = () => [...units.values()].filter(u => u.o === me && u.t === 'villager' && u.idle);
function nextIdle(all = false) {
  if (all) {
    const idle = idlers();
    if (idle.length) { choose(idle.map(u => u.id)); lookAt(idle[0]); }
    return;
  }
  const list = idlers(), u = list[(list.findIndex(v => v.id === sel[0]) + 1) % list.length];
  if (u) { choose([u.id]); lookAt(u); }
}

function production() {
  const b = blds.get(sel[0]);
  return !watching && b?.o === me && Object.values(UNITS).some(d => d.from === b.t)
    && sel.every(id => {
      const v = blds.get(id);
      return v?.o === me && v.p === 1 && v.t === b.t;
    });
}

function armySelected() {
  return watching ? [] : sel.filter(id => {
    const u = units.get(id);
    return u?.o === me && u.t !== 'villager' && UNITS[u.t].atk;
  });
}
const hasArmy = () => armySelected().length > 0;
$('stance').onchange = ({ target }) => {
  const ids=armySelected(), stance=target.value;
  if (ids.length && stance) {
    send({ c:'stance', ids, stance });
    toast('Thế quân: ' + target.selectedOptions[0].textContent);
  }
  target.blur();
};

function aimAttack(value) {
  advancing = value;
  patrolling = false;
  $('patrol').setAttribute('aria-pressed','false');
  cv.classList.toggle('aim', value);
  $('advance').setAttribute('aria-pressed', String(value));
  if (value) { datNoiCham(false); placing = null; toast('Chọn đích tiến công' + (dtTouch.matches ? '' : ' · Esc để hủy')); }
}
$('advance').onclick = () => aimAttack(!advancing);
function aimPatrol() {
  if (!live || !hasArmy()) return;
  const next = !patrolling;
  aimAttack(false);
  patrolling = next;
  cv.classList.toggle('aim',next);
  $('patrol').setAttribute('aria-pressed',String(next));
  if (next) { datNoiCham(false); placing=null; toast('Chọn đích tuần tra · Quân tự đi qua lại'); }
}
$('patrol').onclick = aimPatrol;
$('halt').onclick = () => { aimAttack(false); send({ c: 'stop', ids: sel }); };
$('explore').onclick = () => { aimAttack(false); send({ c: 'explore', ids: sel }); toast('Ngựa tự đi do thám. Ra lệnh khác để dừng.'); };
$('lap').onclick = () => {
  const on = !blds.get(sel[0])?.lap;
  send({ c: 'lap', id: sel[0], ids: sel, on });
  toast(on ? 'Luyện lặp: bấm loại quân muốn luyện liên tục' : 'Đã tắt luyện lặp');
};
$('chuong').onclick = () => {
  if (!live || watching || !stock) return;
  send({ c: 'chuong', on: !stock.chuong });
  if (!stock.chuong) SOUND.alarm();
  toast(stock.chuong ? 'Hết báo động, dân ra làm tiếp' : 'Báo động! Dân chạy vào nhà chính và chòi canh', !stock.chuong);
};
$('gieo').onchange = e => send({ c: 'gieo', on: e.target.checked });
$('clear-flag').onclick = () => send({ c: 'rally', id: sel[0], ids: sel, clear: true });
$('shape').onchange = () => $('shape').blur();

function choose(ids) {
  aimAttack(false);
  datNoiCham(false);
  sel = ids.slice(0, POP_MAX);
  placing = null;
  if (sel.length) SOUND.pick();
  hud();
}

$('buttons').onclick = e => { const b = e.target.closest('button'); if (b) use(commands()[b.dataset.i], e.shiftKey); };
$('buttons').onmouseover = $('buttons').onfocusin = e => { $('hint').textContent = e.target.closest('button')?.ariaLabel ?? ''; };
$('buttons').onmouseleave = () => { $('hint').textContent = ''; };
$('info').onclick = e => {
  const b = e.target.closest('button');
  if (b?.dataset.id) choose([+b.dataset.id]);
  else if (b) send({ c: 'cancel', id: sel[0], index: +b.dataset.index, t: b.dataset.type });
};
$('idle').onclick = e => nextIdle(e.shiftKey);
$('batch').onclick = () => {
  const on = $('batch').getAttribute('aria-pressed') !== 'true';
  $('batch').setAttribute('aria-pressed', String(on));
  $('batch').textContent = on ? 'Luyện ×5' : 'Luyện ×1';
};
$('pause').onclick = () => send({ c: 'pause' });
$('mo-cai-dat').onclick = () => { const lang = document.getElementById('lang-switch'); if (lang) $('fullscreen').before(lang); $('cai-dat').showModal(); };
$('lobby-cai-dat').onclick = $('mo-cai-dat').onclick;
$('save').onclick = () => { $('cai-dat').close(); send({ c: 'save' }); };
const fsBtn = $('fullscreen');
if (fsBtn) {
  fsBtn.onclick = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  };
  document.addEventListener('fullscreenchange', () => {
    fsBtn.textContent = document.fullscreenElement ? 'Thoát toàn màn hình' : 'Toàn màn hình';
  });
}
$('speed').onclick = e => { if (e.target.dataset.n) send({ c: 'speed', n: +e.target.dataset.n }); };
const paceSel = $('pace');
if (paceSel) paceSel.onchange = () => { send({ c: 'pace', n: +paceSel.value }); paceSel.blur(); };
let giftTo = 0;
$('who').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  giftTo = +b.dataset.p;
  $('gift-to').textContent = `Tặng ${players[giftTo].name}`;
  $('gift').showModal();
};
$('gift').onclick = e => {
  const k = e.target.dataset.k;
  if (!k) return;
  const why = ![...finished()].includes('market') ? 'Cần có Chợ để tặng' : stock[k] < 100 ? 'Thiếu ' + GOODS[k] : '';
  if (why) { SOUND.no(); toast(why, true); } else { SOUND.order(); send({ c: 'gift', to: giftTo, k }); }
};
$('chat').onsubmit = e => {
  e.preventDefault();
  if ($('line').value.trim()) send({ c: 'say', text: $('line').value, team: $('only').checked });
  $('line').value = '';
  $('chat').hidden = live;
  $('line').blur();
};
$('line').onkeydown = e => { if (e.key === 'Escape') { $('chat').hidden = live; $('line').blur(); } };
$('nhan').onclick = e => { $('chat').hidden = !$('chat').hidden; e.currentTarget.blur(); };
$('hieu').innerHTML = HIEU.map(([chu, mau], i) => `<button type="button" data-i="${i}" style="--mau:${mau}">${chu}</button>`).join('');
$('hieu').onclick = e => {
  if (!e.target.dataset.i) return;
  const [x, y] = toTile(cam.x, cam.y).map(v => Math.min(N, Math.max(0, v))); // đánh dấu giữa màn hình đang xem
  send({ c: 'hieu', i: +e.target.dataset.i, x, y });
  $('chat').hidden = true;
};
$('quit').onclick = () => { $('cai-dat').close(); if (confirm('Đầu hàng và kết thúc trận?')) send({ c: 'resign' }); };

// ---------- mouse and keyboard ----------

function pick(wx, wy) {
  const now = performance.now();
  let best = null, close = 1e9;
  for (const u of units.values()) {
    const [x, y] = iso(...pos(u, now)), big = BIG[u.t] || UP, dx = (wx - x) / big, dy = (wy - y + 16 * big) / big;
    if (Math.abs(dx) < 11 && Math.abs(dy) < 20 && Math.hypot(dx, dy) < close) { best = u; close = Math.hypot(dx, dy); }
  }
  if (best) return best;
  const [tx, ty] = toTile(wx, wy), hits = [];
  for (const b of blds.values()) {
    const w = BUILDINGS[b.t].w, [x, y] = iso(b.x, b.y);
    if ((tx >= b.x && ty >= b.y && tx < b.x + w && ty < b.y + w) || (b.p === 1 && solid(building(b.t, b.o, who[b.o]?.age ?? 0), wx - x, wy - y))) hits.push([b.x + b.y + w, b]);
  }
  for (const r of res.values()) {
    const [x, y] = iso(r.x + 0.5, r.y + 0.5);
    if (Math.abs(wx - x) < 42 && Math.abs(wy - y) < 90 && solid(nature(r.t, r.id), wx - x, wy - y)) hits.push([r.x + r.y + 1, r]);
  }
  return hits.sort((a, b) => b[0] - a[0])[0]?.[1];
}

function command(tx, ty, target, append = false) {
  if (production()) {
    send({ c: 'rally', id: sel[0], ids: sel, x: tx, y: ty, source: target?.id });
    SOUND.order();
    return;
  }
  const advance = advancing, patrol = patrolling;
  aimAttack(false);
  if (advance || patrol) target = null;
  const ids = sel.filter(id => units.get(id)?.o === me);
  if (!ids.length) return;
  if (ids.every(id => units.get(id).load)) target = null; // a loaded transport unloads where it is sent
  send({ c: target ? 'act' : 'move', ids, advance, patrol, append, shape: $('shape').value, id: target?.id, x: tx, y: ty });
  SOUND.order();
  if (target) flash = { id: target.id, at: performance.now() };
  else fx.push({ k: 'mark', x: tx, y: ty, color: patrol ? '#84e4fc' : advance ? '#ff7054' : '#fff3b0', at: performance.now() });
}

function place(more) {
  const [x, y] = ghostAt();
  if (!canPlace(placing, x, y)) { SOUND.no(); return toast('Không xây được ở đây', true); }
  const why = refuse(placing, stock, finished());
  if (why) { placing = null; SOUND.no(); return toast(why, true); }
  send({ c: 'build', t: placing, ids: sel.filter(id => units.has(id)), x, y });
  SOUND.order();
  if (!more) placing = null;
}

// Tiles of a wall from one point to another, without diagonal gaps.
function wallLine([x0, y0], [x1, y1]) {
  const out = [[x0, y0]];
  for (let x = x0, y = y0; x !== x1 || y !== y1; out.push([x, y]))
    if (Math.abs(x1 - x) >= Math.abs(y1 - y)) x += Math.sign(x1 - x); else y += Math.sign(y1 - y);
  return out;
}

// Cảm ứng dùng lệnh xác nhận riêng, không mô phỏng chuột phải.
const cham = new Map();
let lenhCham = false, noiCham = false, daNoiCham = false, boGoiYNgang = false, chamTruoc = null;
const DO_DAI_KEO = 8, TG_CHAM_DUP = 350, KC_CHAM_DUP = 34;
const chamThat = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
const dtDoc = matchMedia('(orientation: portrait)');
const dtTouch = matchMedia('(any-pointer: coarse)');
function hienGoiYNgang() {
  $('rotate-tip').hidden = !live || $('panel').hidden || !dtTouch.matches || !dtDoc.matches || boGoiYNgang;
}
$('rotate-keep').onclick = () => { boGoiYNgang=true; hienGoiYNgang(); };
function khiDoiKhung() {
  cham.clear(); chamTruoc=null; chamBanDo=null; mouse.on=false;
  hienGoiYNgang();
}
addEventListener('resize',khiDoiKhung);
dtDoc.addEventListener?.('change',khiDoiKhung);
function datLenhCham(bat) {
  lenhCham = !!bat;
  if (lenhCham) { chamTruoc = null; datNoiCham(false); }
  $('touch-order').setAttribute('aria-pressed', String(lenhCham));
  $('touch-help').textContent = lenhCham ? 'Chạm đất, địch hoặc tài nguyên' : 'Kéo: xem · Chạm đúp rồi kéo: khoanh quân';
}
function datNoiCham(bat) {
  const was = noiCham;
  noiCham = !!bat;
  daNoiCham = false;
  $('touch-route').setAttribute('aria-pressed', String(noiCham));
  if (noiCham) {
    datLenhCham(false);
    chamTruoc = null;
    $('touch-help').textContent = 'Chạm các điểm đến · Hủy để thoát chế độ';
  } else if (was && !lenhCham) {
    $('touch-help').textContent = 'Kéo: xem · Chạm đúp rồi kéo: khoanh quân';
  }
}
function themDiemCham(tx, ty) {
  const ids = sel.filter(id => units.get(id)?.o === me && !units.get(id).load);
  if (!ids.length) return datNoiCham(false);
  send({ c: 'move', ids, x: tx, y: ty, append: daNoiCham, shape: $('shape').value });
  daNoiCham = true;
  fx.push({ k: 'mark', x: tx, y: ty, color: '#84e4fc', at: performance.now() });
  SOUND.order();
}
$('touch-route').onclick = () => {
  if (!live || $('touch-route').disabled) return;
  const on = !noiCham;
  if (on) { placing = null; aimAttack(false); }
  datNoiCham(on);
};
$('touch-order').onclick = () => {
  if (!live) return;
  if (!sel.some(id => units.get(id)?.o === me) && !production()) return toast('Chọn quân, dân hoặc nhà sản xuất trước', true);
  datLenhCham(!lenhCham);
};
$('touch-cancel').onclick = () => {
  placing = null; aimAttack(false); datLenhCham(false); datNoiCham(false); datLuuNhom(false);
};
function diemCham(e) { return { x: e.clientX, y: e.clientY }; }
function phongTai(x, y, tyLe, xMoi = x, yMoi = y) {
  const [a, b] = toWorld(x, y);
  cam.z = Math.min(2, Math.max(.5, cam.z * tyLe));
  const [c, d] = toWorld(xMoi, yMoi);
  cam.x += a - c; cam.y += b - d;
}
function keoCham(e) {
  const p = cham.get(e.pointerId);
  if (!p) return;
  const q = diemCham(e), ds = [...cham.values()];
  if (ds.length > 1) {
    p.keo = true;
    const khac = ds.find(d => d !== p);
    if (ds.length === 2 && khac) {
      khac.keo = true;
      const r = Math.hypot(p.x-khac.x, p.y-khac.y);
      const n = Math.hypot(q.x-khac.x, q.y-khac.y);
      if (r > 2 && n > 2) phongTai((p.x+khac.x)/2,(p.y+khac.y)/2,n/r,(q.x+khac.x)/2,(q.y+khac.y)/2);
    }
  } else if (p.keo || Math.hypot(q.x-p.dau.x,q.y-p.dau.y) > DO_DAI_KEO) {
    p.keo = true;
    if (!p.khoanh) {
      cam.x -= (q.x-p.x)/cam.z; cam.y -= (q.y-p.y)/cam.z;
    }
  } else return;
  Object.assign(p,q);
}
cv.addEventListener('pointermove',e=>{ if (e.pointerType !== 'touch' || !chamThat) keoCham(e); });
function batCham(e) {
  if (!live) return;
  mouse.on=false;
  const q=diemCham(e);
  const nhieuNgon = cham.size > 0;
  if (nhieuNgon) for (const p of cham.values()) { p.keo = true; p.khoanh = false; }
  // Lần chạm thứ hai vẫn là chạm thường cho đến khi kéo quá ngưỡng.
  const khoanh = !nhieuNgon && !watching && !lenhCham && !noiCham && !placing && !advancing && !patrolling
    && chamTruoc && performance.now() - chamTruoc.at < TG_CHAM_DUP
    && Math.hypot(q.x-chamTruoc.x,q.y-chamTruoc.y) <= KC_CHAM_DUP;
  chamTruoc = null;
  cham.set(e.pointerId, {...q, dau:q, keo:nhieuNgon, khoanh:!!khoanh});
}
function xoaCham(e) {
  if (cham.delete(e.pointerId)) chamTruoc = null;
}
for (const type of ['pointercancel','lostpointercapture'])
  cv.addEventListener(type,e => { if(e.pointerType !== 'touch' || !chamThat) xoaCham(e); });
function thaCham(e) {
  const p = cham.get(e.pointerId);
  xoaCham(e);
  if (!p || !live) return;
  const { clientX:x, clientY:y } = e, now = performance.now();
  const moved = p.keo || Math.hypot(x-p.dau.x,y-p.dau.y) > DO_DAI_KEO;
  if (p.khoanh && moved) {
    click = { at: 0 };
    if (!watching && !lenhCham && !noiCham && !placing && !advancing && !patrolling)
      choose(unitsInBox(p.dau.x, p.dau.y, x, y, now));
    return;
  }
  if (moved) return;
  const w = toWorld(x,y), hit = pick(...w);
  const [tx,ty] = toTile(...w);
  if (advancing || patrolling) { command(tx,ty,null); datLenhCham(false); }
  else if (placing) {
    Object.assign(mouse,diemCham(e),{land:true});
    place(false);
  } else if (noiCham) themDiemCham(tx,ty);
  else if (lenhCham) { command(tx,ty,hit); datLenhCham(false); }
  else {
    if (!p.khoanh && !watching) chamTruoc = { x, y, at:now };
    if (!drag2(now, hit)) choose(hit ? [hit.id] : []);
    else if (blds.has(hit.id)) choose(sameBuildings(hit));
    else {
      // Chạm 2 lần không kéo: chọn quân cùng loại trong vùng đang thấy.
      choose(unitsInBox(0, 0, innerWidth, innerHeight, now, u => u.t === hit.t));
    }
  }
}
// Safari: Touch Events làm kênh chính; chặn thao tác trang và không chạy lặp Pointer Events.
function suKienCham(t) {
  return {pointerId:t.identifier,clientX:t.clientX,clientY:t.clientY};
}
function ngheCham(node, handlers) {
  for (const [type, fn] of Object.entries(handlers))
    node.addEventListener(type, e => {
      if (!live || !chamThat) return;
      if (e.cancelable) e.preventDefault();
      for (let i=0; i<e.changedTouches.length; i++) fn(suKienCham(e.changedTouches[i]));
    }, {passive:false});
}
ngheCham(cv,{touchstart:batCham,touchmove:keoCham,touchend:thaCham,touchcancel:xoaCham});
cv.onpointerdown = e => {
  if (!live) return;
  if (e.pointerType === 'touch') {
    if (chamThat) return;
    batCham(e);
    try { cv.setPointerCapture(e.pointerId); } catch {}
    return;
  }
  if (e.button === 0 && (advancing || patrolling)) return command(...toTile(...toWorld(e.clientX, e.clientY)), null, e.shiftKey);
  if (e.button === 0 && placing === 'wall') {
    drag = { x: e.clientX, y: e.clientY, wall: ghostAt() };
    cv.setPointerCapture(e.pointerId);
  } else if (e.button === 0 && placing) place(e.shiftKey);
  else if (e.button === 0) {
    drag = { x: e.clientX, y: e.clientY, box: false };
    cv.setPointerCapture(e.pointerId);
  } else if (e.button === 2 && placing) placing = null;
  else if (e.button === 2) {
    const w = toWorld(e.clientX, e.clientY);
    command(...toTile(...w), pick(...w), e.shiftKey);
  }
};
for (const type of ['pointermove', 'pointerdown']) addEventListener(type, e => {
  Object.assign(mouse, { x: e.clientX, y: e.clientY, on: e.pointerType !== 'touch', land: e.target === cv });
}, true);
addEventListener('pointermove', e => {
  if (drag && !drag.wall && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.box = true;
});
document.documentElement.addEventListener('pointerleave', () => { mouse.on = false; });
cv.onpointerup = e => {
  if (e.pointerType === 'touch') { if (!chamThat) thaCham(e); return; }
  if (!drag || e.button !== 0) return;
  if (drag.wall) {
    const why = refuse('wall', stock, finished()), ids = sel.filter(id => units.has(id));
    if (why) { SOUND.no(); toast(why, true); }
    else for (const [x, y] of wallLine(drag.wall, ghostAt())) if (canPlace('wall', x, y)) send({ c: 'build', t: 'wall', ids, x, y });
    drag = null;
    if (!e.shiftKey) placing = null;
    return;
  }
  const { x, y, box } = drag, now = performance.now();
  drag = null;
  let ids;
  if (box) ids = unitsInBox(x, y, e.clientX, e.clientY, now);
  else {
    const hit = pick(...toWorld(x, y));
    ids = hit ? [hit.id] : [];
    if (drag2(now, hit)) ids = blds.has(hit.id) ? sameBuildings(hit) : unitsInBox(0, 0, innerWidth, innerHeight, now, u => u.t === hit.t);
  }
  const mine = id => units.get(id)?.o === me;
  const sameType = production() && ids.length && ids.every(id => {
    const v = blds.get(id);
    return v?.o === me && v.p === 1 && v.t === blds.get(sel[0]).t;
  });
  if (e.shiftKey && (sameType || (ids.every(mine) && sel.every(mine)))) ids = ids.length === 1 && sel.includes(ids[0]) ? sel.filter(id => id !== ids[0]) : [...new Set([...sel, ...ids])];
  choose(ids);
};
// Keep the same selection anchors and ownership rule on touch and desktop.
function unitsInBox(x0, y0, x1, y1, now, ok = () => true) {
  const left = Math.min(x0,x1), right = Math.max(x0,x1);
  const top = Math.min(y0,y1), bottom = Math.max(y0,y1);
  return [...units.values()].filter(u => {
    const [a,b] = iso(...pos(u, now)), sx = (a-cam.x)*cam.z+innerWidth/2, sy = (b-14-cam.y)*cam.z+innerHeight/2;
    return u.o === me && ok(u) && sx >= left && sx <= right && sy >= top && sy <= bottom;
  }).map(u => u.id);
}
// Second click on the same own unit within a third of a second.
let click = { at: 0 };
function sameBuildings(hit) {
  return [...blds.values()].filter(b => {
    if (b.o !== me || b.p !== 1 || b.t !== hit.t) return false;
    const w = BUILDINGS[b.t].w;
    const [x,y] = iso(b.x + w/2, b.y + w/2);
    return b.id === hit.id || (Math.abs(x-cam.x)*cam.z <= innerWidth/2 && Math.abs(y-cam.y)*cam.z <= innerHeight/2);
  }).map(b => b.id);
}
function drag2(now, hit) {
  const twice = hit && (units.has(hit.id) || (hit.p === 1 && Object.values(UNITS).some(d => d.from === hit.t))) && hit.o === me && click.id === hit.id && now - click.at < 350;
  click = { at: now, id: hit?.id };
  return twice;
}
addEventListener('contextmenu', e => { if (live) e.preventDefault(); });
cv.addEventListener('wheel', e => {
  e.preventDefault();
  if (!live) return;
  const [x, y] = toWorld(e.clientX, e.clientY);
  cam.z = Math.min(2, Math.max(0.5, cam.z * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
  const [a, b] = toWorld(e.clientX, e.clientY);
  cam.x += x - a;
  cam.y += y - b;
}, { passive: false });

const fromMap = e => {
  const box = $('map').getBoundingClientRect(), k = (N * 64) / box.width;
  return [(e.clientX - box.left - box.width / 2) * k, (e.clientY - box.top) * k];
};
const mapCanvas = $('map');
let chamBanDo = null;
function batBanDo(e) {
  if (!live || chamBanDo) return;
  chamTruoc = null;
  chamBanDo = {id:e.pointerId, x:e.clientX,y:e.clientY, keo:false};
}
function keoBanDo(e) {
  const t=chamBanDo;
  if(!t || t.id!==e.pointerId) return;
  if(t.keo || Math.hypot(e.clientX-t.x,e.clientY-t.y)>5){
    t.keo=true;
    [cam.x,cam.y]=fromMap(e);
  }
}
function thaBanDo(e) {
  if(chamBanDo?.id!==e.pointerId) return;
  const t=chamBanDo; chamBanDo=null;
  const w=fromMap(e);
  if(!t.keo && noiCham) themDiemCham(...toTile(...w));
  else if(!t.keo && (advancing || patrolling || lenhCham)){
    command(...toTile(...w),null);datLenhCham(false);
  }else [cam.x,cam.y]=w;
}
function huyBanDo(e){if(chamBanDo?.id===e.pointerId) chamBanDo=null;}
ngheCham(mapCanvas,{touchstart:batBanDo,touchmove:keoBanDo,touchend:thaBanDo,touchcancel:huyBanDo});
mapCanvas.onpointerdown = mapCanvas.onpointermove = e => {
  if(e.pointerType==='touch'){
    if(chamThat) return;
    if(e.type==='pointerdown'){
      batBanDo(e);
      try { mapCanvas.setPointerCapture(e.pointerId); } catch {}
    }else keoBanDo(e);
    return;
  }
  const w=fromMap(e);
  if ((advancing || patrolling) && e.type === 'pointerdown') return command(...toTile(...w), null, e.shiftKey);
  if (e.buttons === 1) [cam.x,cam.y]=w;
  else if (e.type === 'pointerdown' && e.button === 2) command(...toTile(...w), null, e.shiftKey);
};
mapCanvas.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&!chamThat)thaBanDo(e);});
mapCanvas.addEventListener('pointercancel',huyBanDo);

// Hai kiểu nhập dùng chung nhóm, chỉ giữ đối tượng của người chơi còn trong trận.
let luuNhomCham = false;
const nutNhomCham = [...$('touch-groups').querySelectorAll('[data-group]')];
const doiTuongNhom = id => {
  const e = units.get(id) || blds.get(id);
  return e?.o === me ? e : null;
};
const nhomCon = digit => (groups[digit] || []).filter(doiTuongNhom);
function veNhomCham() {
  for (const b of nutNhomCham) {
    const key = b.dataset.group, count = nhomCon(key).length;
    const label = luuNhomCham ? 'Lưu vào nhóm ' + key : 'Gọi nhóm ' + key + (count ? ', ' + count + ' đối tượng' : ', trống');
    if (b.getAttribute('aria-label') !== label) b.setAttribute('aria-label',label);
    b.classList.toggle('has-group', Boolean(count));
  }
}
function datLuuNhom(value) {
  luuNhomCham=!!value;
  $('group-save').setAttribute('aria-pressed',String(luuNhomCham));
  veNhomCham();
}
function luuNhom(digit) {
  const ids=sel.filter(doiTuongNhom);
  if (!ids.length) { toast('Chọn quân, dân hoặc nhà của bạn trước', true); return; }
  groups[digit]=ids;
  toast('Đã lưu nhóm ' + digit);
  veNhomCham();
}
function goiNhom(digit, baoTrong = false) {
  const ids=nhomCon(digit);
  if (!ids.length) { if (baoTrong) toast('Nhóm ' + digit + ' đang trống'); return; }
  if (ids.join() === sel.join()) lookAt(doiTuongNhom(ids[0]));
  choose(ids);
}
$('group-save').onclick = () => {
  if (!live || watching) return;
  if (!luuNhomCham && !sel.some(doiTuongNhom)) return toast('Chọn đối tượng trước rồi lưu nhóm',true);
  datLuuNhom(!luuNhomCham);
  if (luuNhomCham) toast('Chạm 1, 2 hoặc 3 để lưu');
};
for (const b of nutNhomCham) b.onclick = () => {
  if (!live || watching) return;
  if (luuNhomCham) { luuNhom(b.dataset.group); datLuuNhom(false); }
  else goiNhom(b.dataset.group,true);
};

// Physical keys (e.code), because Vietnamese input methods change what the letters produce.
addEventListener('keydown', e => {
  if ($('tech-guide')?.open || $('econ').open) return;
  if (e.target.matches('input, select')) return;
  if (e.code === 'Enter' && room && !$('end').open && !e.target.matches('button, summary')) { $('chat').hidden = false; $('line').focus(); return; }
  if (!live || $('end').open || $('gift').open || e.ctrlKey || e.metaKey || e.altKey) return;
  const digit = e.code.match(/^Digit(\d)$/)?.[1];
  if (e.code.startsWith('Arrow')) { held.add(e.code); e.preventDefault(); }
  else if (e.repeat) return;
  else if (e.code === 'Escape') { if (noiCham) datNoiCham(false); else if (advancing || patrolling) aimAttack(false); else if (placing) placing = null; else choose([]); }
  else if (e.code === 'KeyI') $('econ-open').click();
  else if (e.code === 'Delete') send({ c: 'del', id: sel[0] });
  else if (e.code === 'F2' && !watching) {
    e.preventDefault();
    $('all-army').click();
  }
  else if (e.code === 'Period') nextIdle(e.shiftKey);
  else if (e.code === 'KeyX') $('halt').click();
  else if (e.code === 'KeyP' && hasArmy()) aimPatrol();
  else if (e.code === 'KeyA' && hasArmy() && !sel.some(id => units.get(id)?.t === 'villager')) aimAttack(true);
  else if (e.code === 'Space' && lastAlarm && !e.target.matches('button')) { e.preventDefault(); [cam.x,cam.y] = lastAlarm; }
  else if (e.code === 'KeyH') {
    if (e.shiftKey && !watching) {
      const homes = [...blds.values()].filter(b => b.o === me && b.t === 'tc' && b.p === 1);
      if (homes.length) choose(homes.map(b => b.id));
    } else $('home-base').click();
  } else if (digit && e.shiftKey) luuNhom(digit);
  else if (digit) goiNhom(digit);
  else use(commands().find(c => 'Key' + c.key === e.code), e.shiftKey);
});
addEventListener('keyup', e => held.delete(e.code));
addEventListener('blur', () => { held.clear(); cham.clear(); chamBanDo=null; mouse.on = false; datLenhCham(false); datNoiCham(false); datLuuNhom(false); });

// ---------- first screen ----------

// Quân tiêu biểu của từng dân tộc: hình trên thẻ chọn và đội quân đứng giữa sảnh.
const QUAN = {
  assyria: 'chariotbow', babylon: 'priest', choson: 'swordsman', egypt: 'chariot', greece: 'hoplite', hittite: 'catapult', minos: 'bowman', persia: 'elephant', phoenicia: 'axeman', shang: 'cavalry',
  sumer: 'catapult', yamato: 'horsebow', carthage: 'elephant', macedon: 'ballista', palmyra: 'chariotbow', rome: 'swordsman', daiviet: 'bowman', mongol: 'horsebow', india: 'elephant', japan: 'swordsman',
};
const mauDan = k => Object.keys(QUAN).indexOf(k) % 8;
const banDo = nuoc => `<svg viewBox="0 0 64 34" aria-hidden="true"><path d="M32 1 63 17 32 33 1 17z" fill="#6d8f3c"/><path d="M1 17 32 33 63 17v2L32 35 1 19z" fill="#4b3a20"/>${nuoc}</svg>`;
const HINH_BAN_DO = {
  land: banDo('<path d="M18 15l4-6 4 6zM40 13l3-5 3 5zM30 25l4-6 4 6z" fill="#2f5a2a"/>'),
  coast: banDo('<path d="M14 10.3 22 6.2C30 13 38 17 52 22.7L44 26.8C34 22 22 17 14 10.3z" fill="#3f9bd0"/>'),
  islands: banDo('<path d="M32 1 63 17 32 33 1 17z" fill="#3f9bd0"/><path d="M12 17c3-4 10-4 12 0s-8 5-12 0zM30 9c3-3 10-3 12 0s-9 4-12 0zM36 23c3-4 11-4 13 0s-10 4-13 0z" fill="#7d9c44"/>'),
  lakes: banDo('<g fill="#3f9bd0"><ellipse cx="22" cy="15" rx="6" ry="3"/><ellipse cx="42" cy="13" rx="5" ry="2.5"/><ellipse cx="34" cy="24" rx="7" ry="3"/></g>'),
};

// Ngôi làng sau sảnh, đội quân của dân tộc đang chọn đứng ở giữa.
let quanSanh = [], denLuc = 0;
function scenery() {
  live = false;
  datNoiCham(false);
  if ($('econ').open) $('econ').close();
  cham.clear(); chamTruoc = null;
  players = [];
  me = 0;
  setSize(72);
  water.fill(0);
  const m = N / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (x - y > 15 + 2 * Math.sin((x + y) / 4) && x + y < N + 12) water[y * N + x] = 1; // vịnh biển phía sau bên phải
  sized();
  for (const pool of [units, blds, res]) pool.clear();
  sel = [];
  let id = 100;
  for (let a = 0; a < 420; a++) {
    const d = 11 + ((a * 7919) % 190) / 10, x = Math.round(m + Math.cos(a) * d), y = Math.round(m + Math.sin(a) * d);
    if (!water[y * N + x] && Math.abs(x - y) + Math.max(0, x + y - N) > 6) res.set(++id, { id, t: a % 41 === 0 ? 'gold' : a % 37 === 0 ? 'stone' : a % 23 === 0 ? 'berry' : 'tree', x, y, n: 1 });
  }
  dungQuan();
}
// Quân bước vào hàng mỗi khi đổi dân tộc.
function dungQuan() {
  const m = N / 2, k = CD.man ? 'daiviet' : $('civ').value, o = mauDan(k), t = QUAN[k], to = BIG[t];
  [['wonder', -5, -5], ['tower', 2, -4], ['tower', -4, 2], ['tc', -10, 0], ['barracks', 0, -10], ['house', 6, -7], ['house', 9, -5], ['house', -7, 5], ['house', -5, 8], ['temple', 5, -11], ['stable', -13, 4], ['granary', 7, -2], ['market', -9, -6], ['house', -6, -10]]
    .forEach(([t, x, y], i) => blds.set(i, { id: i, t, o, x: m + x, y: m + y, hp: 1, p: 1 }));
  units.clear();
  let id = 1000;
  const vao = (t, x, y, a = 0, f = 1) => { const u = { id: ++id, t, o, x: m + x, y: m + y, hp: 1, a, f }; units.set(id, Object.assign(u, { px: u.x, py: u.y })); return u; };
  vao('villager', 6.4, -1.4, 0, -1); vao('priest', 1.4, .2); vao('priest', .2, 1.4);
  const hang = to ? [[t, 2.6, 5.4], [t, 4, 4], [t, 5.4, 2.6], ['hoplite', .9, 4.7], ['hoplite', 1.6, 4], ['hoplite', 2.3, 3.3], ['hoplite', 3, 2.6], ['hoplite', 3.7, 1.9], ['hoplite', 4.4, 1.2]]
    : [[t, 2.2, 5.4], [t, 3, 4.6], [t, 3.8, 3.8], [t, 4.6, 3], [t, 5.4, 2.2], [t, 1.4, 4.6], [t, 2.2, 3.8], [t, 3, 3], [t, 3.8, 2.2], [t, 4.6, 1.4], ['cavalry', .2, 3.8], ['cavalry', 3.8, .2]];
  quanSanh = hang.map(([t, x, y]) => vao(t, x, y));
  for (const u of quanSanh) { u.cx = u.x; u.cy = u.y; }
  denLuc = performance.now();
}
// Đưa đội quân vào đúng ô trống giữa sảnh, màn ngang hay dọc cũng vậy.
function nhinSanh(now) {
  const k = still ? 1 : Math.min(1, (now - denLuc) / 1100), lui = 3.4 * (1 - k) ** 2;
  for (const u of quanSanh) { u.x = u.px = u.cx - lui; u.y = u.py = u.cy - lui; u.a = k < 1 ? 1 : 0; }
  const b = $('s-giua').getBoundingClientRect(), co = b.width > 40, w = co ? b.width : innerWidth, h = co ? b.height : innerHeight;
  cam.z = Math.min(1.75, Math.max(.8, Math.min(w / 460, h / 300)));
  const [x, y] = iso(N / 2 + 1, N / 2 + 1), cx = co ? b.left + w / 2 : innerWidth / 2, cy = co ? b.top + h / 2 : innerHeight / 2;
  cam.x = x - (cx - innerWidth / 2) / cam.z + (still ? 0 : Math.sin(now / 7000) * 10);
  cam.y = y - (cy - innerHeight / 2) / cam.z;
}

for (const img of document.querySelectorAll('[data-icon]')) img.src = icon(img.dataset.icon);
const remember = { name: localStorage.getItem('name') ?? '', civ: localStorage.getItem('civ') ?? 'rome' };
$('civ').innerHTML = Object.entries(CIVS).map(([k, c]) => `<option value="${k}">${c.name}</option>`).join('');
Object.assign(Sanh.HINH, HINH_BAN_DO);
for (const [id, table] of [['map-kind', MAPS], ['mode', MODES], ['first-age', AGES]]) {
  $(id).innerHTML = Object.entries(table).map(([k, d]) => `<option value="${k}">${d.name ?? d}</option>`).join('');
  Sanh.nut($(id));
}
$('name').value = remember.name;
$('civ').value = remember.civ in CIVS ? remember.civ : 'rome';
const self = () => ({ name: $('name').value, civ: $('civ').value });
// Chiến dịch: 12 trận trong sử Việt, bảng màn ở ../chien-dich.js. Màn nào cũng cầm quân Đại Việt.
const CD = ChienDich.tao({ game: 'co-chien', anh: m => `anh/chien-dich/${m.id}.webp`, doi: () => { if (!live && CD.man) veMan(); } });
function vaoMan({ map, mode, age, dot, may, civ = 'daiviet' }) {
  send({ c: 'me', ...self(), civ, team: 0 });
  send({ c: 'set', map, mode, age, dot });
  may.forEach(([name, civ, team, level], i) => { send({ c: 'ai', level }); send({ c: 'ai', i: i + 1, level, name, civ, team }); });
  send({ c: 'go' });
}
// Trận đặt sẵn từ Trận hôm nay hoặc link thách: { map, mode, age, dot, civ, may }. null là trận thường.
let tranNgay = null;
const gonNgay = d => ({ map: d.map, mode: d.mode, age: d.age, civ: d.civ, dich: d.dich, muc: d.muc });
const vaoNgay = () => { $('error').textContent = ''; local = true; connect({ c: 'create', ...self() }); };
const THACH = window.Thach.tao({ game: 'co-chien', ten: 'Cổ Chiến', cach: {
  doc: () => tranNgay && gonNgay(tranNgay),
  hop: d => [[MAPS, d.map], [MODES, d.mode], [CIVS, d.civ], [CIVS, d.dich]].every(([b, k]) => typeof k === 'string' && Object.hasOwn(b, k)) && [0, 1].includes(d.age) && [0, 1, 2, 3].includes(d.muc),
  moTa: d => `${CIVS[d.civ].name}, ${d.mode === 'waves' ? 'giữ làng 6 đợt' : `đánh ${CIVS[d.dich].name}`}, ${MAPS[d.map].toLowerCase()}`,
  dat: (d, loi) => { doiThe('tu-do'); tranNgay = { ...gonNgay(d), dot: 6, may: [[CIVS[d.dich].name, d.dich, 1, d.muc]] }; if (loi) vaoNgay(); },
} });
THACH.homNay($('solo'), r => {
  const mot = b => { const k = Object.keys(b); return k[Math.floor(r() * k.length)]; };
  return { map: mot(MAPS), mode: ['normal', 'outpost', 'rich', 'waves'][Math.floor(r() * 4)], age: Math.floor(r() * 2), civ: mot(CIVS), dich: mot(CIVS), muc: 1 };
}, vaoNgay);
function veMan() {
  const { map, mode, age, dot, may } = CD.man.dat, t = CD.tin(), ben = (nhan, phe) => (phe.length ? [`${nhan}: ${phe.map(([ten, , , muc]) => `${ten} (${LEVELS[muc].toLowerCase()})`).join(', ')}`] : []);
  $('s-nhan').textContent = t.nhan; $('s-ten').textContent = t.ten; $('s-mo').textContent = t.mo;
  $('about').innerHTML = t.so.map(([chu, , sao]) => `<li class="sao">${sao} ${chu}</li>`).join('')
    + [`${MAPS[map]}, ${dot ? `giữ làng qua ${dot} đợt` : MODES[mode].name.toLowerCase()}, từ ${AGES[age].name}`, ...ben('Bạn', may.filter(b => !b[2])), ...ben('Địch', may.filter(b => b[2]))].map(chu => `<li class="tran">${chu}</li>`).join('');
}
const doiThe = Sanh.dau($('nhom-tab'), ma => {
  const cd = ma === 'chien-dich';
  $('phu').hidden = $('create').hidden = cd;
  $('solo').textContent = cd ? 'Vào trận' : 'Chơi với máy';
  $('loai').classList.toggle('rong', cd);
  if (cd) { CD.man ??= CD.dangLam(); Sanh.the($('loai'), CD.the(), CD.man.id, id => { CD.chon(id); veMan(); }); veMan(); }
  else {
    CD.man = null;
    Sanh.the($('loai'), Object.entries(CIVS).map(([k, c]) => ({ id: k, ten: c.name, anh: icon(QUAN[k], mauDan(k)) })), $('civ').value, k => { $('civ').value = k; dressed(); if (!live) dungQuan(); });
    dressed(); $('create').hidden = !SERVER;
  }
  if (units.size) dungQuan();
});
function dressed() {
  const c = CIVS[$('civ').value], lack = c.no.filter(t => UNITS[t]).map(t => UNITS[t].name);
  $('s-nhan').textContent = 'Dân tộc'; $('s-ten').textContent = c.name; $('s-mo').textContent = '';
  $('about').innerHTML = c.text.split(/(?<=\.) /).map(t => `<li>${t}</li>`).join('') + (lack.length ? `<li class="thieu">Không có: ${lack.join(', ')}.</li>` : '');
  localStorage.setItem('name', $('name').value);
  localStorage.setItem('civ', $('civ').value);
  if (room && !live) send({ c: 'me', ...self() });
}
$('name').onchange = $('civ').onchange = dressed;
$('ten').onchange = () => { $('name').value = $('ten').value; dressed(); };
const vao = code => ({ c: 'join', room: code, token: sessionStorage.getItem(code), cu: new Map([JSON.parse(localStorage.getItem('cc-ghe')) ?? []]).get(code), ...self() });
$('join').hidden = !SERVER;
{ // "Màn tiếp" ở bảng kết quả nạp lại trang với ?man=
  const id = new URLSearchParams(location.search).get('man');
  if (location.hash.length > 1 || !CD.chon(id)) doiThe('tu-do'); else { history.replaceState(null, '', location.pathname); doiThe('chien-dich'); }
}
$('leave').onclick = () => { send({ c: 'leave' }); const s = ws; ws = null; fail(''); s.onclose = () => {}; s.close(); };
$('join').onsubmit = e => {
  e.preventDefault();
  const code = $('code').value; tranNgay = null;
  $('error').textContent = '';
  local = false;
  connect(vao(code));
};
$('create').onclick = $('solo').onclick = e => {
  $('error').textContent = '';
  local = e.currentTarget === $('solo'); tranNgay = null;
  connect({ c: 'create', ...self() });
};
// Leaving the page ends a match that runs inside it.
addEventListener('beforeunload', e => { if (local && live && !over && !watching) e.preventDefault(); });
$('seats').onchange = ({ target: t }) => {
  const { team, civ, ai } = t.dataset;
  if (team !== undefined) send(+team === me ? { c: 'me', team: +t.value } : { c: 'side', i: +team, team: +t.value });
  else if (civ !== undefined) send({ c: 'side', i: +civ, civ: t.value });
  else send({ c: 'ai', i: +ai, level: +t.value });
};
$('seats').onclick = e => { if (e.target.dataset.kick) send({ c: 'kick', i: +e.target.dataset.kick }); };
$('map-kind').onchange = $('mode').onchange = $('first-age').onchange = () => send({ c: 'set', map: $('map-kind').value, mode: $('mode').value, age: +$('first-age').value });
$('bot').onclick = () => send({ c: 'ai', level: 1 });
$('go').onclick = async () => {
  send({ c: 'go' });
  if (!dtTouch.matches) return;
  try { // phones: more room for the map when held sideways; iPhone refuses and keeps the hint
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await screen.orientation.lock('landscape');
  } catch {}
};
$('replay').onclick = () => { location.hash = (local ? 'may-' : '') + 'xem-' + room; location.reload(); };
$('link').onfocus = () => $('link').select();
$('copy').onclick = async () => {
  if (dtTouch.matches && navigator.share) try { return await navigator.share({ title: 'Cổ Chiến', text: 'Vào chơi Cổ Chiến với mình, mã phòng ' + room, url: $('link').value }); } catch (e) { if (e.name === 'AbortError') return; }
  $('link').select();
  // The clipboard API is missing on plain http addresses other than localhost.
  try { await navigator.clipboard.writeText($('link').value); } catch { document.execCommand('copy'); }
  $('copy').textContent = 'Đã chép';
};
$('again').onclick = () => { location.href = location.pathname; };

window.moSoTayCoChien?.({AGES, GOODS, UNITS, BUILDINGS, TECHS, CIVS, stats, refuse,
  current: () => ({civ: live ? players[me]?.civ : $('civ').value,
    stock: live&&!watching ? stock : null, done: live&&!watching ? finished() : new Set()})});

// ---------- tập chơi trận đầu ----------
if (window.TapChoi) {
  const cua = t => [...blds.values()].filter(b => b.o === me && b.t === t), dan = () => [...units.values()].filter(u => u.o === me && u.t === 'villager');
  const lam = t => dan().some(u => u.task === t), chonDan = () => sel.some(id => units.get(id)?.o === me && units.get(id).t === 'villager'), chonNha = t => blds.get(sel[0])?.o === me && blds.get(sel[0]).t === t;
  // Chỗ cần chỉ: vật trên bản đồ (ra ngoài màn hình thì thôi), hoặc nút trong bảng lệnh.
  const diem = (x, y, cao = 0) => { const [ix, iy] = iso(x, y), q = [(ix - cam.x) * cam.z + innerWidth / 2, (iy - cam.y - cao) * cam.z + innerHeight / 2]; return q[0] > 0 && q[0] < innerWidth && q[1] > ($('tap')?.getBoundingClientRect().bottom ?? 40) && q[1] < $('panel').getBoundingClientRect().top ? q : undefined; };
  const vat = e => e && diem(e.x + (defOf(e).w || 0) / 2, e.y + (defOf(e).w || 0) / 2, units.has(e.id) ? 14 : 0);
  // Ô trống xây được, gần nhà chính (kho gỗ thì gần rừng) và đang thấy trên màn hình.
  const choTrong = t => {
    const g = (t === 'pit' && ganNha('tree')) || cua('tc')[0], w = BUILDINGS[t].w; let gan = 1e9, ra;
    for (let x = g.x - 12; x < g.x + 13; x++) for (let y = g.y - 12; y < g.y + 13; y++) {
      const xa = Math.hypot(x - g.x, y - g.y), q = xa < gan && canPlace(t, x, y) && diem(x + w / 2, y + w / 2);
      if (q) { gan = xa; ra = q; }
    }
    return ra;
  };
  const ganNha = t => { const n = cua('tc')[0]; return n && [...res.values()].filter(r => r.t === t).sort((a, b) => Math.hypot(a.x - n.x, a.y - n.y) - Math.hypot(b.x - n.x, b.y - n.y))[0]; };
  const nut = t => $('buttons').children[commands().findIndex(c => c.t === t)];
  // Tài nguyên cần chỉ đang khuất thì đưa màn hình tới đó, mỗi chỗ một lần để không giằng với người chơi.
  let daDua; const dua = e => { if (e && !vat(e) && daDua !== e.id) { daDua = e.id; lookAt(e); } return vat(e); };
  const chiDan = () => vat(dan().find(u => u.idle) || dan()[0]), chiHai = t => (!chonDan() ? chiDan() : dtTouch.matches && !lenhCham ? $('touch-order') : dua(ganNha(t)));
  const chiXay = t => (placing ? choTrong(placing) : chonDan() ? nut(t) : chiDan()), chiLuyen = (nha, t) => (chonNha(nha) ? nut(t) : nha === 'tc' ? $('home-base') : vat(cua(nha)[0]));
  const linh = () => [...units.values()].filter(u => u.o === me && u.t !== 'villager' && UNITS[u.t].atk).length + cua('barracks').reduce((n, b) => n + (b.q?.length || 0), 0);
  TapChoi.tao({ ten: 'co-chien', dang: () => local && live && !over && !watching && stock, buoc: [
    { cham: 'Chạm vào một người dân để chọn.', chuot: 'Bấm chuột trái vào một người dân để chọn.', xong: () => chonDan() || lam('berry'), chi: chiDan },
    { cham: 'Bấm Ra lệnh, rồi chạm bụi quả đỏ: dân sẽ hái thức ăn.', chuot: 'Bấm chuột phải vào bụi quả đỏ: dân sẽ hái thức ăn.', xong: () => lam('berry') || lam('farm'), chi: () => chiHai('berry') },
    { cham: 'Bấm nút Nhà chính, rồi bấm hình người dân để sinh thêm. Đông dân thì mau giàu.', xong: () => dan().length > 3 || cua('tc').some(b => b.q?.length), chi: () => chiLuyen('tc', 'villager') },
    { cham: 'Chọn một người dân khác, bấm Ra lệnh rồi chạm vào cây để chặt gỗ.', chuot: 'Chọn một người dân khác, bấm chuột phải vào cây để chặt gỗ.', xong: () => lam('tree'), chi: () => chiHai('tree') },
    { cham: 'Sắp hết chỗ ở. Chọn một người dân, bấm hình Nhà dân rồi chạm chỗ trống để xây.', chuot: 'Sắp hết chỗ ở. Chọn một người dân, bấm hình Nhà dân rồi bấm chỗ trống để xây.', xong: () => cua('house').length, chi: () => chiXay('house') },
    { cham: 'Xây thêm Nhà lính cũng y như vậy. Thiếu gỗ thì cho thêm dân đi chặt cây.', xong: () => cua('barracks').length, chi: () => chiXay('barracks') },
    { cham: 'Dân xây xong sẽ đứng không. Bấm Dân rảnh ở trên, bấm Ra lệnh rồi chạm vào cây hoặc bụi quả.', chuot: 'Dân xây xong sẽ đứng không. Bấm Dân rảnh ở trên, rồi bấm chuột phải vào cây hoặc bụi quả.', xong: () => cua('barracks').some(b => b.p === 1) && !dan().some(u => u.idle),
      chi: () => (units.get(sel[0])?.idle && chonDan() ? chiHai('tree') : dan().some(u => u.idle) ? $('idle') : undefined) },
    { cham: 'Chọn Nhà lính, luyện 3 lính để giữ làng.', xong: () => linh() > 2, chi: () => chiLuyen('barracks', 'clubman') },
    { cham: 'Muốn lên đời phải có 2 loại nhà. Xây thêm Kho gỗ mỏ ở sát rừng, dân đỡ phải vác gỗ đi xa.', xong: () => ['pit', 'granary', 'dock'].some(t => cua(t).length), chi: () => chiXay('pit') },
    { cham: 'Đủ 500 thức ăn thì chọn Nhà chính, bấm Lên đời để có nhà và lính mới. Nút còn mờ thì bấm vào để xem thiếu gì.', xong: () => stock.age || cua('tc').some(b => b.q?.includes('age')), chi: () => chiLuyen('tc', 'age') },
    { cham: 'Bạn biết chơi rồi! Luyện thêm quân, bấm Toàn quân, bấm Ra lệnh rồi chạm vào nhà địch. Phá hết là thắng.', chuot: 'Bạn biết chơi rồi! Luyện thêm quân, bấm Toàn quân rồi bấm chuột phải vào nhà địch. Phá hết là thắng.', chi: () => $('all-army'), ...TapChoi.doc(12) },
  ] });
}

scenery();
requestAnimationFrame(loop);
if (location.hash.length > 1) {
  local = location.hash.startsWith('#may-');
  const code = location.hash.slice(local ? 5 : 1);
  if (!local && !SERVER) fail('Chưa có máy chủ để chơi cùng bạn bè.');
  else connect(code.startsWith('xem-') ? { c: 'watch', room: code.slice(4) } : vao(code));
}

// ---------- menu MIS (../mis.js): chỉ dùng được khi đấu với máy, vì ván chạy ngay trong trang ----------
{
  const van = () => { const v = window.CoChienVan?.(); if (!v) throw Error('chưa vào trận'); return v; }, toi = () => van().players[me];
  const quan = o => { const v = van(); return [...v.units.values(), ...v.blds.values()].filter(e => (o ? e.o === me : v.players[e.o] && !v.allied(e.o, me))); };
  const so = (ten, k) => ({ ten, so: () => toi()[k], dat: n => { toi()[k] = n; } });
  MIS.menu({ ten: 'co-chien', mang: () => live && !local, muc: [
    { k: 'nhanh', ten: 'Xây, luyện, nghiên cứu tức thì', moi: () => { for (const b of van().blds.values()) if (b.o === me) { if (b.p < 1) b.p = Math.max(b.p, 0.97); if (b.queue.length) b.qt = 1e6; } } },
    { k: 'batTu', ten: 'Quân và nhà không mất máu', moi: () => { const v = van(); for (const e of quan(true)) if (!(e.p < 1)) e.hp = v.st(e.o, e.t).hp; } },
    { k: 'sang', ten: 'Mở cả bản đồ', moi: () => { const v = van(); if (!Object.hasOwn(v, 'sees')) Object.defineProperty(v, 'sees', { value: (p, e) => (p === me && MIS.bat('sang')) || Object.getPrototypeOf(v).sees.call(v, p, e) }); } },
    so('Thức ăn', 'f'), so('Gỗ', 'w'), so('Vàng', 'g'), so('Đá', 's'),
    { ten: 'Thêm quân', chon: () => Object.entries(UNITS).filter(([, u]) => u.from && u.from !== 'dock').map(([k, u]) => [k, u.name]), nut: [['Thêm 5', t => {
      const v = van(), nha = quan(true).find(b => b.w && b.p === 1); if (!nha) return 'Cần có một căn nhà đã xây xong.';
      for (let i = 0; i < 5; i++) v.spawn(me, t, nha);
    }]] },
    { ten: 'Lên đời tiếp theo', lam: () => { if (toi().age >= AGES.length - 1) return 'Đã ở đời cao nhất.'; toi().age++; } },
    { ten: 'Xoá hết quân địch', lam: () => { const v = van(); for (const e of quan(false)) if (!e.w) v.remove(e); } },
    { ten: 'Thắng nhanh', lam: () => { const v = van(); v.wave = v.dot; v.players.forEach((p, i) => { if (!v.allied(i, me)) v.quit(i); }); } },
  ] });
}
