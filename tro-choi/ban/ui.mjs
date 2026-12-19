import {
  names,
  multiKinds,
  eloKinds,
  range,
  card,
  start,
  moves,
  bot,
  play,
  track,
  towns,
  price,
  river,
  trap,
} from "./rules.mjs";
import { Chess } from "./chess.mjs";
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
if (isElo) $("elo").hidden = false;
else $("difficulty").hidden = false;
const botLevel = () => (isElo ? Number($("elo").value) || 1400 : $("difficulty").value || "hard");
$("rules").textContent =
  {
    vua: "Trắng đi trước. Chọn quân rồi chọn ô sáng. Chiếu hết để thắng. Khi phong cấp, chọn quân mới.",
    tuong:
      "Đỏ đi trước. Chọn quân rồi chọn điểm đến. Mã bị cản chân, tượng không qua sông, pháo ăn qua một ngòi. Chiếu bí hoặc làm đối thủ hết nước để thắng.",
    thu: "Vào hang đối thủ hoặc khiến đối thủ hết nước. Đi một ô ngang hoặc dọc. Từ yếu đến mạnh: chuột, mèo, chó, sói, báo, hổ, sư tử, voi. Ăn quân bằng hoặc yếu hơn. Chuột ăn voi trên cạn, voi không ăn chuột. Chuột bơi, hổ và sư tử nhảy qua sông nếu không vướng chuột. Quân trong bẫy địch mất sức phòng thủ.",
    bai: "Chơi 2, 3 hoặc 4 người, mỗi bên 13 lá. Người có lá thấp nhất phải đánh lá đó trong lượt đầu. Chọn lẻ, đôi, bộ ba, tứ quý, sảnh từ 3 lá hoặc từ 3 đôi thông (không dùng 2 trong dây). Đánh cùng kiểu lớn hơn hoặc bỏ lượt. Ba đôi thông chặt một heo, tứ quý chặt thêm đôi heo và ba đôi thông, bốn đôi thông chặt cả tứ quý. Hết bài trước thắng. Không tính tới trắng hay thối.",
    ngua: "Chơi 2, 3 hoặc 4 người. Ván nhanh 28 ô. Tung 6 để ra quân và được tung tiếp. Chọn ngựa để đi theo chiều kim đồng hồ. Không vượt quân, đáp đúng ô đối thủ để đá về chuồng. Sau một vòng, đưa đủ bốn ngựa vào các ô nhà 1–4 bằng số bước chính xác. Nên đưa ngựa đầu vào ô 4 trước.",
    dat: "Chơi 2, 3 hoặc 4 người. Ván nhanh 20 ô. Mỗi bên có 1.200. Qua Xuất phát nhận 200. Mua đất khi dừng ở ô trống. Tiền thuê bằng nửa giá đất. Thuế mất 120, cơ hội nhận 180 hoặc mất 80. Hết 30 lượt mỗi người so tiền và giá đất, âm tiền thua ngay.",
  }[kind] + " Ván dài tới 500 thao tác được tính hòa.";
let s,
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
    if (!a || a.kind !== kind || a.win !== null || !Number.isInteger(a.ply) || a.ply < 0 || a.ply >= 500 ||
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
  s = start(kind, chosenCount());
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
  s = v.state;
  me = 0;
  ready = true;
  render();
};
function lobby(message = "") {
  clearTimeout(timer);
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
      if (socket === ws) socket.send(JSON.stringify({ kind, code, count: chosenCount() }));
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
const board = $("board"),
  actions = $("actions");
const mine = () => ready && s.win === null && s.turn === me;
function render(code) {
  clearTimeout(timer);
  selected = [];
  if (!ws) storeSave();
  $("menu").hidden = true;
  $("match").hidden = false;
  $("exit").textContent = ws ? "Rời phòng" : s.win === null ? "Tạm dừng" : "Về menu";
  $("mode").textContent = ws ? "Mã phòng " + code : "Đấu với máy";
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
  list = mine() || !ws ? moves(s) : [];
  if (s.hands) cards();
  else if (s.pos || s.horses) race();
  else grid();
  if (s.win !== null)
    button(actions, ws ? "Về menu" : "Chơi lại", () => {
      if (ws) return lobby();
      s = start(kind, s.count);
      render();
    }, "primary");
  else if (!ws && !mine())
    timer = setTimeout(() => {
      play(s, list[bot(list, botLevel())]);
      render();
    }, 550);
}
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
    if (royal && v) label = "♚♛♜♝♞♟"["kqrbnp".indexOf(v.type)];
    if (!royal && v)
      label = animal
        ? Array.from(" 🐭🐱🐶🐺🐆🐯🦁🐘")[Math.abs(v)]
        : (side ? " 車馬象士將炮卒" : " 俥傌相仕帥砲兵")[Math.abs(v)];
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
    const tenQuan = royal && v ? ({ k:"Vua",q:"Hậu",r:"Xe",b:"Tượng",n:"Mã",p:"Tốt" })[v.type] + (side?" đen":" trắng") : label;
    tile.setAttribute("aria-label", [viTri, tenQuan || "Ô trống", targets.length ? "Có thể đi tới" : ""].filter(Boolean).join(", "));
    tile.setAttribute("aria-pressed", String(selected[0] === id));
    if (v) {
      if (animal) {
        const disc = document.createElement("span");
        disc.className = "piece-disc";
        disc.textContent = label;
        const rank = document.createElement("span");
        rank.className = "rank-badge";
        rank.textContent = String(Math.abs(v));
        disc.append(rank);
        tile.append(disc);
      } else {
        const piece = document.createElement("span");
        piece.className = "piece-glyph";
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
    if (kind === "tuong" && Math.floor(i / w) === 4)
      tile.classList.add(me ? "river-top" : "river-bottom");
    if (animal) {
      if (river(i)) tile.classList.add("water");
      if (trap(i)) tile.classList.add("trap");
      if ([3, 59].includes(i)) tile.classList.add("den");
    }
    if (id === selected[0]) tile.classList.add("chosen");
    if (targets.length) tile.classList.add("target");
    if (s.last?.includes(id)) tile.classList.add("last");
  }
}
function cards() {
  const count = s.count || s.hands.length;
  board.className = "cards-table";
  const opps = document.createElement("div");
  opps.className = "opponents";
  for (const p of range(count).filter((p) => p !== me)) {
    const seat = document.createElement("div");
    seat.className = "seat" + (s.turn === p ? " active-turn" : "");
    const n = s.hands[p].length ?? s.hands[p];
    const name = document.createElement("span");
    name.className = "seat-name";
    name.textContent = `Người ${p + 1}`;
    const fan = document.createElement("span");
    fan.className = "mini-fan";
    fan.textContent = "🂠".repeat(Math.min(n, 5)) + ` (${n})`;
    seat.append(name, fan);
    opps.append(seat);
  }
  board.append(opps);

  const felt = document.createElement("div");
  felt.className = "table-center";
  const hint = document.createElement("p");
  hint.className = "table-hint";
  hint.textContent =
    !s.ply && mine()
      ? "Lượt đầu: đánh kèm " + card(s.hands[me][0])
      : s.note || "Chọn bài để đánh";
  felt.append(hint);
  board.append(felt);

  const hand = document.createElement("div");
  hand.className = "cards-hand";
  const hit = button(actions, "Đánh bài", () => {}, "primary");
  hit.disabled = true;
  for (const value of s.hands[me]) {
    const label = card(value);
    const suit = label.slice(-1);
    const rank = label.slice(0, -1);
    const el = button(
      hand,
      "",
      () => {
        if (!mine()) return;
        el.classList.toggle("chosen");
        selected = selected.includes(value)
          ? selected.filter((v) => v !== value)
          : [...selected, value].sort((a, b) => a - b);
        const i = list.findIndex((m) => m[1]?.join() === selected.join());
        hit.disabled = i < 0;
        hit.onclick = () => send(i);
      },
      "playing-card" + (value % 4 >= 2 ? " red" : ""),
    );
    const tl = document.createElement("span");
    tl.className = "card-corner tl";
    tl.textContent = rank + suit;
    const mid = document.createElement("span");
    mid.className = "card-suit";
    mid.textContent = suit;
    const br = document.createElement("span");
    br.className = "card-corner br";
    br.textContent = rank + suit;
    el.append(tl, mid, br);
  }
  board.append(hand);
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
