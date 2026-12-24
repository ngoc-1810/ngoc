// Bảng cài đặt của bàn chơi: tiếng, nhạc, màu nền, màu bàn, kiểu quân, tốc độ hoạt cảnh. Nhớ trên máy, đổi là thấy ngay.
const KEY = "ban.cai-dat";
export const cd = { am: 80, nhac: 0, nen: "troi", ban: "go", chu: "han", lung: "do", ni: "xanh", nhip: "vua", hieuUng: true, rung: true, goi: true };
try {
  if (localStorage.getItem("ban.tat-tieng") === "1") cd.am = 0; // khoá cũ, trước khi có bảng cài đặt
  if (localStorage.getItem("ban.nhac") === "1") cd.nhac = 50;
  const cu = JSON.parse(localStorage.getItem(KEY)) || {};
  for (const k in cd) if (typeof cu[k] === typeof cd[k]) cd[k] = cu[k];
} catch { /* chế độ riêng tư hoặc dữ liệu hỏng: dùng mặc định */ }

const it = matchMedia("(prefers-reduced-motion: reduce)");
// Hệ số thời gian của hoạt cảnh; 0 là tắt hẳn.
export const nhip = () => (it.matches ? 0 : { cham: 1.5, vua: 1, nhanh: 0.55, tat: 0 }[cd.nhip] ?? 1);

const NHOM = [
  ["Âm thanh"],
  ["keo", "am", "Âm lượng"],
  ["keo", "nhac", "Nhạc nền", "Kéo về 0 là tắt"],
  ["Hình ảnh"],
  ["mau", "nen", "Màu nền", { troi: ["Trời xanh", "#a9daf5"], ngoc: ["Xanh ngọc", "#175247"], go: ["Mặt gỗ", "#5d3a20"], dem: ["Đêm", "#172033"] }],
  ["mau", "ban", "Màu bàn cờ", { go: ["Gỗ", "#c08a56"], la: ["Xanh lá", "#739552"], bien: ["Xanh biển", "#6f97b8"], da: ["Đá", "#9a9aa3"] }, ["vua", "tuong", "up", "caro"]],
  ["chon", "chu", "Chữ trên quân", { han: "Chữ Hán", viet: "Chữ Việt" }, ["tuong", "up"]],
  ["mau", "ni", "Màu mặt bàn", { xanh: ["Xanh lá", "#1d6b4c"], bien: ["Xanh biển", "#1c5486"], do: ["Đỏ", "#7f2430"], tim: ["Tím", "#4b3179"] }, ["bai", "sam", "phom"]],
  ["mau", "lung", "Lưng lá bài", { do: ["Đỏ", "#a3161d"], xanh: ["Xanh", "#1d4f9e"], den: ["Đen", "#23252c"], vang: ["Vàng", "#a8761a"] }, ["bai", "sam", "phom"]],
  ["chon", "nhip", "Tốc độ hoạt cảnh", { cham: "Chậm", vua: "Vừa", nhanh: "Nhanh", tat: "Tắt" }],
  ["bat", "hieuUng", "Pháo giấy, bàn rung"],
  ["bat", "goi", "Hiện ô đi được", null, ["vua", "tuong", "up", "thu"]],
];

KhoDo.giuCu(["nen", "ban", "ni", "lung"].map((k) => [k, cd[k]]));
for (const k of ["nen", "ban", "ni", "lung"]) if (!KhoDo.co(k, cd[k])) cd[k] = { nen: "troi", ban: "go", ni: "xanh", lung: "do" }[k];

function ap() {
  for (const k of ["nen", "ban", "lung", "ni"]) document.body.dataset[k] = cd[k];
}
ap();

const the = (ten, lop = "", chu) => { const e = document.createElement(ten); if (lop) e.className = lop; if (chu != null) e.textContent = chu; return e; };
// doi(khoá) gọi sau mỗi lần đổi để bàn vẽ lại.
export function dungCaiDat(hop, kind, doi) {
  const ds = [...NHOM];
  if (matchMedia("(pointer: coarse)").matches && navigator.vibrate) ds.push(["bat", "rung", "Rung máy khi ăn quân"]);
  const luu = (k, v) => { cd[k] = v; try { localStorage.setItem(KEY, JSON.stringify(cd)); } catch { /* không nhớ được thì thôi */ } ap(); doi(k); };
  for (const [loai, k, ten, them, chi] of ds) {
    if (!k) { const h = the("h3", "", loai); if (loai === "Hình ảnh") h.append(" · ", KhoDo.vi()); hop.append(h); continue; }
    if (chi && !chi.includes(kind)) continue;
    const l = the(loai === "mau" ? "div" : "label", "cd-hang"), chu = the("span", "", ten);
    l.append(chu);
    hop.append(l);
    if (loai === "keo") {
      const i = Object.assign(the("input"), { type: "range", min: 0, max: 100, step: 5, value: cd[k] }), o = the("output", "", cd[k] + "%");
      if (them) chu.append(the("small", "", them));
      i.oninput = () => { o.textContent = i.value + "%"; luu(k, Number(i.value)); };
      l.append(i, o);
    } else if (loai === "bat") {
      const i = Object.assign(the("input"), { type: "checkbox", checked: cd[k] });
      i.setAttribute("role", "switch");
      i.onchange = () => luu(k, i.checked);
      l.append(i);
    } else if (loai === "chon") {
      const c = the("select");
      for (const [v, t] of Object.entries(them)) c.add(new Option(t, v, false, cd[k] === v));
      c.onchange = () => luu(k, c.value);
      l.append(c);
    } else {
      const h = the("div", "cd-mau");
      for (const [v, [t, m]] of Object.entries(them)) {
        const b = Object.assign(the("button"), { type: "button", title: t });
        b.setAttribute("aria-label", ten + ": " + t);
        b.style.setProperty("--m", m);
        b.setAttribute("aria-pressed", String(cd[k] === v));
        b.onclick = () => { luu(k, v); for (const x of h.children) x.setAttribute("aria-pressed", String(x === b)); };
        h.append(KhoDo.gan(b, k, v, `${ten}: ${t}`));
      }
      l.append(h);
    }
  }
}
