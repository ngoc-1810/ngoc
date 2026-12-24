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
const NHOM_GAME = [["", "Tất cả"], ["dua-xe", "Đua xe"], ["chien-thuat", "Chiến thuật"], ["nhap-vai", "Nhập vai"], ["ban", "Cờ & bài"], ["phan-xa", "Phản xạ"]];
const tenNhomGame = new Map(NHOM_GAME);
// Các file trong du-lieu gọi hai hàm này. kieu: "danh-sach", "meo", không ghi thì là thẻ ảnh.
function themMuc(muc, danhSach) {
  cacMuc.push({ kieu: "the", ...muc, danhSach });
}
function themGioiThieu(gioiThieu) {
  cacMuc.push({ ten: "Giới thiệu", danhSach: [], gioiThieu });
}

// Thẻ của từng trò nằm trong thư mục của trò đó: tro-choi/<tên>/gioi-thieu.js gọi themGame({...}, ...).
let theGame = [];
const themGame = (...the) => theGame.push(...the);
const napTep = (src, async = true) => new Promise(xong => {
  const script = el("script", { src, async });
  script.onload = script.onerror = xong;
  document.head.append(script);
});
async function napGame(ds) {
  await Promise.all(ds.map(ten => napTep(`tro-choi/${ten}/gioi-thieu.js`)));
  const goc = new Map(ds.map(ten => [ten, []]));
  for (const item of theGame) goc.get(ds.find(ten => item.link?.["Trình duyệt"]?.startsWith(`tro-choi/${ten}/`)))?.push(item);
  return [...goc].flatMap(([ten, cac]) => cac.map(item => ({ ...item, noiAnh: `tro-choi/${ten}/bia` })));
}

// Tải mọi file cùng lúc nhưng chạy đúng thứ tự (async: false), nên vẫn biết chính xác file nào bị lỗi.
async function napDuLieu() {
  cacMuc.push(...await Promise.all(WEB.muc.map(async file => {
    await napTep(`du-lieu/${file}.js`, false);
    const muc = cacMuc.splice(0).at(-1) || { ten: file, danhSach: [], loi: true };
    muc.id = file;
    if (muc.gioiThieu) muc.gioiThieu.anh = muc.gioiThieu.anh ? `anh/${file}/${muc.gioiThieu.anh}` : "anh/logo/logo.svg";
    if (file === "game") muc.danhSach = await napGame(muc.danhSach);
    for (const item of muc.danhSach) {
      const noiAnh = item.noiAnh || `anh/${file}`;
      item.id = `${file}/${item.ten}`;
      item.kieu = muc.kieu;
      item.tim = boDau(`${item.ten} ${item.nhan || ""} ${muc.ten} ${tenNhomGame.get(item.nhomGame)||""} ${item.moTa||""}`);
      traMuc.set(item.id, {item,muc});
      if (item.anh) item.anh = `${noiAnh}/${item.anh}`;
      // Ảnh thu nhỏ do giao-dien/anh-nho.py làm ra; chưa có thì anhBia tự lấy ảnh gốc.
      if (item.noiAnh) item.anhNho = item.anh?.replace(/([^/]+)\.jpg$/, "nho/$1.webp");
      item.anhThem = item.anhThem?.map(anh => `${noiAnh}/${anh}`);
    }
    return muc;
  })));
}

// Nhãn MỚI hiện trong 21 ngày kể từ ngày ghi ở "moi" (ngày không hiện ra ngoài).
const laMoi = item => item.moi && Date.now() - Date.parse(item.moi) < 21 * 864e5;
// lon: ảnh đầu trang chi tiết, lấy ảnh gốc; lúc chờ thì ảnh nhỏ đã có sẵn nằm lót bên dưới.
function anhBia(item, lon) {
  const chu = el("div", { className: "letter", ariaHidden: "true" }, [...item.ten][0]);
  const khung = el("div", { className: "cover" }, chu);
  if (item.anh) {
    const nho = !lon && item.anhNho || item.anh;
    const img = el("img", { alt: "", loading: lon ? "eager" : "lazy", decoding: "async", src: nho });
    img.onerror = () => {
      if (nho === item.anh || img.src.endsWith(item.anh)) img.replaceWith(chu);
      else img.src = item.anh;
    };
    if (lon && item.anhNho) khung.style.background = `url("${item.anhNho}") center / cover`;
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
const linkChoi = (item, chu="Chơi ngay") => {
  return el("a", { className:"button vao-game", href:item.link["Trình duyệt"], ariaLabel:chu+" "+item.ten }, chu);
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
    a.onclick=()=>{if(nhomGame===k)return;nhomGame=k;chuyenCanh(()=>{hienThi();$("game")?.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});});};
    f.append(a);
  }
  const kq=el("p",{className:"game-dem sub",role:"status"},so+" game");
  return el("div",{className:"game-cong-cu"},f,kq);
}

const hang = item => el("a", { className: "row", href: diaChi(item) }, anhBia(item),
  el("div", {}, el("h3", {}, item.ten), ...chuNho(item.nhan), ...nhanMay(item)), bieuTuong("M9 5l7 7-7 7"));

const hangTai = item => el("a", { className: "row row-tai", href: diaChi(item) }, anhBia(item),
  el("div", {}, el("h3", {}, item.ten), ...chuNho(item.nhan)),
  el("span", { className: "button nut-tai" }, "TẢI VỀ"));

// Mục kiểu "link": bấm là mở thẳng link (Telegram) ở thẻ mới, không qua trang chi tiết.
const hangLink = item => el("a", { className: "row", href: item.link, target: "_blank", rel: "noopener" },
  el("div", {}, el("h3", {}, item.ten), ...chuNho(item.nhan)),
  bieuTuong("M7 17L17 7M9 7h8v8"));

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
    el("div", { className: "mang" }, nutMis(), el("h3", {}, gt.tieuDeMang || ""),
      el("dl", {}, ...(gt.mang || []).map(m => el("div", {}, el("dt", {}, m.ten), el("dd", {}, m.moTa, ...nhanNho(m.congCu || []))))))));
}

// Nút MIS: bật thì vào trò nào cũng có bảng lệnh gian lận của trò đó (tro-choi/mis.js đọc khoá này).
function nutMis() {
  const nut = el("button", { type: "button", className: "button" }, "MIS");
  const ve = () => {
    const bat = localStorage.getItem("ngoc.mis") === "1";
    nut.setAttribute("aria-pressed", String(bat));
    nut.textContent = bat ? "MIS: đang bật" : "MIS";
  };
  nut.onclick = () => { localStorage.setItem("ngoc.mis", localStorage.getItem("ngoc.mis") === "1" ? "0" : "1"); ve(); };
  ve();
  return el("div", { className: "nut-mis" }, nut);
}

function noiDungMuc(muc, danhSach) {
  if (muc.loi) return el("p", { className: "notice" }, `Không đọc được du-lieu/${muc.id}.js. Kiểm tra lại dấu phẩy, ngoặc kép và ngoặc nhọn ở chỗ vừa sửa.`);
  if (!danhSach.length) return el("p", { className: "notice" }, "Chưa có gì ở mục này.");
  // Thẻ dựng một lần rồi dùng lại: lọc hay gõ tìm thì ảnh không phải tải và vẽ lại.
  const dung = ham => danhSach.map(item => item.nutSan ??= ham(item));
  if (muc.kieu === "danh-sach") return el("div", { className: "rows" }, ...dung(hang));
  if (muc.kieu === "meo") return el("div", { className: "rows" }, ...dung(meo));
  if (muc.kieu === "tai") return el("div", { className: "rows" }, ...dung(hangTai));
  if (muc.kieu === "link") return el("div", { className: "rows hang-box" }, ...dung(hangLink));
  return el("div", { className: "grid" }, ...dung(the));
}

// Hình nhỏ cạnh tên mục, theo tên file trong du-lieu. Mục không có ở đây thì chỉ hiện chữ.
const HINH_MUC = {
  "game": "M7 8h10a5 5 0 0 1 4.8 6.4l-.6 2.1a2.3 2.3 0 0 1-3.9.9L15.5 15h-7l-1.8 2.4a2.3 2.3 0 0 1-3.9-.9l-.6-2.1A5 5 0 0 1 7 8ZM8 10v3M6.500 11.500h3M16 11.500h.01",
  "mod": "M12 3l8 4.500v9L12 21l-8-4.500v-9ZM4 7.500l8 4.500 8-4.500M12 12v9",
  "app": "M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  "shadowrocket": "M12 3l7 3v5c0 4.500-3 8-7 10-4-2-7-5.500-7-10V6ZM9 12l2 2 4-4",
  "meo-vat": "M9 18h6M10 21h4M8.500 15a6 6 0 1 1 7 0c-.5.500-.5 1.500-.5 3H9c0-1.500 0-2.500-.5-3Z",
  "box": "M4 8l8-4 8 4v8l-8 4-8-4ZM4 8l8 4 8-4M12 12v8",
  "certificate": "M6 3h9l3 3v6H6ZM9 7h6M9 10h6M12 12v6l-2.500-1.500L7 18v-6",
};

const giam = matchMedia("(prefers-reduced-motion: reduce)");
let vuotVe = false; // Vuốt mép để quay lại: trình duyệt đã tự chạy hiệu ứng rồi, đừng chạy thêm.
addEventListener("popstate", e => { vuotVe = !!e.hasUAVisualTransition; });
// Đổi cảnh mềm. Có item thì ảnh bìa của món đó bay từ thẻ lên đầu trang chi tiết và ngược lại.
function chuyenCanh(doi, item) {
  const khong = vuotVe || giam.matches || !document.startViewTransition;
  vuotVe = false;
  if (khong) return doi();
  const datTen = () => {
    for (const x of document.querySelectorAll(".cover[style*=view-transition-name]")) x.style.viewTransitionName = "";
    const bia = item && [...document.querySelectorAll(".cover")].find(x => {
      if (x.dataset.id !== item.id) return false;
      const o = x.getBoundingClientRect();
      return o.width && o.bottom > 0 && o.top < innerHeight;
    });
    if (bia) bia.style.viewTransitionName = "bia";
  };
  datTen();
  document.startViewTransition(() => { doi(); datTen(); }).ready.catch(() => {});
}

let mayDangLoc = "";
// Dùng lại ảnh và đường dẫn trong danh mục. Chỉ lưu trò gần nhất trên máy.
function hienDauTrang() {
  const ds = cacMuc.find(m => m.id === "game")?.danhSach.filter(i => i.anh && i.link?.["Trình duyệt"]) || [];
  if (!ds.length) { $("trung-bay").className = ""; return; }
  const key = "ngoc.gameGanNhat";
  const url = i => i.link["Trình duyệt"];
  let gan;
  try { gan = localStorage.getItem(key); } catch {}
  const uuTien = [ds.find(i => url(i) === gan), ...["dua-xe","solo","co-chien","vuon-may"].map(n => ds.find(i => i.noiAnh === "tro-choi/"+n+"/bia"))];
  const games = [...new Set([...uuTien,...ds].filter(Boolean))];
  const box = $("trung-bay");
  box.removeAttribute("aria-hidden");
  box.setAttribute("role","group");
  box.setAttribute("aria-label","Game nổi bật");
  box.className = "noi-bat";
  let anh = el("img",{alt:"",fetchPriority:"high"});
  const info = el("div",{className:"ten-game",ariaLive:"off"});
  const nut = (label,icon,d) => {
    const b = el("button",{type:"button",ariaLabel:label},icon);
    b.onclick = () => { doi(d); hen(); };
    return b;
  };
  let index = 0, luot = 0, dangTai = 0, dem, truoc, chu;
  // Chỉ giữ sẵn một ảnh. Không thay tên game khi ảnh còn đang tải.
  function tai(item) {
    const img = el("img",{alt:"",decoding:"async",src:item.anh});
    const san = img.decode ? img.decode().then(()=>true,()=>img.naturalWidth>0) : Promise.resolve(true);
    return {item,img,san};
  }
  async function doi(d) {
    const id = ++luot;
    index = (index+d+games.length)%games.length;
    const item = games[index];
    if (!d) anh.src = item.anh;
    else {
      const moi = dem?.item === item ? dem : tai(item);
      dangTai = id;
      const ok = await moi.san;
      if (dangTai === id) dangTai = 0;
      if (!ok || id !== luot) return;
      truoc?.remove();
      const cu = anh;
      truoc = cu;
      anh = moi.img;
      cu.after(anh);
      chu?.cancel();
      if (!giam.matches && anh.animate) {
        const huong = Math.sign(d);
        const easing = "cubic-bezier(.22,.61,.36,1)";
        const chay = anh.animate([
          {opacity:0,transform:"translate3d("+huong*5+"%,0,0) scale(1.1)"},
          {opacity:1,transform:"translate3d(0,0,0) scale(1)"}
        ],{duration:540,easing});
        chay.onfinish = () => cu.remove();
        chu = info.animate([{opacity:0,transform:"translate3d("+huong*12+"px,0,0)"},{opacity:1,transform:"none"}],{duration:370,easing});
      } else cu.remove();
    }
    dem = !dung && hien && games.length > 1 ? tai(games[(index+1)%games.length]) : null;
    info.replaceChildren(el("small",{},url(item)===gan?"Vừa chơi":tenNhomGame.get(item.nhomGame)||"Nổi bật"),
      el("a",{href:diaChi(item)},item.ten),linkChoi(item));
  }
  let dung = giam.matches, timer, hien = true;
  const tam = el("button",{type:"button",className:"tam-dung"});
  function hen() {
    clearTimeout(timer);
    tam.textContent = dung ? "▶" : "Ⅱ";
    tam.ariaLabel = dung ? "Tiếp tục chuyển game" : "Tạm dừng chuyển game";
    if (dung || document.hidden || !hien || games.length < 2) return;
    timer = setTimeout(() => {
      if (!dangTai && !info.contains(document.activeElement) && !box.matches(":active") && box.getClientRects().length) doi(1);
      hen();
    }, 2000);
  }
  tam.onclick = () => { dung = !dung; luot++; hen(); };
  document.addEventListener("visibilitychange",hen);
  new IntersectionObserver(([entry]) => { hien = entry.isIntersecting; $("bia").classList.toggle("nghi",!hien); hen(); }).observe(box);
  box.replaceChildren(anh,info,tam,el("div",{className:"doi-game"},nut("Game trước","‹",-1),nut("Game tiếp theo","›",1)));
  doi(0);
  hen();
  document.addEventListener("click",e=>{
    const href = e.target.closest("a")?.getAttribute("href");
    if (href && games.some(i=>url(i)===href)) {
      try { localStorage.setItem(key,href); } catch {}
      gan=href;
      index=games.findIndex(i=>url(i)===gan);
    }
  });
  addEventListener("pageshow",e=>{ if(e.persisted) doi(0); });
  $("tim").placeholder="Tìm game, ứng dụng, mẹo điện thoại";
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
      chuyenCanh(hienThi);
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
    try { await navigator.clipboard.writeText(location.href); nut.textContent = "Đã chép link"; } catch { nut.textContent = "Chép link trên thanh địa chỉ nhé"; }
  };
  return nut;
}

// Mỗi mục mở ra một trang riêng (#game/co-chien, #meo-vat/...) để dễ xem, dễ thao tác và gửi thẳng cho bạn bè.
let viTriCuon = 0, dangMo;
function doiTrang() {
  const item = mucDangXem()?.item;
  if (item || !$("chi-tiet-trang").hidden) chuyenCanh(moChiTiet, item || dangMo);
}
function moChiTiet() {
  const trang = mucDangXem();
  if (!trang) return dongChiTiet();
  dangMo = trang.item;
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
  if (khac.some(x => x.anh)) chu.append(el("h3", {}, "Xem thêm"),
    el("div", { className: "moi-hang" }, ...khac.map(x => el("a", { href: diaChi(x) }, anhBia(x), el("b", {}, x.ten)))));

  const dau = item.kieu === "meo" || item.kieu === "tai" ? [] : [anhBia(item, true)];
  $("chi-tiet-muc").textContent = muc.ten;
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

const dong = () => chuyenCanh(dongChiTiet, dangMo);
$("dong").onclick = dong;
addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("chi-tiet-trang").hidden) dong();
});

// Rê chuột: ghi vị trí con trỏ vào thẻ để CSS làm nổi, nghiêng và rọi sáng đúng chỗ đó.
function theoChuot() {
  const den = el("span", { className: "den", ariaHidden: "true" });
  $("day").prepend(den);
  let frame = 0, viTri;
  addEventListener("pointermove", e => {
    viTri = e;
    if (!frame) frame = requestAnimationFrame(capNhat);
  }, { passive: true });
  function capNhat() {
    frame = 0;
    const {target,clientX,clientY} = viTri;
    const khung = target.closest?.(".card, .row, summary");
    if (khung) {
      const o = khung.getBoundingClientRect();
      khung.style.setProperty("--x", (clientX - o.x) / o.width);
      khung.style.setProperty("--y", (clientY - o.y) / o.height);
    } else if (target.closest?.("#day")) {
      den.style.transform = `translate(${clientX}px, ${clientY - $("day").getBoundingClientRect().top}px)`;
    }
  }
}

// Cuộn tới đâu nội dung hiện lên tới đó, mỗi phần một lần.
function hienDan() {
  if (giam.matches) return;
  // Hiện xong thì gỡ lớp, để lọc lại thẻ không chạy lại hiệu ứng.
  document.addEventListener("animationend", e => e.target.classList.remove("hien"));
  const quanSat = new IntersectionObserver(ds => {
    for (const { isIntersecting, target } of ds) if (isIntersecting) {
      target.classList.replace("cho", "hien");
      quanSat.unobserve(target);
    }
  }, { rootMargin: "0px 0px 96px" });
  for (const node of document.querySelectorAll(".dau-muc, .card, .row, details, .toi, .mang > h3, .mang dl > div")) {
    node.style.setProperty("--i", [...node.parentNode.children].indexOf(node) % 4);
    node.classList.add("cho");
    quanSat.observe(node);
  }
}


if (typeof WEB === "undefined") {
  $("noi-dung").append(el("p", { className: "notice" }, "Không đọc được du-lieu/cau-hinh.js. Kiểm tra lại dấu phẩy và ngoặc kép ở chỗ vừa sửa."));
} else {
  document.title = $("ten").textContent = WEB.ten;
  napDuLieu().then(() => {
    $("menu").append(...cacMuc.map(muc => el("a", { href: `#${muc.id}` }, muc.ten)));
    hienBoLoc();
    hienDauTrang();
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
    $("tim").addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.isComposing) {
        e.target.blur();
        $("noi-dung").scrollIntoView();
      }
    });
    addEventListener("hashchange", doiTrang);
    moChiTiet();
  });
}
