// Ô ăn quan: 10 ô dân (mỗi ô 5 sỏi) và 2 ô quan (mỗi ô 1 quan = 10 điểm).
// Ô 0 = quan trái, 1–5 = ruộng người 1, 6 = quan phải, 7–11 = ruộng người 2. Rải theo chiều +1 hoặc −1.
export const QUAN = [0, 6];
const own = (p) => (p ? [7, 8, 9, 10, 11] : [1, 2, 3, 4, 5]);
const wrap = (i) => (i + 12) % 12;

// opt.non: ô quan còn quan mà chưa đủ bấy nhiêu dân là quan non, chưa được ăn.
export function startOAQ(opt = {}) {
  return { non: Number(opt.non) || 0, pits: [0, 5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5], quan: [1, 1], score: [0, 0] };
}

const has = (o, i) => o.pits[i] > 0 || (QUAN.includes(i) && o.quan[QUAN.indexOf(i)] > 0);

// Hết dân trên ruộng thì lấy 5 sỏi đã ăn ra rải lại (thiếu thì vay, điểm có thể âm).
function refill(o, p) {
  if (own(p).some((i) => o.pits[i])) return false;
  for (const i of own(p)) o.pits[i] = 1;
  o.score[p] -= 5;
  return true;
}

// Rải một nước, trả về số điểm ăn được. Không đổi lượt.
// ghi: mảng nhận từng bước để diễn lại trên bàn: ["b", ô] bốc hết, ["r", ô] rải một sỏi, ["a", ô, điểm] ăn, ["n", ô] gặp quan non nên dừng.
export function sow(o, p, from, dir, ghi) {
  let i = from, hand = o.pits[from], got = 0;
  o.pits[from] = 0;
  ghi?.push(["b", from]);
  for (let guard = 0; guard < 200; guard++) {
    while (hand) { i = wrap(i + dir); o.pits[i]++; hand--; ghi?.push(["r", i]); }
    const next = wrap(i + dir);
    if (has(o, next)) {
      if (QUAN.includes(next)) break; // gặp ô quan còn quân: mất lượt
      hand = o.pits[next]; o.pits[next] = 0; i = next; // bốc ô kế tiếp rải tiếp
      ghi?.push(["b", next]);
      continue;
    }
    // ô kế trống: ăn ô sau nó, rồi cứ cách một ô trống lại ăn tiếp
    let e = next;
    while (!has(o, e) && has(o, wrap(e + dir))) {
      const c = wrap(e + dir), q = QUAN.indexOf(c);
      if (q >= 0 && o.quan[q] && o.pits[c] < (o.non || 0)) { ghi?.push(["n", c]); break; }
      const an = o.pits[c] + (q >= 0 ? o.quan[q] * 10 : 0);
      got += an;
      ghi?.push(["a", c, an]);
      o.pits[c] = 0;
      if (q >= 0) o.quan[q] = 0;
      e = wrap(c + dir);
    }
    break;
  }
  o.score[p] += got;
  return got;
}

const over = (o) => QUAN.every((i) => !has(o, i));
const clone = (s) => ({ non: s.non, pits: s.pits.slice(), quan: s.quan.slice(), score: s.score.slice() });

function bestReply(o, p) {
  let best = 0;
  const t = clone(o);
  refill(t, p);
  for (const i of own(p)) if (t.pits[i]) for (const d of [1, -1]) best = Math.max(best, sow(clone(t), p, i, d));
  return best;
}

// Nước đi: [ô, chiều, điểm] — điểm = ăn được trừ phần đối thủ ăn lại ngay.
export function oaqMoves(s, cham = true) {
  const p = s.turn, o = clone(s);
  refill(o, p);
  const out = [];
  for (const i of own(p)) {
    if (!o.pits[i]) continue;
    for (const d of [1, -1]) {
      if (!cham) { out.push([i, d]); continue; }
      const t = clone(o), got = sow(t, p, i, d);
      out.push([i, d, got - 0.8 * (over(t) ? 0 : bestReply(t, 1 - p))]);
    }
  }
  return out;
}

export function playOAQ(s, [i, d]) {
  const p = s.turn;
  const o = clone(s);
  const lent = refill(o, p);
  s.goc = clone(o); // thế bàn trước khi rải, để máy người xem diễn lại từng bước
  s.buoc = [];
  const got = sow(o, p, i, d, s.buoc);
  Object.assign(s, o);
  s.last = [i, i];
  s.note = (lent ? "Rải lại 5 dân · " : "") + (got ? "Ăn " + got + " điểm" : "Không ăn được") + (s.buoc.at(-1)[0] === "n" ? " · Quan non, chưa ăn được quan" : "");
  // hai quan đã bị ăn mà thế bàn lặp lại (dân kẹt trong ô quan): dừng, chấm điểm, khỏi rải lại mãi
  const the = s.pits.join() + "/" + p, lap = !s.quan[0] && !s.quan[1] && s.daQua?.includes(the);
  if (!s.quan[0] && !s.quan[1]) s.daQua = [...(s.daQua || []), the];
  if (over(s) || lap) {
    // hết quan: dân còn trên ruộng bên nào thuộc bên đó
    for (const q of [0, 1]) for (const k of own(q)) { s.score[q] += s.pits[k]; s.pits[k] = 0; }
    s.win = s.score[0] === s.score[1] ? 2 : s.score[0] > s.score[1] ? 0 : 1;
    s.note += ` · ${lap ? "Thế lặp lại" : "Hết quan"}, tàn dân: ${s.score[0]} – ${s.score[1]}`;
    return;
  }
  s.turn = 1 - p;
}

// Thế bàn sau một nước, không đụng ván đang chơi.
export const thuOAQ = (s, m) => { const t = { ...clone(s), turn: s.turn, win: null, daQua: s.daQua }; playOAQ(t, m); return t; };

let picked = null, lanVe = 0, daDien = null;
const ngu = (ms) => new Promise((xong) => setTimeout(xong, ms));
// Sỏi xếp thành đống tròn: viên thứ k luôn nằm một chỗ, thêm viên mới không làm đống xáo lên.
function dong(n) {
  const box = document.createElement("span");
  box.className = "soi";
  box.setAttribute("aria-hidden", "true");
  for (let k = 0; k < Math.min(n, 18); k++) {
    const v = document.createElement("i"), r = 34 * Math.sqrt((k + 0.35) / 9), g = k * 2.4 + 0.5;
    v.style.left = 50 + r * Math.cos(g) + "%";
    v.style.top = 50 + r * Math.sin(g) + "%";
    box.append(v);
  }
  return box;
}
// hx: đồ chơi của trình duyệt (tiếng, chữ bay, nhịp) do ui.mjs đưa vào; máy chủ phòng cũng dùng tệp này nên không import ở đầu.
export function renderOAQ({ board, actions, s, me, list, canMove, send, button, hint, hx, diem }) {
  const luot = ++lanVe;
  board.className = "oaq";
  board.replaceChildren();
  const top = me ? [5, 4, 3, 2, 1] : [11, 10, 9, 8, 7], bottom = me ? [7, 8, 9, 10, 11] : [1, 2, 3, 4, 5];
  const [left, right] = me ? [6, 0] : [0, 6];
  if (!canMove || !list.some((m) => m[0] === picked)) picked = null;
  if (hint) picked = hint[0];
  const o = [];
  const ve = (i, xem) => {
    const q = QUAN.indexOf(i), con = q >= 0 && xem.quan[q], t = o[i];
    t.replaceChildren(dong(xem.pits[i]));
    if (con) { const big = document.createElement("b"); big.className = "quan-to"; t.append(big); }
    const n = document.createElement("span");
    n.className = "dem";
    n.textContent = xem.pits[i];
    t.append(n);
    t.setAttribute("aria-label", (q >= 0 ? "Ô quan" : "Ô dân") + ", " + xem.pits[i] + " sỏi" + (con ? ", còn quan" : ""));
  };
  const cell = (i, cls, k = 0) => {
    const mineCell = canMove && list.some((m) => m[0] === i);
    o[i] = button(board, "", () => {
      if (!mineCell) return;
      picked = picked === i ? null : i;
      hx.tieng("cham");
      renderOAQ({ board, actions: actions.replaceChildren() || actions, s, me, list, canMove, send, button, hx, diem });
    }, cls + (mineCell ? " co-the" : "") + (picked === i ? " chon" : ""));
    o[i].style.setProperty("--k", k);
    ve(i, s);
  };
  cell(left, "o-quan trai");
  top.forEach((i, k) => cell(i, "o-dan tren", k));
  bottom.forEach((i, k) => cell(i, "o-dan duoi", k));
  cell(right, "o-quan phai");
  diem(s.score);
  if (picked !== null) {
    // hai mũi tên ngay cạnh ô đã chọn: chạm là rải về phía đó
    const h = document.createElement("div");
    h.className = "huong";
    h.style.setProperty("--k", bottom.indexOf(picked));
    for (const d of [-1, 1]) {
      const k = list.findIndex((m) => m[0] === picked && m[1] === d);
      if (k >= 0) button(h, "", () => { picked = null; send(k); }, (d > 0 ? "toi" : "lui") + (hint?.[1] === d ? " nen" : "")).setAttribute("aria-label", d > 0 ? "Rải sang phải" : "Rải sang trái");
    }
    board.append(h);
  } else if (canMove) {
    const p = document.createElement("p");
    p.className = "nhac";
    p.textContent = "Chạm một ô bên bạn, rồi chạm mũi tên chọn chiều rải.";
    actions.append(p);
  }

  // Diễn lại nước vừa đi: bốc sỏi lên tay, thả từng viên, ăn thì sỏi bay đi.
  const nhip = hx.nhip(), ma = s.ply + "/" + (s.buoc || []).join("-");
  if (!s.buoc?.length || !nhip || daDien === ma) return 0;
  const moi = daDien !== null || s.ply === 1;
  daDien = ma;
  if (!moi) return 0; // vừa mở lại ván đã lưu: không diễn nước cũ
  const xem = { pits: s.goc.pits.slice(), quan: s.goc.quan.slice() }, p = s.ply % 2 ? 0 : 1, score = s.goc.score.slice();
  const buoc = Math.min(230, Math.max(75, 5200 / s.buoc.length)) * nhip, ms = (c) => (c === "r" ? buoc : buoc * 2);
  const tay = document.createElement("div");
  tay.className = "tay";
  tay.style.transitionDuration = buoc * 0.8 + "ms";
  board.append(tay);
  for (let i = 0; i < 12; i++) ve(i, xem);
  diem(score);
  const toi = (i) => { const a = o[i].getBoundingClientRect(), b = board.getBoundingClientRect(); tay.style.translate = `${a.x - b.x + a.width / 2}px ${a.y - b.y + a.height / 2}px`; };
  (async () => {
    let cam = 0;
    await ngu(30);
    for (const [viec, i, n] of s.buoc) {
      if (luot !== lanVe) return; // bàn đã vẽ lại cho nước khác
      toi(i);
      if (viec === "b") {
        cam = xem.pits[i];
        xem.pits[i] = 0;
        ve(i, xem);
        o[i].classList.add("last");
        hx.tieng("nhac");
      } else {
        await ngu(ms(viec) * 0.55);
        if (luot !== lanVe) return;
        if (viec === "n") hx.bayChu(o[i], "Quan non!", "mat");
        else if (viec === "r") { cam--; xem.pits[i]++; hx.tieng("soi"); }
        else { xem.pits[i] = 0; const q = QUAN.indexOf(i); if (q >= 0) xem.quan[q] = 0; score[p] += n; hx.bayChu(o[i], "+" + n, "duoc"); hx.tieng(n >= 10 ? "win" : "capture"); diem(score); }
        ve(i, xem);
        o[i].animate?.([{ scale: 1.06 }, { scale: 1 }], 160);
      }
      tay.replaceChildren(dong(cam));
      tay.dataset.n = cam || "";
      tay.hidden = !cam;
      await ngu(ms(viec) * (viec === "b" ? 0.7 : 0.45));
    }
    if (luot !== lanVe) return;
    tay.remove();
    for (let i = 0; i < 12; i++) ve(i, s);
    diem(s.score);
  })();
  return s.buoc.reduce((t, [c]) => t + ms(c), 60);
}
