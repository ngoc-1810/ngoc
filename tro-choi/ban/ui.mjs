import { renderCaro } from "./caro.mjs";
import { renderOAQ } from "./o-an-quan.mjs";
import { renderHorseBoard } from "./ngua-ui.mjs";
import { HORSE_PLY_LIMIT } from "./ngua.mjs";
import {
  names,
  multiKinds,
  eloKinds,
  range,
  start,
  moves,
  bot,
  play,
  track,
  towns,
  price,
  river,
  trap,
  OPTIONS,
} from "./rules.mjs";
import { Chess } from "./chess.mjs";
import { quanCoVua } from "./quan-co-vua.mjs";
import { cardFace, cardName } from "./bai-mat-la.mjs";
import { sound, confetti, shake, muted, setMuted, musicOn, setMusic } from "./hieu-ung.mjs";
import { jungleLabel, junglePiece, jungleTerrain } from "./jungle-pieces.mjs";
import { renderPropertyBoard } from "./property-board.mjs";
import { bestMove, deepKinds } from "./ai-co.mjs";
import { engineMove } from "./engine.mjs";
const $ = (id) => document.getElementById(id);
const kind = new URLSearchParams(location.search).get("game") || "vua";
if (!Object.hasOwn(names, kind)) {
  location.replace("?game=vua");
  throw Error("Trò chơi không hợp lệ");
}
for (const [k, label] of Object.entries(names))
  $("games").add(new Option(label, k, false, k === kind));
$("games").onchange = () => (location.search = "?game=" + $("games").value);
$("mark").textContent = {
  vua: "♛",
  tuong: "帥",
  bai: "♠",
  ngua: "♞",
  dat: "⌂",
  thu: "🐯",
}[kind];
$("title").textContent = document.title = names[kind];
const canMulti = multiKinds.has(kind);
const isElo = eloKinds.has(kind);
if (canMulti) {
  $("subtitle").textContent = "2–4 người · Chơi theo lượt";
  $("count").hidden = false;
}
if (kind === "dat") $("map").hidden = false;
// Tuỳ chọn luật: mỗi khoá trong OPTIONS thành một ô chọn, nhớ lựa chọn lần trước.
const OPT_TEXT = {
  trang: ["Tới trắng: có", "Tới trắng: không"], thoi: ["Thối heo: có", "Thối heo: không"],
  ba: ["Về bằng 3♠: được", "Về bằng 3♠: phạt 2 điểm"],
  ra: ["Ra quân: tung 1 hoặc 6", "Ra quân: chỉ tung 6"], da: ["Đá ngựa: có", "Đá ngựa: không"],
  tien: (v) => "Tiền đầu ván: " + Number(v).toLocaleString("vi"), luot: (v) => v + " lượt mỗi người",
  liet: ["Liệt tốt: có", "Liệt tốt: không"],
  chan: ["Chặn 2 đầu: không tính thắng", "Chặn 2 đầu: vẫn thắng"],
  co: ["Bàn 15×15 (5 quân thắng)", "Bàn 10×10 (5 quân thắng)", "Bàn 3×3 (3 quân thắng)"],
  gio: (v) => (v === "0" ? "Không tính giờ" : "Đồng hồ: " + v + " phút mỗi bên"),
};
const optBox = document.createElement("div");
optBox.id = "opts";
$("map").after(optBox);
const OPT_KEY = "ban.tuy-chon." + kind;
let savedOpt = {};
try { savedOpt = JSON.parse(localStorage.getItem(OPT_KEY)) || {}; } catch {}
for (const [k, vals] of Object.entries(OPTIONS[kind] || {})) {
  const sel = document.createElement("select");
  sel.dataset.opt = k;
  sel.setAttribute("aria-label", "Tuỳ chọn luật");
  vals.forEach((v, i) => sel.add(new Option(typeof OPT_TEXT[k] === "function" ? OPT_TEXT[k](v) : OPT_TEXT[k][i], v)));
  if (vals.includes(savedOpt[k])) sel.value = savedOpt[k];
  sel.onchange = () => localStorage.setItem(OPT_KEY, JSON.stringify(chosenOpt()));
  optBox.append(sel);
}
const chosenOpt = () => Object.fromEntries([...optBox.querySelectorAll("select")].map((x) => [x.dataset.opt, x.value]));
if (isElo) $("elo").hidden = false;
else $("difficulty").hidden = false;
const botLevel = () => (isElo ? Number($("elo").value) || 1400 : $("difficulty").value || "hard");
$("rules").textContent =
  {
    vua: "Trắng đi trước. Chọn quân rồi chọn ô sáng. Chiếu hết để thắng. Khi phong cấp, chọn quân mới.",
    tuong:
      "Đỏ đi trước. Chọn quân rồi chọn điểm đến. Mã bị cản chân, tượng không qua sông, pháo ăn qua một ngòi. Chiếu bí hoặc làm đối thủ hết nước để thắng. Luật liệt tốt (bật ở menu): tốt bên trái của mỗi bên đứng sẵn lên một bước, không đi được và không bị ăn, chỉ chắn đường như một quân cờ.",
    thu: "Vào hang đối thủ hoặc khiến đối thủ hết nước. Đi một ô ngang hoặc dọc. Từ yếu đến mạnh: chuột, mèo, chó, sói, báo, hổ, sư tử, voi. Ăn quân bằng hoặc yếu hơn. Chuột ăn voi trên cạn, voi không ăn chuột. Chuột bơi, hổ và sư tử nhảy qua sông nếu không vướng chuột. Quân trong bẫy địch mất sức phòng thủ.",
    bai: "Chơi 2, 3 hoặc 4 người, mỗi bên 13 lá. Ván đầu ai có lá thấp nhất đánh trước và phải đánh kèm lá đó. Đánh lẻ, đôi, ba, tứ quý, sảnh từ 3 lá hoặc đôi thông (không dùng heo trong dây). Đánh cùng kiểu lớn hơn, hoặc bỏ lượt: đã bỏ thì ra khỏi vòng đó. Khi mọi người khác đều bỏ, người đánh cuối mở vòng mới. Ba đôi thông chặt một heo, tứ quý chặt đôi heo và ba đôi thông, bốn đôi thông chặt cả tứ quý; bị chặt thì mất điểm heo (đen 1, đỏ 2) cho người chặt. Đánh tiếp tới khi xếp hạng hết: 4 người nhất +3, nhì +1, ba −1, bét −3 (3 người +2, 0, −2; 2 người +1, −1). Người bét còn heo trên tay bị thối heo. Tới trắng ngay khi chia: sảnh rồng, tứ quý heo, sáu đôi, năm đôi thông. Điểm cộng dồn khi bấm Chơi lại.",
    ngua: "Chơi 2–4 người, mỗi màu có bốn ngựa. Tung 1 hoặc 6 để ra quân và tung tiếp. Đi theo đường đua, không vượt quân; dừng đúng ô đối thủ để đá về bãi. Đến cửa chuồng, tung đúng số ô 1–6 để vào. Trong chuồng, lên từng ô kế tiếp khi tung đúng số ghi trên ô. Chiếm đủ bốn ô 3–6 để thắng. Ván cũ vẫn giữ luật nhanh 28 ô.",
    dat: "Chơi 2, 3 hoặc 4 người, bàn 40 ô. Mỗi bên có 1.500, qua Xuất phát nhận 200. Tung 2 xúc xắc, đổ đôi hoặc 1-6 được tung tiếp, 3 lần liền như vậy phải vào tù. Ở tù: tung ra đôi hoặc 1-6, nộp 50, hoặc sau 3 lượt tự nộp 50. Dừng ở đất, ga hay công ty còn trống thì được mua; dừng ở ô của người khác phải trả tiền thuê. Có đủ cả nhóm màu thì tiền thuê gấp đôi và được xây nhà đều nhau, 4 nhà rồi lên khách sạn. Ô Cơ hội và Khí vận rút thẻ. Hết tiền thì bán nhà nửa giá, vẫn âm là phá sản. Sau 40 lượt mỗi người, ai nhiều tài sản nhất thắng. Chạm vào ô để xem giá và tiền thuê.",
    caro: "Chọn bàn 15×15, 10×10 hoặc 3×3 ở menu. X đi trước. Hai bên lần lượt đặt quân vào ô trống. Ai có 5 quân (bàn 3×3: 3 quân) liền hàng ngang, dọc hoặc chéo trước thì thắng. Luật chặn 2 đầu (chọn ở menu): hàng 5 mà cả hai đầu đều bị quân đối thủ chặn thì không tính thắng. Kín bàn thì hòa.",
    oaq: "Mỗi bên có 5 ô dân (5 sỏi mỗi ô), hai đầu là 2 ô quan (mỗi quan 10 điểm). Tới lượt, chọn một ô dân bên mình còn sỏi và chọn chiều rải: bốc hết sỏi, rải mỗi ô một viên. Rải xong, ô kế tiếp còn sỏi thì bốc rải tiếp; nếu đó là ô quan thì mất lượt. Ô kế tiếp trống mà ô sau nó có sỏi thì ăn hết ô đó, cứ cách một ô trống lại ăn tiếp. Hết dân bên mình thì lấy 5 sỏi đã ăn rải lại (thiếu thì vay). Hai ô quan hết sạch thì dừng: dân còn bên nào thuộc bên đó, nhiều điểm hơn thắng.",
  }[kind] + " Ván dài tới 500 thao tác được tính hòa.";
// Worker chạy AI; trình duyệt không hỗ trợ module worker thì tính ngay trên luồng chính.
let worker = null, jobs = new Map(), jobId = 0;
try {
  worker = new Worker(new URL("./ai-worker.mjs", import.meta.url), { type: "module" });
  worker.onmessage = ({ data }) => { jobs.get(data.id)?.(data.result); jobs.delete(data.id); };
} catch {}
const think = (list, ms, depth = 30) => {
  const state = JSON.parse(JSON.stringify(s));
  if (!worker) return Promise.resolve(bestMove(state, list, ms, depth));
  return new Promise((done) => { jobs.set(++jobId, done); worker.postMessage({ id: jobId, state, list, ms, depth }); });
};
// Nút ẩn góc dưới phải: bấm 20 lần bật/tắt AI VIP chỉ đường (cờ vua, cờ tướng).
const VIP_MS = 4000;
let vip = localStorage.getItem("ban.ai-vip") === "1", taps = 0, tapTimer;
if (deepKinds.has(kind)) {
  const secret = document.createElement("button");
  secret.id = "bi-mat";
  secret.type = "button";
  secret.setAttribute("aria-hidden", "true");
  secret.tabIndex = -1;
  secret.onclick = () => {
    clearTimeout(tapTimer);
    tapTimer = setTimeout(() => (taps = 0), 4000); // bấm liền tay, ngừng 4 giây thì đếm lại
    if (++taps < 20) return;
    taps = 0;
    vip = !vip;
    localStorage.setItem("ban.ai-vip", vip ? "1" : "0");
    hint = null;
    alert(vip ? "👑 Đã bật AI siêu VIP chỉ đường" : "Đã tắt AI VIP");
    if (s && !$("match").hidden) render();
  };
  document.body.append(secret);
}
let hint = null, // nước AI VIP chỉ: { ply, move }
  history = [],
  s,
  me = 0,
  ws,
  ready,
  revision,
  list = [],
  selected = [],
  timer;
const colors = ["coral", "blue", "green", "amber"];
function button(parent, label, fn, cls = "") {
  const el = document.createElement("button");
  el.textContent = label;
  el.className = cls;
  el.onclick = fn;
  parent.append(el);
  return el;
}
function send(i) {
  if (!ready || s.turn !== me || !list[i]) return;
  if (ws) {
    ws.send(JSON.stringify({ move: i, revision }));
    list = [];
  } else {
    play(s, list[i]);
    render();
  }
}
const chosenCount = () => (canMulti ? Number($("count").value) || 2 : 2);
const saveKey = "webshare.ban.solo.v1." + kind;
let memorySave = null;
function readSave() {
  try {
    const v = JSON.parse(memorySave ?? localStorage.getItem(saveKey));
    const a = v?.state;
    if (!a || a.kind !== kind || a.win !== null || !Number.isInteger(a.ply) || a.ply < 0 || a.ply >= (a.horseRules === 2 ? HORSE_PLY_LIMIT : a.kind === "dat" ? 1e5 : 500) || (a.kind === "dat" && a.owner?.length !== 40) ||
        !Number.isInteger(a.turn) || a.turn < 0 || a.turn >= a.count ||
        !Number.isInteger(a.count) || a.count < 2 || a.count > (canMulti ? 4 : 2)) return null;
    if (!Array.isArray(moves(a))) return null;
    return v;
  } catch { return null; }
}
function storeSave() {
  memorySave = s.win === null ? JSON.stringify({ state:s, level:botLevel() }) : "null";
  try {
    if (s.win !== null) localStorage.removeItem(saveKey);
    else localStorage.setItem(saveKey, memorySave);
  } catch {}
}
function refreshResume() {
  const v = readSave(), resume = $("resume");
  resume.hidden = !v;
  if (v) resume.textContent = "Tiếp tục ván · lượt " + (v.state.ply + 1);
}
$("solo").onclick = () => {
  if (readSave() && !confirm("Bắt đầu ván mới sẽ thay ván đã lưu. Tiếp tục?")) return;
  history = [];
  s = start(kind, chosenCount(), $("map").value, chosenOpt());
  me = 0;
  ready = true;
  render();
};
$("resume").onclick = () => {
  const v = readSave();
  if (!v) { refreshResume(); return; }
  const level = $(isElo ? "elo" : "difficulty");
  if ([...level.options].some(o => o.value === String(v.level))) level.value = String(v.level);
  if (canMulti) $("count").value = String(v.state.count);
  history = [];
  s = v.state;
  me = 0;
  ready = true;
  render();
};
function lobby(message = "") {
  clearTimeout(timer);
  clockSide = null;
  ready = false;
  const socket = ws;
  ws = null;
  if (socket) socket.close();
  s = null;
  list = [];
  $("match").hidden = true;
  $("menu").hidden = false;
  $("error").textContent = message;
  pending(false);
  refreshResume();
  ($("resume").hidden ? $("solo") : $("resume")).focus();
}
$("exit").onclick = () => {
  if (ws && !confirm("Rời phòng đang chơi?")) return;
  lobby();
};
function pending(value) {
  for (const el of $("menu").querySelectorAll("button,input,select"))
    el.disabled = value;
}
let connecting = false;
async function connect(code) {
  if (connecting || ws) return;
  connecting = true;
  pending(true);
  try {
    $("error").textContent = "Đang kết nối…";
    let address;
    if (location.pathname.startsWith("/ban/"))
      address = location.origin.replace("http", "ws");
    else {
      const { SERVER } = await import("../co-chien/may-chu.js");
      address =
        SERVER ||
        (["localhost", "127.0.0.1"].includes(location.hostname)
          ? "ws://" + location.hostname + ":3000"
          : "");
    }
    if (!address) {
      lobby("Trang này chưa cấu hình máy chủ phòng. Bạn vẫn có thể chơi với máy.");
      return;
    }
    const url = new URL("/ban/ws", address);
    const socket = (ws = new WebSocket(url));
    const timeout = setTimeout(() => fail("Máy chủ phòng chưa phản hồi. Thử lại hoặc chơi với máy."), 8000);
    socket.onopen = () => {
      if (socket === ws) socket.send(JSON.stringify({ kind, code, count: chosenCount(), map: $("map").value, opt: chosenOpt() }));
    };
    function fail(message) {
      if (socket !== ws) return;
      clearTimeout(timeout);
      lobby(message);
    }
    socket.onclose = () => fail("Mất kết nối với máy chủ phòng.");
    socket.onmessage = (e) => {
      if (socket !== ws) return;
      let msg;
      try { msg = JSON.parse(e.data); } catch { return fail("Máy chủ trả về dữ liệu không hợp lệ."); }
      if (!msg || (!msg.error && msg.state?.kind !== kind))
        return fail("Máy chủ trả về dữ liệu không hợp lệ.");
      if (msg.error) return fail(msg.error);
      clearTimeout(timeout);
      s = msg.state;
      me = msg.p;
      ready = msg.ready;
      revision = msg.revision;
      undoAsk = msg.undoAsk;
      // Phòng online: máy chủ giữ giờ, máy này chỉ đếm lùi từ lúc nhận tin.
      clockAt = Date.now();
      clockSide = s.clock && ready && s.win === null ? s.turn : null;
      render(msg.code);
    };
  } catch {
    lobby("Kiểm tra lại địa chỉ máy chủ phòng.");
  } finally {
    connecting = false;
  }
}
$("host").onclick = () => connect("");
$("join").onsubmit = (e) => {
  e.preventDefault();
  connect($("code").value);
};
pending(false);
refreshResume();
if (kind === "ngua") {
  const theme = document.createElement("link");
  theme.rel = "stylesheet";
  theme.href = new URL("./ngua.css", import.meta.url);
  document.head.append(theme);
}
const board = $("board"),
  actions = $("actions");
const mine = () => ready && s.win === null && s.turn === me;
function render(code) {
  clearTimeout(timer);
  selected = [];
  if (hint && hint.ply !== s?.ply) hint = null;
  if (hint) selected = [hint.move[0]];
  if (!ws) storeSave();
  $("menu").hidden = true;
  $("match").hidden = false;
  $("exit").textContent = ws ? "Rời phòng" : s.win === null ? "Tạm dừng" : "Về menu";
  const mode = ws ? "Mã phòng " + code : "Đấu với máy";
  const sideNames = kind === "vua" ? ["Trắng", "Đen"] : kind === "tuong" ? ["Đỏ", "Đen"] : null;
  $("mode").textContent = mode + (ready && sideNames ? " · Bạn cầm " + sideNames[me] : "");
  $("status").textContent = !ready
    ? "Chờ bạn nhập mã…"
    : s.win === (s.count || 2)
      ? "Hòa ván này"
      : s.win !== null
        ? s.win === me
          ? "Bạn thắng!"
          : "Bạn thua"
        : mine()
          ? "Lượt của bạn"
          : ws
            ? "Lượt người chơi " + (s.turn + 1)
            : "Máy đang nghĩ…";
  $("note").textContent = !ready
    ? "Gửi mã trên cho bạn bè và mở cùng trò chơi."
    : s.note;
  $("clock")?.remove();
  board.replaceChildren();
  actions.replaceChildren();
  if (!ready) {
    button(actions, "Sao chép mã", async (e) => {
      try {
        await navigator.clipboard.writeText(code);
        e.target.textContent = "Đã chép mã";
      } catch {
        $("note").textContent = "Chọn và sao chép mã ở đầu bàn.";
      }
    });
    return;
  }
  showClock();
  list = mine() || !ws ? moves(s) : [];
  if (kind === "dat") renderPropertyBoard(board, actions, s, me, list, mine(), send, button);
  else if (kind === "caro") renderCaro({ board, s, list, canMove: mine(), send, button });
  else if (kind === "oaq") renderOAQ({ board, actions, s, me, list, canMove: mine(), send, button });
  else if (s.hands) cards();
  else if (s.horseRules === 2) renderHorseBoard({ board, actions, state: s, me, canMove: mine(), list, send });
  else if (s.pos || s.horses) race();
  else grid();
  // AI VIP: tới lượt bạn thì tự tìm nước rất sâu và sáng ô đi, ô đến.
  if (vip && deepKinds.has(kind) && mine() && list.length) {
    if (hint) $("note").textContent = "👑 AI VIP chỉ: " + hint.text;
    else {
      $("note").textContent = "👑 AI VIP đang tính nước…";
      const ply = s.ply, state = s;
      // Stockfish / Fairy-Stockfish; trình duyệt không chạy được thì dùng AI của web
      engineMove(JSON.parse(JSON.stringify(s)), list, VIP_MS).catch(() => think(list, VIP_MS)).then((r) => {
        if (s !== state || s.ply !== ply || !r) return;
        const m = list[r.index];
        hint = { ply, move: m, text: (kind === "vua" ? m[0] + " → " + m[1] : "đi quân sáng màu") + " · " + (r.engine || "AI web") + " · độ sâu " + r.depth };
        render();
      });
    }
  }
  // Đi lại (chơi với máy): nhớ thế cờ mỗi lần tới lượt bạn, bấm thì quay về lượt trước của bạn.
  if (!ws && isElo && !Number(s.opt?.gio)) {
    const now = JSON.stringify(s);
    if (mine() && history.at(-1) !== now) history.push(now);
    if (history.length > (mine() ? 1 : 0) && (mine() || s.win !== null))
      button(actions, "↶ Đi lại", () => {
        if (mine()) history.pop();
        s = JSON.parse(history.pop()); // render sẽ đẩy lại thế này vào history
        clockSide = null;
        render();
      });
  }
  // Xin đi lại khi online: bên kia đồng ý thì máy chủ lùi về trước nước của bạn.
  if (ws && ready && isElo && s.win === null) {
    const say = (undo) => ws.send(JSON.stringify({ undo }));
    if (undoAsk === me) actions.append("Đang chờ bạn kia cho đi lại…");
    else if (undoAsk === 1 - me) {
      actions.append("Bạn kia xin đi lại. ");
      button(actions, "✔ Cho đi lại", () => say("yes"));
      button(actions, "✖ Không", () => say("no"));
    } else if (s.ply > (me === 0 ? 0 : 1)) button(actions, "↶ Xin đi lại", () => say("ask"));
  }
  if (s.win !== null)
    button(actions, ws ? "Về menu" : "Chơi lại", () => {
      if (ws) return lobby();
      const tally = s.tally;
      history = [];
      s = start(kind, s.count, s.map, s.opt);
      if (tally && kind === "bai") s.tally = s.tally.map((v, k) => v + tally[k]); // điểm cộng dồn qua các ván
      render();
    }, "primary");
  feedback();
  if (s.win === null && !ws && !mine())
    timer = setTimeout(async () => {
      // máy mức cao: tìm nước sâu như tuyển thủ, giới hạn độ sâu để AI VIP (tính hết 4 giây) luôn nhìn xa hơn
      const state = s, ply = s.ply, [ms, depth] = (deepKinds.has(kind) && ({ 1400: [300, 1], 1800: [800, 2], 2200: [1500, 3] })[botLevel()]) || [0];
      const r = ms ? await think(list, ms, depth) : null;
      if (s !== state || s.ply !== ply || s.win !== null) return;
      play(s, list[r ? r.index : bot(list, botLevel())]);
      render();
    }, 550);
}
// Đồng hồ cờ: trừ thời gian bên vừa đi mỗi lần vẽ, hết giờ thì thua.
// shortcut: chỉ tính giờ khi chơi với máy; phòng online cần máy chủ giữ giờ.
let clockSide = null, clockAt = 0, undoAsk = null;
const fmt = (ms) => { const t = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
function showClock() {
  const min = Number(s.opt?.gio) || 0;
  if (!min || (ws && !s.clock)) { clockSide = null; return; }
  if (!ws) {
    s.clock ||= [min * 6e4, min * 6e4];
    const now = Date.now();
    if (clockSide !== null) s.clock[clockSide] -= now - clockAt;
    clockSide = s.win === null ? s.turn : null;
    clockAt = now;
  }
  const el = document.createElement("div");
  el.id = "clock";
  el.innerHTML = [1 - me, me].map((k) => `<span data-side="${k}">${k === me ? "Bạn" : ws ? "Đối thủ" : "Máy"} ${fmt(s.clock[k])}</span>`).join("");
  board.before(el);
  tickClock();
}
function tickClock() {
  const el = $("clock");
  if (!el || clockSide === null || $("match").hidden) return;
  const left = Math.max(0, s.clock[clockSide] - (Date.now() - clockAt));
  el.querySelectorAll("span").forEach((x) => x.classList.toggle("on", +x.dataset.side === clockSide));
  el.querySelector(`[data-side="${clockSide}"]`).textContent = (clockSide === me ? "Bạn " : ws ? "Đối thủ " : "Máy ") + fmt(left);
  if (left <= 0 && !ws) { // online: chờ máy chủ báo hết giờ
    s.clock[clockSide] = 0;
    s.win = 1 - clockSide;
    s.note = "Hết giờ!";
    clockSide = null;
    s.ply++;
    render();
  }
}
setInterval(tickClock, 250);
// Âm thanh + rung/pháo giấy theo nước vừa đi: so với lần vẽ trước để biết có ăn quân, tung xúc xắc hay hết ván.
let fxPly = -1, fxWin = null, fxCount = 0;
const pieceCount = () => s.fen ? s.fen.split(" ")[0].replace(/[^a-z]/gi, "").length : s.board ? s.board.filter(Boolean).length : s.horses ? s.horses.flat().filter((n) => n >= 0).length : 0;
function feedback() {
  const count = pieceCount(), fresh = s.ply !== fxPly;
  if (fresh && fxPly >= 0 && s.ply > fxPly) {
    if (s.win !== null && fxWin === null) {
      if (s.win === me) { sound("win"); confetti(); }
      else if (s.win !== (s.count || 2)) { sound("lose"); shake(board, 10); }
    } else if (count < fxCount || /Đá ngựa|phá sản/.test(s.note)) { sound("capture"); shake(board); }
    else if (/Xúc xắc|^\d \+ \d/.test(s.note)) sound("dice");
    else if (s.hands) sound("card");
    else if (/trả \d|lãnh|\+200/.test(s.note)) sound("money");
    else sound("move");
  }
  fxPly = s.ply;
  fxWin = s.win;
  fxCount = count;
}
const muteBtn = $("mute");
const showMute = () => { muteBtn.textContent = muted ? "🔇" : "🔊"; muteBtn.setAttribute("aria-label", muted ? "Bật tiếng" : "Tắt tiếng"); };
muteBtn.onclick = () => { setMuted(!muted); showMute(); };
showMute();
const musicBtn = $("music");
const showMusic = () => { musicBtn.textContent = "🎵"; musicBtn.classList.toggle("off", !musicOn); musicBtn.setAttribute("aria-pressed", musicOn); };
musicBtn.onclick = () => { setMusic(!musicOn); showMusic(); };
showMusic();
// trình duyệt chỉ cho phát tiếng sau lần chạm đầu
if (musicOn) addEventListener("pointerdown", () => setMusic(true), { once: true });
// Vẽ lại cả bàn mỗi nước, nên nhớ lần vẽ trước để quân trượt và bài bay từ chỗ cũ sang.
let shownPly = -1, handRects = new Map();
const slide = (el, from, ms = 320) => {
  if (!el?.animate || !from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const to = el.getBoundingClientRect();
  el.style.zIndex = 4;
  el.animate([{ transform: `translate(${from.x - to.x}px,${from.y - to.y}px) scale(${from.width / to.width || 1})` },
    { transform: "translateY(-6px) scale(1.08)", offset: .8 }, { transform: "none" }],
    { duration: ms, easing: "cubic-bezier(.3,.7,.3,1)" }).onfinish = () => (el.style.zIndex = "");
};
function grid() {
  const royal = kind === "vua",
    animal = kind === "thu",
    w = royal ? 8 : animal ? 7 : 9;
  const c = royal ? new Chess(s.fen) : null;
  const pieces = c ? c.board().flat() : s.board;
  const key = (i) => (royal ? "abcdefgh"[i % 8] + (8 - Math.floor(i / 8)) : i);
  board.className = "grid " + kind;
  board.style.setProperty("--w", w);
  const choices = mine() ? list.filter((m) => m[0] === selected[0]) : [];
  if (s.win === null && c?.isCheck())
    $("note").textContent = s.note + " · Chiếu!";
  for (const idx of range(pieces.length)) {
    const i = me ? pieces.length - 1 - idx : idx,
      v = pieces[i],
      id = key(i);
    const side = royal ? +(v?.color === "b") : +(v < 0);
    let label = "";
    const terrain = animal ? jungleTerrain(i, river(i), trap(i)) : null;
    if (animal) label = jungleLabel(v);
    else if (!royal && v)
      label = (side ? " 車馬象士將炮卒卒" : " 俥傌相仕帥砲兵兵")[Math.abs(v)];
    const targets = choices.filter((m) => m[1] === id);
    const tile = button(
      board,
      "",
      () => {
        if (!mine()) return;
        if (targets.length > 1) {
          actions.replaceChildren();
          for (const m of targets)
            button(
              actions,
              { q: "Hậu", b: "Tượng", r: "Xe", n: "Mã" }[m[3]],
              () => send(list.indexOf(m)),
            );
        } else if (targets.length) send(list.indexOf(targets[0]));
        else {
          selected = selected[0] === id ? [] : [id];
          board.replaceChildren();
          actions.replaceChildren();
          grid();
          board.children[idx]?.focus();
        }
      },
      "tile " + (v ? colors[side] : ""),
    );
    const viTri = royal ? id : "Hàng " + (Math.floor(i / w)+1) + ", cột " + (i % w + 1);
    const tenQuan = royal && v
      ? ({ k:"Vua",q:"Hậu",r:"Xe",b:"Tượng",n:"Mã",p:"Tốt" })[v.type] + (side ? " đen" : " trắng")
      : kind === "tuong" && v
        ? ["", "Xe", "Mã", "Tượng", "Sĩ", "Tướng", "Pháo", "Tốt", "Tốt liệt"][Math.abs(v)] + (side ? " đen" : " đỏ")
        : label;
    tile.setAttribute("aria-label", [viTri, terrain?.label, tenQuan || "Ô trống", targets.length ? "Có thể đi tới" : ""].filter(Boolean).join(", "));
    tile.setAttribute("aria-pressed", String(selected[0] === id));
    if (v) {
      if (animal) {
        tile.append(junglePiece(v));
      } else if (royal) {
        tile.append(quanCoVua(v.type, v.color));
      } else {
        const piece = document.createElement("span");
        piece.className = "piece-glyph" + (Math.abs(v) === 8 ? " liet" : "");
        piece.textContent = label;
        tile.append(piece);
      }
    }
    if (royal) {
      const col = i % 8,
        row = Math.floor(i / 8);
      if (idx % 8 === 0) {
        const r = document.createElement("span");
        r.className = "coord-rank";
        r.textContent = String(8 - row);
        tile.append(r);
      }
      if (idx >= 56) {
        const f = document.createElement("span");
        f.className = "coord-file";
        f.textContent = "abcdefgh"[col];
        tile.append(f);
      }
    }
    tile.dataset.id = id;
    if (((i % w) + Math.floor(i / w)) % 2) tile.classList.add("dark");
    if (terrain) tile.classList.add(...terrain.classes);
    if (id === selected[0]) tile.classList.add("chosen");
    if (targets.length) tile.classList.add("target");
    if (hint && hint.move[1] === id) tile.classList.add("hint");
    if (s.last?.includes(id)) tile.classList.add("last");
  }
  if (s.last && s.ply !== shownPly) {
    const at = (id) => [...board.children].find((t) => t.dataset.id === String(id));
    slide(at(s.last[1])?.firstElementChild, at(s.last[0])?.getBoundingClientRect());
  }
  shownPly = s.ply;
}
function cards() {
  const count = s.count || s.hands.length;
  // luật ghi "Người k" theo số ghế; đổi sang tên đang hiện trên bàn (Bạn, Máy 1...)
  const who = (k) => (k === me ? "Bạn" : ws ? "Người " + (k + 1) : "Máy " + k);
  $("note").textContent = s.note.replace(/(Nhất|Nhì|Ba|Bét|Người) (\d)/g, (_, w, n) => (w === "Người" ? "" : w + " ") + who(n - 1));
  board.className = "cards-table";
  const opps = document.createElement("div");
  opps.className = "opponents";
  for (const p of range(count).filter((p) => p !== me)) {
    const seat = document.createElement("div");
    seat.className = "seat" + (s.turn === p && s.win === null ? " active-turn" : "");
    const n = s.hands[p].length ?? s.hands[p];
    const name = document.createElement("span");
    name.className = "seat-name";
    const rankAt = s.done?.indexOf(p) ?? -1;
    name.textContent = `${ws ? "Người" : "Máy"} ${ws ? p + 1 : p} · ` + (rankAt >= 0 ? "Hết bài, thứ " + (rankAt + 1) : n + " lá" + (s.passed?.[p] ? " · Bỏ lượt" : "")) + (s.tally ? ` · ${s.tally[p] > 0 ? "+" : ""}${s.tally[p]} điểm` : "");
    const fan = document.createElement("span");
    fan.className = "mini-fan";
    fan.setAttribute("aria-hidden", "true");
    for (let i = 0; i < Math.min(n, 5); i++) fan.append(document.createElement("i"));
    seat.append(fan, name);
    opps.append(seat);
  }
  board.append(opps);

  const felt = document.createElement("div");
  felt.className = "table-center";
  const hint = document.createElement("p");
  hint.className = "table-hint";
  hint.textContent = s.table.length
    ? "Bài trên bàn"
    : !s.ply && mine()
      ? "Lượt đầu: đánh kèm " + cardName(s.hands[me][0])
      : s.note || "Chưa có bài trên bàn";
  felt.append(hint);
  if (s.table.length) {
    const pile = document.createElement("div");
    pile.className = "cards-pile";
    pile.setAttribute("role", "img");
    pile.setAttribute("aria-label", s.table.map(cardName).join(", "));
    for (const value of s.table) {
      const el = document.createElement("span");
      el.className = "playing-card table-card" + (value % 4 >= 2 ? " red" : "");
      el.dataset.card = value;
      cardFace(el, value);
      pile.append(el);
    }
    felt.append(pile);
  }
  board.append(felt);
  const seatRect = opps.querySelector(".seat")?.getBoundingClientRect();

  const controls = document.createElement("div");
  controls.className = "hand-title";
  const yours = document.createElement("span");
  yours.textContent = "Bài của bạn · " + s.hands[me].length + " lá" + (s.tally ? ` · ${s.tally[me] > 0 ? "+" : ""}${s.tally[me]} điểm` : "");
  const picked = document.createElement("span");
  picked.setAttribute("role", "status");
  controls.append(yours, picked);
  board.append(controls);
  const hand = document.createElement("div");
  hand.className = "cards-hand";
  const hit = button(actions, "Đánh bài", () => {}, "primary");
  hit.disabled = true;
  hit.hidden = s.win !== null;

  for (const value of s.hands[me]) {
    const el = button(
      hand,
      "",
      () => {
        if (!mine()) return;
        const chosen = el.classList.toggle("card-picked");
        el.setAttribute("aria-pressed", String(chosen));
        selected = chosen
          ? [...selected, value].sort((a, b) => a - b)
          : selected.filter((v) => v !== value);
        picked.textContent = selected.length ? "Đã chọn " + selected.length + " lá" : "";
        const i = list.findIndex((m) => m[1]?.join() === selected.join());
        hit.disabled = i < 0;
        hit.onclick = () => send(i);
      },
      "playing-card" + (value % 4 >= 2 ? " red" : ""),
    );
    el.setAttribute("aria-label", cardName(value));
    el.setAttribute("aria-pressed", "false");
    el.disabled = !mine();
    el.dataset.card = value;
    cardFace(el, value);
  }
  board.append(hand);
  const fresh = s.ply !== shownPly;
  if (fresh) {
    // lá mới đánh bay từ tay mình hoặc từ ghế máy ra giữa bàn; đầu ván thì chia bài từ giữa bàn
    board.querySelectorAll(".table-card").forEach((el, k) => setTimeout(() => slide(el, handRects.get(el.dataset.card) || seatRect, 380), k * 40));
    if (!s.ply) {
      const mid = felt.getBoundingClientRect();
      hand.querySelectorAll(".playing-card").forEach((el, k) => el.animate?.([{ transform: `translate(${mid.x + mid.width / 2 - el.getBoundingClientRect().x}px,${mid.y - el.getBoundingClientRect().y}px) rotate(180deg) scale(.4)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, delay: k * 45, easing: "ease-out", fill: "backwards" }));
    }
  }
  handRects = new Map([...hand.children].map((el) => [el.dataset.card, el.getBoundingClientRect()]));
  shownPly = s.ply;
  if (mine() && list[0]?.[0] === "pass")
    button(actions, "Bỏ lượt", () => send(0));
}
function race() {
  const land = !!s.pos,
    count = s.count || (land ? s.pos.length : s.horses.length),
    maxRounds = 30 * count,
    w = land ? 6 : 8;
  board.className = "ring " + (land ? "monopoly" : "ludo");
  board.style.setProperty("--w", w);
  const center = document.createElement("div");
  center.className = "center";

  const logo = document.createElement("div");
  logo.className = "board-logo";
  logo.textContent = land ? "CỜ TỶ PHÚ" : "CỜ CÁ NGỰA";
  center.append(logo);

  if (!land && s.die) {
    const dieBox = document.createElement("div");
    dieBox.className = "dice-face";
    dieBox.textContent = "⚀⚁⚂⚃⚄⚅"[s.die - 1] || String(s.die);
    center.append(dieBox);
  }

  const playersBox = document.createElement("div");
  playersBox.className = "players-box";
  const order = [me, ...range(count).filter((p) => p !== me)];
  for (const p of order) {
    const row = document.createElement("div");
    row.className = "player-card " + colors[p] + (s.turn === p ? " active-turn" : "");
    const name = document.createElement("span");
    name.className = "p-name";
    name.textContent =
      (p === me ? "Bạn" : "Người " + (p + 1)) +
      (s.out?.[p] ? " (phá sản)" : "");
    const stat = document.createElement("span");
    stat.className = "p-stat";
    stat.textContent = land
      ? "$" + s.money[p]
      : s.horses[p]
          .map((n) => (n < 0 ? "○" : n >= 28 ? "⌂" + (n - 27) : "♞"))
          .join(" ");
    row.append(name, stat);
    playersBox.append(row);
  }
  center.append(playersBox);

  const roundInfo = document.createElement("div");
  roundInfo.className = "round-info";
  roundInfo.textContent = land
    ? "Lượt " + Math.min(maxRounds, s.round + 1) + "/" + maxRounds
    : s.die
      ? "Xúc xắc: " + s.die
      : "28 ô · 4 ngựa";
  center.append(roundInfo);
  board.append(center);

  const tokens = ["🚗", "🎩", "🚢", "🐕"];
  const corners = { 0: "🏁", 5: "🔒", 10: "🅿️", 15: "👮" };
  for (let i = 0; i < 4 * (w - 1); i++) {
    const edge = Math.floor(i / (w - 1)),
      k = i % (w - 1);
    const el = document.createElement("div");
    el.style.gridColumn = [k + 1, w, w - k, 1][edge];
    el.style.gridRow = [1, k + 1, w, w - k][edge];
    el.className = "stop";
    if (land) {
      el.classList.add("edge-" + edge);
      if (i % 5 === 0) {
        el.classList.add("corner");
        const icon = document.createElement("span");
        icon.className = "corner-icon";
        icon.textContent = corners[i] || "";
        const lbl = document.createElement("span");
        lbl.className = "stop-name";
        lbl.textContent = towns[i];
        el.append(icon, lbl);
      } else {
        const strip = document.createElement("span");
        strip.className = "prop-strip grp-" + edge;
        const lbl = document.createElement("span");
        lbl.className = "stop-name";
        lbl.textContent = towns[i];
        const pr = document.createElement("span");
        pr.className = "stop-price";
        pr.textContent = "$" + price(i);
        el.append(strip, lbl, pr);
      }
      if (s.owner[i] >= 0) {
        el.classList.add("owned", colors[s.owner[i]]);
      }
    } else {
      const startIdx =
        i === 0
          ? 0
          : count === 2
            ? i === 14
              ? 1
              : -1
            : i % 7 === 0
              ? i / 7
              : -1;
      if (startIdx >= 0 && startIdx < count) {
        el.classList.add("start-tile", colors[startIdx]);
        el.textContent = "★";
      } else {
        el.textContent = String(i + 1);
      }
    }
    const pawns = document.createElement("div");
    pawns.className = "pawns";
    for (const p of range(count)) {
      if (s.out?.[p]) continue;
      const here = land
        ? s.pos[p] === i
        : s.horses[p].some((n) => n >= 0 && n < 28 && track(p, n, count) === i);
      if (here) {
        const pawn = document.createElement("b");
        pawn.className = "pawn " + colors[p];
        pawn.textContent = land ? tokens[p] || "●" : "♞";
        pawns.append(pawn);
      }
    }
    if (pawns.childNodes.length) el.append(pawns);
    board.append(el);
  }
  if (mine())
    list.forEach(([a, n], i) => {
      let text =
        a === "roll"
          ? "Tung xúc xắc"
          : a === "pass"
            ? "Bỏ qua"
            : a === "buy"
              ? "Mua · " + price(s.pos[me])
              : (s.horses[me][a] < 0
                  ? "Ra quân"
                  : "Ô " + (track(me, s.horses[me][a], count) + 1)) +
                " → " +
                (n >= 28 ? "nhà " + (n - 27) : track(me, n, count) + 1);
      if (
        typeof a === "number" &&
        s.horses[me][a] < 0 &&
        a !== s.horses[me].indexOf(-1)
      )
        return;
      button(actions, text, () => send(i), i === 0 ? "primary" : "");
    });
}
