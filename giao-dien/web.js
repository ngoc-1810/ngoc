// Phần chạy của web. Muốn đổi nội dung thì sửa trong thư mục du-lieu, không sửa file này.
const $ = id => document.getElementById(id);
const el = (tag, props, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

const cacMuc = [];
// Các file trong du-lieu gọi hai hàm này. kieu: "danh-sach", "video", "meo", không ghi thì là thẻ ảnh.
function themMuc(muc, danhSach) {
  cacMuc.push({ kieu: "the", ...muc, danhSach });
}
function themGioiThieu(gioiThieu) {
  cacMuc.push({ ten: "Giới thiệu", danhSach: [], gioiThieu });
}

// Nạp lần lượt để biết chính xác file nào bị lỗi.
async function napDuLieu() {
  for (const file of WEB.muc) {
    const truoc = cacMuc.length;
    await new Promise(xong => {
      const script = el("script", { src: `du-lieu/${file}.js` });
      script.onload = script.onerror = xong;
      document.head.append(script);
    });
    if (cacMuc.length === truoc) cacMuc.push({ ten: file, danhSach: [], loi: true });
    const muc = cacMuc.at(-1);
    muc.id = file;
    if (muc.gioiThieu) muc.gioiThieu.anh = muc.gioiThieu.anh ? `anh/${file}/${muc.gioiThieu.anh}` : "anh/logo/logo.svg";
    for (const item of muc.danhSach) {
      item.id = `${file}/${item.ten}`;
      item.kieu = muc.kieu;
      const youtube = String(item.link).match(/(?:youtu\.be\/|[?&]v=|shorts\/)([\w-]{11})/);
      if (item.anh) item.anh = `anh/${file}/${item.anh}`;
      else if (youtube) item.anh = `https://i.ytimg.com/vi/${youtube[1]}/hqdefault.jpg`;
      item.anhThem = item.anhThem?.map(anh => `anh/${file}/${anh}`);
    }
  }
}

function anhBia(item) {
  const chu = el("div", { className: "letter", ariaHidden: "true" }, [...item.ten][0]);
  const khung = el("div", { className: "cover" }, chu);
  if (item.anh) {
    const img = el("img", { alt: "", src: item.anh });
    img.onerror = () => img.replaceWith(chu);
    chu.replaceWith(img);
  }
  khung.dataset.id = item.id;
  return khung;
}

function bieuTuong(d) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("d", d);
  svg.append(path);
  return svg;
}

const diaChi = item => `#${encodeURIComponent(item.id)}`;
const chuNho = chu => chu ? [el("p", { className: "sub" }, chu)] : [];
const nutLink = (chu, link, phu) =>
  el("a", { className: phu ? "button light" : "button", href: link, target: "_blank", rel: "noopener" }, chu);

// link là chuỗi, hoặc ghi theo máy: { "iPhone": "...", "Android": "..." }.
const cacMay = item => typeof item.link === "object" ? Object.keys(item.link) : [];
const chuTrenNut = { "Trình duyệt": "Chơi ngay", "Máy tính": "Tải cho máy tính" };
const cacNut = item => cacMay(item).length
  ? Object.entries(item.link).map(([may, link], i) => nutLink(chuTrenNut[may] || `Tải cho ${may}`, link, i))
  : item.link ? [nutLink("Mở link", item.link)] : [];
const nhanNho = ds => ds.length ? [el("ul", { className: "may" }, ...ds.map(chu => el("li", {}, chu)))] : [];
const nhanMay = item => nhanNho(cacMay(item));
const cacBuoc = item => el("ol", {}, ...item.cachLam.map((buoc, i) => {
  const li = el("li", {}, buoc);
  const src = item.anhBuoc?.[i];
  if (src) li.append(el("img", {
    src, className: "anh-buoc", loading: "lazy", alt: `Minh họa bước ${i + 1} – ${item.ten}`,
  }));
  return li;
}));

function the(item) {
  const bia = anhBia(item);
  const card = el("a", { className: "card", href: diaChi(item) }, bia, el("h3", {}, item.ten), ...chuNho(item.nhan), ...nhanMay(item));
  if (item.kieu === "video" && item.link) {
    Object.assign(card, { href: item.link, target: "_blank", rel: "noopener" });
    bia.append(el("span", { className: "play" }, bieuTuong("M8 5v14l11-7z")));
  }
  return card;
}

const hang = item => el("a", { className: "row", href: diaChi(item) }, anhBia(item),
  el("div", {}, el("h3", {}, item.ten), ...chuNho(item.nhan), ...nhanMay(item)), bieuTuong("M9 5l7 7-7 7"));

const meo = item => el("details", {},
  el("summary", {}, item.ten, bieuTuong("M9 5l7 7-7 7")),
  el("div", { className: "trong" }, ...chuNho(item.moTa),
    ...(item.trangHuongDan ? [nutLink("Mở trang AdGuard DNS", item.trangHuongDan, 0)] : []),
    ...(item.cachLam ? [cacBuoc(item)] : []), el("div", { className: "actions" }, ...cacNut(item))));

function hienGioiThieu() {
  const gt = cacMuc.find(muc => muc.gioiThieu)?.gioiThieu;
  if (!gt) return;
  const lienKet = [...(WEB.lienHe ? [{ ten: "Nhắn Zalo", link: WEB.lienHe }] : []), ...(gt.lienKet || [])];
  const chu = (gt.cauNoi || "").split(" ");
  const cau = el("p", { className: "cau-noi" }, ...chu.flatMap((tu, i) => {
    const span = el("span", {}, tu);
    span.style.setProperty("--i", i / chu.length);
    return [span, " "];
  }));
  $("day").append(el("section", { id: "gioi-thieu", className: "wrap" }, cau,
    el("div", { className: "toi" },
      el("img", { src: gt.anh, alt: "", width: 112, height: 112 }),
      el("h2", {}, gt.ten), el("p", {}, gt.vaiTro || ""),
      el("div", { className: "actions" }, ...lienKet.map((nut, i) => nutLink(nut.ten, nut.link, i)))),
    el("div", { className: "mang" }, el("h3", {}, gt.tieuDeMang || ""),
      el("dl", {}, ...(gt.mang || []).map(m => el("div", {}, el("dt", {}, m.ten), el("dd", {}, m.moTa, ...nhanNho(m.congCu || []))))))));
}

function noiDungMuc(muc, danhSach) {
  if (muc.loi) return el("p", { className: "notice" }, `Không đọc được du-lieu/${muc.id}.js. Kiểm tra lại dấu phẩy, ngoặc kép và ngoặc nhọn ở chỗ vừa sửa.`);
  if (!danhSach.length) return el("p", { className: "notice" }, "Chưa có gì ở mục này.");
  if (muc.kieu === "danh-sach") return el("div", { className: "rows" }, ...danhSach.map(hang));
  if (muc.kieu === "meo") return el("div", { className: "rows" }, ...danhSach.map(meo));
  return el("div", { className: "grid" }, ...danhSach.map(the));
}

// Hình nhỏ cạnh tên mục, theo tên file trong du-lieu. Mục không có ở đây thì chỉ hiện chữ.
const HINH_MUC = {
  "game": "M7 8h10a5 5 0 0 1 4.8 6.4l-.6 2.1a2.3 2.3 0 0 1-3.9.9L15.5 15h-7l-1.8 2.4a2.3 2.3 0 0 1-3.9-.9l-.6-2.1A5 5 0 0 1 7 8ZM8 10v3M6.500 11.500h3M16 11.500h.01",
  "mod": "M12 3l8 4.500v9L12 21l-8-4.500v-9ZM4 7.500l8 4.500 8-4.500M12 12v9",
  "app": "M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  "video": "M4 5h16v14H4ZM10 9v6l5-3Z",
  "shadowrocket": "M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6ZM9 12l2 2 4-4",
  "meo-vat": "M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.5.500-.5 1.500-.5 3H9c0-1.500 0-2.500-.5-3Z",
};

// "Cờ vua" và "co vua" phải tìm ra như nhau.
const boDau = chu => chu.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

let mayDangLoc = "";
function hienBoLoc() {
  const tatCa = cacMuc.flatMap(muc => muc.danhSach);
  const may = [...new Set(tatCa.flatMap(cacMay))].map(ten => [ten, tatCa.filter(item => cacMay(item).includes(ten))]);
  $("loc").append(...[["Tất cả", tatCa], ...may].map(([ten, ds]) => {
    const may = ten === "Tất cả" ? "" : ten;
    const nut = el("button", { type: "button", ariaPressed: String(!may) }, `${ten} `, el("span", {}, String(ds.length)));
    nut.onclick = () => {
      mayDangLoc = may;
      for (const n of $("loc").children) n.ariaPressed = String(n === nut);
      document.startViewTransition ? document.startViewTransition(hienThi) : hienThi();
    };
    return nut;
  }));
}

// Menu tô đậm mục đang xem.
const theoDoiMuc = new IntersectionObserver(ds => {
  for (const { isIntersecting, target } of ds)
    document.querySelector(`#menu a[href="#${target.id}"]`)?.setAttribute("aria-current", isIntersecting);
}, { rootMargin: "-25% 0px -70%" });

function hienThi() {
  const tu = boDau($("tim").value.trim());
  const khop = (item, muc) => (tu || mayDangLoc)
    ? boDau(`${item.ten} ${item.nhan || ""} ${muc.ten}`).includes(tu) && (!mayDangLoc || cacMay(item).includes(mayDangLoc))
    : true;
  const khoi = [];
  for (const muc of cacMuc) {
    const danhSach = muc.danhSach.filter(item => khop(item, muc));
    if (muc.gioiThieu || (!danhSach.length && (tu || mayDangLoc || muc.danhSach.length))) continue;
    khoi.push(el("section", { id: muc.id, className: muc.kieu || "" },
      el("div", { className: "dau-muc" }, ...(HINH_MUC[muc.id] ? [bieuTuong(HINH_MUC[muc.id])] : []), el("h2", {}, muc.ten), ...chuNho(muc.moTa)), noiDungMuc(muc, danhSach)));
  }
  if (!khoi.length) khoi.push(el("p", { className: "notice" }, "Không tìm thấy. Thử từ ngắn hơn, hoặc chọn lại Tất cả."));
  $("noi-dung").replaceChildren(...khoi);
  theoDoiMuc.disconnect();
  document.querySelectorAll("section").forEach(muc => theoDoiMuc.observe(muc));
}

const itemDangXem = () => {
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch {}
  return cacMuc.flatMap(muc => muc.danhSach).find(item => item.id === id);
};

function nutGui(item) {
  const nut = el("button", { className: "button light", type: "button" }, "Gửi bạn bè");
  nut.onclick = async () => {
    if (navigator.share) return navigator.share({ title: item.ten, url: location.href }).catch(() => {});
    await navigator.clipboard.writeText(location.href);
    nut.textContent = "Đã chép link";
  };
  return nut;
}

// Ảnh ngoài trang và ảnh trong khung mang cùng tên "anh" thì trình duyệt tự nối hai ảnh thành một chuyển động.
async function chuyenCanh(id, doi) {
  if (!document.startViewTransition) return doi();
  // Máy tắt hiệu ứng chuyển động: chỉ mờ dần, không phóng ảnh.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return document.startViewTransition(doi);
  const ngoaiTrang = ten => {
    const anh = document.querySelector(`body > div [data-id="${CSS.escape(id)}"]`);
    if (anh) anh.style.viewTransitionName = ten;
  };
  if (!$("chi-tiet").open) ngoaiTrang("anh");
  const canh = document.startViewTransition(() => {
    doi();
    ngoaiTrang($("chi-tiet").open ? "" : "anh");
  });
  await canh.finished;
  ngoaiTrang("");
}

// Mỗi mục có địa chỉ riêng (#game/co-chien) để gửi thẳng cho bạn bè và để nút Quay lại đóng khung.
let dangMo;
function moChiTiet() {
  const item = itemDangXem();
  if (!item) return dongChiTiet();
  const chu = el("div", { className: "detail" }, el("h2", { id: "chi-tiet-ten" }, item.ten), ...chuNho(item.nhan));
  const nut = el("div", { className: "actions" });
  nut.append(...cacNut(item), nutGui(item));
  chu.append(nut);
  if (item.moTa) chu.append(el("p", {}, item.moTa));
  if (item.anhThem) chu.append(el("div", { className: "shots", tabIndex: 0, role: "group", ariaLabel: "Ảnh chụp màn hình" },
    ...item.anhThem.map((src, i) => el("img", { src, alt: `Ảnh chụp ${item.ten} ${i + 1}` }))));
  if (item.cachLam) chu.append(el("h3", {}, "Cách làm"), cacBuoc(item));
  dangMo = item.id;
  chuyenCanh(item.id, () => {
    $("chi-tiet-noi-dung").className = item.kieu;
    $("chi-tiet-noi-dung").replaceChildren(anhBia(item), chu);
    $("chi-tiet").scrollTop = 0;
    if (!$("chi-tiet").open) $("chi-tiet").showModal();
  });
}

function dongChiTiet() {
  if (!$("chi-tiet").open) return;
  if (itemDangXem()) history.replaceState(null, "", location.pathname + location.search);
  chuyenCanh(dangMo, () => $("chi-tiet").close());
}

$("dong").onclick = dongChiTiet;
$("chi-tiet").addEventListener("cancel", event => { event.preventDefault(); dongChiTiet(); });
$("chi-tiet").addEventListener("click", event => { if (event.target === $("chi-tiet")) dongChiTiet(); });

// Rê chuột: ghi vị trí con trỏ vào thẻ để CSS làm nổi, nghiêng và rọi sáng đúng chỗ đó.
function theoChuot() {
  addEventListener("pointermove", ({ target, clientX, clientY }) => {
    const khung = target.closest?.(".card, .row, summary");
    if (khung) {
      const o = khung.getBoundingClientRect();
      khung.style.setProperty("--x", (clientX - o.x) / o.width);
      khung.style.setProperty("--y", (clientY - o.y) / o.height);
    } else if (target.closest?.("#day")) {
      $("day").style.setProperty("--mx", `${clientX}px`);
      $("day").style.setProperty("--my", `${clientY}px`);
    }
  }, { passive: true });
}

// Cuộn tới đâu nội dung hiện lên tới đó, mỗi phần một lần.
function hienDan() {
  const quanSat = new IntersectionObserver(ds => {
    for (const { isIntersecting, target } of ds) if (isIntersecting) {
      target.classList.replace("cho", "hien");
      quanSat.unobserve(target);
    }
  }, { rootMargin: "0px 0px -6%" });
  for (const node of document.querySelectorAll(".dau-muc, .card, .row, details, .toi, .mang > h3, .mang dl > div")) {
    node.style.setProperty("--i", [...node.parentNode.children].indexOf(node) % 4);
    node.classList.add("cho");
    quanSat.observe(node);
  }
}

function hienThongBao() {
  // Safari chặn bộ nhớ trang thì vẫn hiện thông báo, chỉ là không nhớ lần bấm X.
  const nho = (...a) => { try { return a.length ? localStorage.setItem("da-an", a[0]) : localStorage.getItem("da-an"); } catch {} };
  const khung = $("thong-bao");
  if (!WEB.thongBao || nho() === WEB.thongBao) return;
  khung.querySelector("p").textContent = WEB.thongBao;
  khung.querySelector("button").onclick = () => { khung.hidden = true; nho(WEB.thongBao); };
  khung.hidden = false;
}

if (typeof WEB === "undefined") {
  $("noi-dung").append(el("p", { className: "notice" }, "Không đọc được du-lieu/cau-hinh.js. Kiểm tra lại dấu phẩy và ngoặc kép ở chỗ vừa sửa."));
} else {
  document.title = $("ten").textContent = WEB.ten;
  $("cau-gioi-thieu").textContent = WEB.gioiThieu;
  hienThongBao();
  if (WEB.lienHe) Object.assign($("lien-he"), { href: WEB.lienHe, hidden: false });
  napDuLieu().then(() => {
    $("menu").append(...cacMuc.map(muc => el("a", { href: `#${muc.id}` }, muc.ten)));
    hienBoLoc();
    hienGioiThieu();
    hienThi();
    if (matchMedia("(hover: hover)").matches) theoChuot();
    hienDan();
    $("tim").addEventListener("input", hienThi);
    $("tim").addEventListener("input", () => $("trang").scrollIntoView(), { once: true });
    addEventListener("hashchange", moChiTiet);
    moChiTiet();
  });
}
