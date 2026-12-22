// Hộp thoại tỉ phú: quản lý nhà đất (xây, bán, cầm, chuộc) và hỏi đổi đất. Mọi nút chỉ chọn một nước có sẵn trong moves(s).
import { SQUARES, nameOf, price, houseCost, tienCam, tienChuoc, rent, loiDoi } from "./ti-phu.mjs";

const el = (name, css, chu) => { const e = document.createElement(name); if (css) e.className = css; if (chu != null) e.textContent = chu; return e; };
const nut = (cha, chu, css, bam) => { const b = el("button", css, chu); b.type = "button"; if (bam) b.onclick = bam; else b.disabled = true; cha.append(b); return b; };
let hop = null, che = "", chon = { lay: -1, dua: -1, bu: 0 }, dangVe = null;

function dung() {
  hop = el("dialog");
  hop.id = "nha-dat";
  hop.setAttribute("aria-labelledby", "nd-ten");
  const dau = el("div", "nd-dau"), than = el("div", "nd-than"), ten = el("b");
  ten.id = "nd-ten";
  dau.append(ten);
  nut(dau, "✕", "nd-dong", () => hop.close()).setAttribute("aria-label", "Đóng");
  hop.append(dau, than);
  hop.onclick = (e) => { if (e.target === hop) hop.close(); };
  document.body.append(hop);
}
export function moNhaDat(kieu, ve) {
  if (!hop) dung();
  che = kieu;
  chon = { lay: -1, dua: -1, bu: 0 };
  dangVe = ve;
  capNhat(ve);
  hop.showModal();
}
// Gọi sau mỗi lần vẽ bàn: còn lượt mình thì làm mới số liệu, hết lượt thì đóng.
export function capNhat(ve) {
  if (!hop || (!hop.open && ve !== dangVe)) return;
  dangVe = ve;
  if (!ve.canPlay || ve.s.buy || ve.s.hoi || ve.s.gia || (ve.s.ket && che === "doi") || ve.s.win !== null) return hop.open && hop.close();
  hop.className = "map-" + ve.s.map;
  const cuon = hop.lastElementChild.scrollTop;
  hop.lastElementChild.replaceChildren();
  hop.querySelector("#nd-ten").textContent = che === "doi" ? "Đổi đất" : (ve.s.ket ? "Còn thiếu $" + -ve.s.money[ve.me] : "Nhà đất của bạn · $" + ve.s.money[ve.me]);
  (che === "doi" ? veDoi : veDat)(hop.lastElementChild, ve);
  hop.lastElementChild.scrollTop = cuon;
}
const mau = (i) => (SQUARES[i].t === "land" ? `var(--g${SQUARES[i].g})` : "#5b6770");
const cua = (s, p) => SQUARES.flatMap((_, i) => (s.owner[i] === p ? [i] : []));

function veDat(than, { s, me, list, send }) {
  const ds = cua(s, me);
  if (!ds.length) return than.append(el("p", "", "Bạn chưa có đất. Dừng ở ô chưa có chủ để mua."));
  than.append(el("p", "", s.ket ? "Bán nhà hoặc cầm đất tới khi hết thiếu. Đất cầm không thu tiền, chuộc lại thêm 10%." : "Đủ nhóm cùng màu thì xây nhà. Cầm đất lấy nửa giá, đất cầm không thu tiền, chuộc lại thêm 10%."));
  const di = (a, i) => { const k = list.findIndex((m) => m[0] === a && m[1] === i); return k < 0 ? null : () => send(k); };
  for (const i of ds) {
    const h = el("div", "nd-dong-dat" + (s.cam?.[i] ? " cam" : "")), chu = el("div", "nd-chu"), n = s.houses[i];
    h.style.setProperty("--band", mau(i));
    chu.append(el("b", "", nameOf(s, i)), el("small", "", s.cam?.[i] ? "Đang cầm" : SQUARES[i].t === "util" ? "Công ty" : (n === 5 ? "Khách sạn · " : n ? n + " nhà · " : "") + "thu $" + rent(s, i, 7)));
    const cot = el("div", "nd-nut");
    if (di("build", i)) nut(cot, (n === 4 ? "🏨 " : "🏠 ") + "Xây −$" + houseCost(i), "chinh", di("build", i));
    if (di("ban", i)) nut(cot, "Bán nhà +$" + houseCost(i) / 2, "", di("ban", i));
    if (di("cam", i)) nut(cot, "Cầm +$" + tienCam(i, s), "", di("cam", i));
    if (s.cam?.[i]) nut(cot, "Chuộc −$" + tienChuoc(i, s), "chinh", di("chuoc", i));
    h.append(chu, cot);
    than.append(h);
  }
}

function veDoi(than, ve) {
  const { s, me, list, send, ten, may } = ve, lai = () => capNhat(ve);
  const co = list.filter((m) => m[0] === "doi");
  if (!co.length) return than.append(el("p", "", s.daHoi ? "Mỗi lượt chỉ hỏi đổi một lần." : "Chưa có đất nào đổi được. Đất trong nhóm đã xây nhà thì không đổi."));
  const the = (cha, i, dang, bam) => {
    const b = nut(cha, "", "nd-the" + (dang ? " chon" : ""), bam);
    b.style.setProperty("--band", i < 0 ? "transparent" : mau(i));
    b.setAttribute("aria-pressed", dang);
    b.append(el("b", "", i < 0 ? "Chỉ trả tiền" : nameOf(s, i)), el("small", "", i < 0 ? "không đưa đất" : "$" + price(i, s) + (s.cam?.[i] ? " · đang cầm" : "")));
  };
  const layDuoc = new Set(co.map((m) => m[1]));
  than.append(el("h4", "", "1. Bạn muốn lấy"));
  s.owner.length && [...s.money.keys()].filter((p) => p !== me && !s.out[p]).forEach((p) => {
    const ds = cua(s, p).filter((i) => layDuoc.has(i));
    if (!ds.length) return;
    than.append(el("small", "nd-chu-dat", "Của " + ten(p)));
    const o = el("div", "nd-luoi");
    ds.forEach((i) => the(o, i, chon.lay === i, () => { chon = { lay: i, dua: -1, bu: NaN }; lai(); }));
    than.append(o);
  });
  if (!layDuoc.has(chon.lay)) return;
  const nay = co.filter((m) => m[1] === chon.lay), duaDuoc = new Set(nay.map((m) => m[3]));
  than.append(el("h4", "", "2. Bạn đưa"));
  const o = el("div", "nd-luoi");
  for (const j of duaDuoc) the(o, j, chon.dua === j, () => { chon.dua = j; chon.bu = NaN; lai(); });
  than.append(o);
  const muc = nay.filter((m) => m[3] === chon.dua).map((m) => m[4]).sort((a, b) => a - b);
  if (!muc.length) { chon.dua = nay[0][3]; return lai(); }
  // đặt sẵn mức rẻ nhất mà máy chịu; đấu với người thì theo giá đất
  if (!muc.includes(chon.bu)) chon.bu = (may && muc.find((t) => loiDoi(s, me, chon.lay, chon.dua, t, s.owner[chon.lay]) > 0)) || muc.find((t) => t >= price(chon.lay, s) - (chon.dua < 0 ? 0 : price(chon.dua, s))) || muc.at(-1);
  const k = muc.indexOf(chon.bu), hang = el("div", "nd-bu"), day = el("div", "nd-day");
  than.append(day);
  const doi = (d) => (muc[k + d] == null ? null : () => { chon.bu = muc[k + d]; lai(); });
  nut(hang, "−", "", doi(-1)).setAttribute("aria-label", "Bớt tiền");
  hang.append(el("b", "", chon.bu > 0 ? "Bạn trả thêm $" + chon.bu : chon.bu < 0 ? "Bạn nhận thêm $" + -chon.bu : "Không bù tiền"));
  nut(hang, "+", "", doi(1)).setAttribute("aria-label", "Thêm tiền");
  day.append(hang);
  const chu = s.owner[chon.lay], chiu = may && loiDoi(s, me, chon.lay, chon.dua, chon.bu, chu) > 0;
  if (may) day.append(el("p", "nd-y " + (chiu ? "chiu" : "che"), chiu ? "🙂 " + ten(chu) + " thấy được, sẽ đồng ý." : "🙁 " + ten(chu) + " thấy thiệt, sẽ từ chối. Thử trả thêm."));
  nut(day, "Hỏi " + ten(chu), "chinh nd-hoi", () => { const n = list.findIndex((m) => m[0] === "doi" && m[1] === chon.lay && m[3] === chon.dua && m[4] === chon.bu); hop.close(); send(n); });
}
