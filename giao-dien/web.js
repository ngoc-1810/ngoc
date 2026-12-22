// Phần chạy của web. Muốn đổi nội dung thì sửa trong thư mục du-lieu, không sửa file này.
const $ = id => document.getElementById(id);
const el = (tag, props, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

const cacMuc = [];
const traMuc = new Map();
const boDau = chu => chu.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();
const NHOM_GAME = [["", "Tất cả"], ["dua-xe", "Đua xe"], ["chien-thuat", "Chiến thuật"], ["ban", "Cờ & bài"], ["phan-xa", "Phản xạ"]];
const tenNhomGame = new Map(NHOM_GAME);
// Các file trong du-lieu gọi hai hàm này. kieu: "danh-sach", "meo", không ghi thì là thẻ ảnh.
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
      item.tim = boDau(`${item.ten} ${item.nhan || ""} ${muc.ten} ${tenNhomGame.get(item.nhomGame)||""} ${item.moTa||""}`);
      traMuc.set(item.id, {item,muc});
      if (item.anh) item.anh = `anh/${file}/${item.anh}`;
      item.anhThem = item.anhThem?.map(anh => `anh/${file}/${anh}`);
    }
  }
}

// Nhãn MỚI hiện trong 21 ngày kể từ ngày ghi ở "moi" (ngày không hiện ra ngoài).
const laMoi = item => item.moi && Date.now() - Date.parse(item.moi) < 21 * 864e5;
function anhBia(item) {
  const chu = el("div", { className: "letter", ariaHidden: "true" }, [...item.ten][0]);
  const khung = el("div", { className: "cover" }, chu);
  if (item.anh) {
    const img = el("img", { alt: "", src: item.anh, loading: "lazy", decoding: "async" });
    img.onerror = () => img.replaceWith(chu);
    chu.replaceWith(img);
  }
  khung.dataset.id = item.id;
  if (laMoi(item)) khung.append(el("span", { className: "nhan-moi" }, "MỚI"));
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
// Nút tải file đính kèm (chứng chỉ): ép tải về thay vì mở trong trình duyệt.
const nutTep = (tep, i) => el("a", { className: i ? "button light" : "button", href: tep.file, download: "" }, "Tải " + tep.ten);

// link là chuỗi, hoặc ghi theo máy: { "iPhone": "...", "Android": "..." }.
const cacMay = item => typeof item.link === "object" ? Object.keys(item.link) : [];
const chuTrenNut = { "Trình duyệt": "Chơi ngay", "Máy tính": "Tải cho máy tính" };
const cacNut = item => cacMay(item).length
  ? Object.entries(item.link).map(([may, link], i) => nutLink(chuTrenNut[may] || `Tải cho ${may}`, link, i))
  : item.link ? [nutLink("Mở link", item.link)] : [];
const nhanNho = ds => ds.length ? [el("ul", { className: "may" }, ...ds.map(chu => el("li", {}, chu)))] : [];
const nhanMay = item => nhanNho(cacMay(item));
const cacBuoc = item => el("ol", { className: "cac-buoc" }, ...item.cachLam.map((buoc, i) => {
  const li = el("li", {}, el("p", {}, buoc));
  const src = item.anhBuoc?.[i];
  if (src) {
    const khung = el("div", { className: "khung-anh-buoc" },
      el("img", {
        src, className: "anh-buoc", loading: "lazy", alt: `Minh họa bước ${i + 1} – ${item.ten}`,
      }));
    const vong = item.khoanhBuoc?.[i] || [];
    for (const { x, y, w, h } of vong) {
      const o = el("span", { className: "vong-khoanh", ariaHidden: "true" });
      o.style.left = `${x}%`;
      o.style.top = `${y}%`;
      o.style.width = `${w}%`;
      o.style.height = `${h}%`;
      khung.append(o);
    }
    li.append(khung);
  }
  return li;
}));

let nhomGame = "";
const idGanDay = "webshare.game.ganday.v1";
let gameGanDay = [];
try { const a = JSON.parse(localStorage.getItem(idGanDay) || "[]"); if (Array.isArray(a)) gameGanDay = a.filter(k => typeof k === "string").slice(0, 3); } catch {}
const linkChoi = (item, chu="Chơi ngay") => {
  const a = el("a", { className:"button vao-game", href:item.link["Trình duyệt"], ariaLabel:chu+" "+item.ten }, chu);
  a.addEventListener("click", () => {
    gameGanDay = [item.id, ...gameGanDay.filter(id => id !== item.id)].slice(0,3);
    try { localStorage.setItem(idGanDay, JSON.stringify(gameGanDay)); } catch {}
  });
  return a;
};
function the(item) {
  const bia = anhBia(item);
  if(!item.nhomGame || !item.link?.["Trình duyệt"]) {
    return el("a", { className:"card", href:diaChi(item) }, bia, el("h3", {},item.ten), ...chuNho(item.nhan), ...nhanMay(item));
  }
  return el("article",{className:"card the-game"},
    el("a",{className:"game-xem",href:diaChi(item)},bia,el("h3",{},item.ten),...chuNho(item.nhan)),
    el("div",{className:"game-nut"},linkChoi(item)));
}
function thanhGame(muc,so){
  const f = el("div",{className:"game-loc",role:"group",ariaLabel:"Lọc thể loại game"});
  for(const [k,ten] of NHOM_GAME){
    const a=el("button",{type:"button",ariaPressed:String(k===nhomGame)},ten);
    a.onclick=()=>{if(nhomGame===k)return;nhomGame=k;hienThi();$("game")?.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});};
    f.append(a);
  }
  const kq=el("p",{className:"game-dem sub",role:"status"},so+" game");
  const ds=gameGanDay.map(id=>muc.danhSach.find(item=>item.id===id)).filter(item=>item?.link?.["Trình duyệt"]);
  return el("div",{className:"game-cong-cu"},f,kq,...(!nhomGame&&!mayDangLoc&&!$("tim").value.trim()&&ds.length?[el("div",{className:"game-gan"},el("b",{},"Đã mở gần đây"),...ds.map(item=>linkChoi(item,item.ten)))]:[]));
}

const hang = item => el("a", { className: "row", href: diaChi(item) }, anhBia(item),
  el("div", {}, el("h3", {}, item.ten), ...chuNho(item.nhan), ...nhanMay(item)), bieuTuong("M9 5l7 7-7 7"));

const hangTai = item => el("a", { className: "row row-tai", href: diaChi(item) }, anhBia(item),
  el("div", {}, el("h3", {}, item.ten), ...chuNho(item.nhan)),
  el("span", { className: "button nut-tai" }, "TẢI VỀ"));

const meo = item => el("a", { className: "row", href: diaChi(item) },
  el("div", {}, el("h3", {}, item.ten), ...chuNho(item.moTa)),
  bieuTuong("M9 5l7 7-7 7"));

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
  if (muc.kieu === "tai") return el("div", { className: "rows" }, ...danhSach.map(hangTai));
  return el("div", { className: "grid" }, ...danhSach.map(the));
}

// Hình nhỏ cạnh tên mục, theo tên file trong du-lieu. Mục không có ở đây thì chỉ hiện chữ.
const HINH_MUC = {
  "game": "M7 8h10a5 5 0 0 1 4.8 6.4l-.6 2.1a2.3 2.3 0 0 1-3.9.9L15.5 15h-7l-1.8 2.4a2.3 2.3 0 0 1-3.9-.9l-.6-2.1A5 5 0 0 1 7 8ZM8 10v3M6.500 11.500h3M16 11.500h.01",
  "mod": "M12 3l8 4.500v9L12 21l-8-4.500v-9ZM4 7.500l8 4.500 8-4.500M12 12v9",
  "app": "M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  "shadowrocket": "M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6ZM9 12l2 2 4-4",
  "meo-vat": "M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.5.500-.5 1.500-.5 3H9c0-1.500 0-2.500-.5-3Z",
  "certificate": "M6 3h9l3 3v6H6ZM9 7h6M9 10h6M12 12v6l-2.500-1.500L7 18v-6",
};

let mayDangLoc = "";
// Đầu trang: số liệu từng mục và chồng ảnh game (máy tính mới hiện chồng ảnh).
function hienDauTrang() {
  $("so-lieu").replaceChildren(...cacMuc.filter(muc => muc.danhSach.length).map(muc =>
    el("span", {}, el("b", {}, String(muc.danhSach.length)), " " + muc.ten.toLowerCase())));
  const anh = cacMuc.find(muc => muc.id === "game")?.danhSach.filter(item => item.anh).slice(0, 4) || [];
  $("trung-bay").replaceChildren(...anh.map(item => el("img", { src: item.anh, alt: "", decoding: "async" })));
}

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
  const tu = boDau($("tim").value.trim()).split(/\s+/).filter(Boolean);
  const khop = item => tu.every(v=>item.tim.includes(v)) && (!mayDangLoc || cacMay(item).includes(mayDangLoc));
  const khoi = [];
  for (const muc of cacMuc) {
    const quaTim = muc.danhSach.filter(khop);
    const game=muc.id==="game"&&!muc.loi;
    const danhSach=game&&nhomGame?quaTim.filter(item=>item.nhomGame===nhomGame):quaTim;
    if (muc.gioiThieu || (!danhSach.length && !(game&&quaTim.length) && (tu.length || mayDangLoc || muc.danhSach.length))) continue;
    khoi.push(el("section", { id: muc.id, className: muc.kieu || "" },
      el("div", { className: "dau-muc" }, ...(HINH_MUC[muc.id] ? [bieuTuong(HINH_MUC[muc.id])] : []), el("h2", {}, muc.ten), ...chuNho(muc.moTa)),
      ...(game?[thanhGame(muc,danhSach.length)]:[]),noiDungMuc(muc, danhSach)));
  }
  const moi = cacMuc.flatMap(muc => muc.danhSach).filter(laMoi).sort((a, b) => b.moi.localeCompare(a.moi));
  if (moi.length && !tu.length && !mayDangLoc)
    khoi.unshift(el("section", { id: "moi-cap-nhat", className: "moi-cap-nhat" },
      el("div", { className: "dau-muc" }, el("h2", {}, "Mới cập nhật")),
      el("div", { className: "moi-hang" }, ...moi.map(item => el("a", { href: diaChi(item) }, anhBia(item), el("b", {}, item.ten))))));
  if (!khoi.length) khoi.push(el("p", { className: "notice" }, "Không tìm thấy. Thử từ ngắn hơn, hoặc chọn lại Tất cả."));
  $("noi-dung").replaceChildren(...khoi);
  theoDoiMuc.disconnect();
  document.querySelectorAll("section").forEach(muc => theoDoiMuc.observe(muc));
}

const mucDangXem = () => {
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch {}
  return traMuc.get(id);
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

// Mỗi mục mở ra một trang riêng (#game/co-chien, #meo-vat/...) để dễ xem, dễ thao tác và gửi thẳng cho bạn bè.
let viTriCuon = 0;
function moChiTiet() {
  const trang = mucDangXem();
  if (!trang) return dongChiTiet();
  const {item,muc} = trang;
  const chu = el("div", { className: "detail" }, el("h2", { id: "chi-tiet-ten" }, item.ten), ...chuNho(item.nhan));
  const nut = el("div", { className: "actions" });
  if (item.trangHuongDan) nut.append(nutLink("Mở trang AdGuard DNS", item.trangHuongDan, 0));
  const nutChinh=item.nhomGame&&item.link?.["Trình duyệt"] ? [linkChoi(item),...cacNut(item).slice(1)] : cacNut(item);
  if (item.tep) nut.append(...item.tep.map(nutTep));
  nut.append(...nutChinh, ...(item.kieu === "tai" ? [] : [nutGui(item)]));
  chu.append(nut);
  if (item.matKhau) {
    const o = el("button", { className: "mat-khau", type: "button", title: "Bấm để chép mật khẩu" },
      el("span", { className: "sub" }, "Mật khẩu"), el("code", {}, item.matKhau));
    o.onclick = async () => { try { await navigator.clipboard.writeText(item.matKhau); o.classList.add("da-chep"); } catch {} };
    chu.append(o);
  }
  if (item.moTa) chu.append(el("p", { className: "mo-ta-chi-tiet" }, item.moTa));
  if (item.anhThem) chu.append(el("div", { className: "shots", tabIndex: 0, role: "group", ariaLabel: "Ảnh chụp màn hình" },
    ...item.anhThem.map((src, i) => el("img", { src, alt: `Ảnh chụp ${item.ten} ${i + 1}`, loading: "lazy", decoding: "async" }))));
  if (item.cachLam) chu.append(el("h3", {}, "Cách làm"), cacBuoc(item));
  // Xem thêm: món khác cùng mục, cùng thể loại game đứng trước.
  const khac = muc.danhSach.filter(x => x !== item).sort((a, b) => (b.nhomGame === item.nhomGame) - (a.nhomGame === item.nhomGame)).slice(0, 6);
  if (khac.length) chu.append(el("h3", {}, "Xem thêm"), khac.some(x => x.anh)
    ? el("div", { className: "moi-hang" }, ...khac.map(x => el("a", { href: diaChi(x) }, anhBia(x), el("b", {}, x.ten))))
    : el("div", { className: "rows" }, ...khac.map(meo)));

  const dau = item.kieu === "meo" || item.kieu === "tai" ? [] : [anhBia(item)];
  $("chi-tiet-muc").textContent = muc ? muc.ten : "";
  $("chi-tiet-noi-dung").className = `wrap chi-tiet-than ${item.kieu}`;
  $("chi-tiet-noi-dung").replaceChildren(...dau, chu);

  if ($("chi-tiet-trang").hidden) viTriCuon = scrollY;
  $("bia").hidden = true;
  $("trang").hidden = true;
  $("day").hidden = true;
  $("chi-tiet-trang").hidden = false;
  scrollTo({ top: 0, behavior: "instant" });
}

function dongChiTiet() {
  if ($("chi-tiet-trang").hidden) return;
  const trang=mucDangXem();
  if (trang) history.replaceState(null, "", location.pathname + location.search + "#" + trang.muc.id);
  $("chi-tiet-trang").hidden = true;
  $("bia").hidden = false;
  $("trang").hidden = false;
  $("day").hidden = false;
  scrollTo({ top: viTriCuon, behavior: "instant" });
}

$("dong").onclick = dongChiTiet;
addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("chi-tiet-trang").hidden) dongChiTiet();
});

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
    hienDauTrang();
    // Nút lên đầu trang: hiện khi đã cuộn qua phần đầu.
    new IntersectionObserver(([e]) => { $("len-dau").hidden = e.isIntersecting; }).observe($("bia"));
    $("len-dau").onclick = () => scrollTo({ top: 0 });
    hienGioiThieu();
    hienThi();
    if (matchMedia("(hover: hover)").matches) theoChuot();
    hienDan();
    $("tim").addEventListener("input", hienThi);
    // Phím "/" nhảy vào ô tìm (khi không gõ ở ô khác).
    addEventListener("keydown", e => {
      if (e.key !== "/" || e.target.closest("input, textarea") || !$("chi-tiet-trang").hidden) return;
      e.preventDefault();
      $("tim").focus();
    });
    $("tim").addEventListener("input", () => $("trang").scrollIntoView(), { once: true });
    addEventListener("hashchange", moChiTiet);
    moChiTiet();
  });
}
