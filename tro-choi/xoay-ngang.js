// Điện thoại: chạm lần đầu thì mở toàn màn hình. Trò có data-ngang ở thẻ script mà đang cầm dọc thì hỏi có xoay ngang không.
// Android khoá ngang được thật. iPhone không cho web khoá xoay hay mở toàn màn hình, nên trò được đặt vào khung quay sẵn 90 độ (ngang.html), máy đang khoá xoay vẫn ra ngang.
// Nạp ngay sau giao-dien/tai-khoan.js. Trong khung thì XoayNgang.trong đúng.
((root) => {
  if (!matchMedia("(pointer: coarse)").matches) return;
  const the = document.currentScript, canNgang = "ngang" in the.dataset && new RegExp(the.dataset.ngang).test(location.search), tro = location.pathname.split("/").at(-2), CO = "ngoc.ngang";
  let trong = false;
  try { trong = root !== root.top && /\/ngang(\.html)?$/.test(root.parent.location.pathname); } catch { /* Cloudflare bỏ đuôi .html. Lỗi ở đây là trang khác nhúng trò vào */ }
  const dung = matchMedia("(orientation: portrait)");
  const khoaDuoc = !!document.fullscreenEnabled && !!screen.orientation?.lock;
  const nho = (v) => { try { if (v) sessionStorage.setItem(CO, "1"); else sessionStorage.removeItem(CO); } catch { /* không nhớ được thì lần sau hỏi lại */ } };
  const vaoKhung = () => { nho(true); location.replace(new URL("ngang.html", the.src) + "#" + tro + "/" + location.search + location.hash); };
  const full = async () => { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: "hide" }); };
  async function ngang() {
    if (!khoaDuoc) return vaoKhung();
    try {
      await full();
      await Promise.race([screen.orientation.lock("landscape"), new Promise((_, hong) => setTimeout(hong, 2000, new Error("không trả lời")))]);
    } catch { vaoKhung(); }
  }
  function doc() {
    nho(false);
    if (trong) root.top.location.replace(location.href); else screen.orientation?.unlock?.();
  }
  root.XoayNgang = { trong, canNgang, ngang, doc };
  if (canNgang && !trong && !khoaDuoc && sessionStorage.getItem(CO)) return void vaoKhung();

  addEventListener("click", function dau(e) {
    if (e.target.closest?.("a, #xoay")) return;
    removeEventListener("click", dau, true);
    if (document.fullscreenEnabled && !trong) full().catch(() => {}); // máy không cho thì chơi trong khung trình duyệt
  }, true);
  if (!canNgang || trong) return;

  let bang = null, thoi = false;
  function hoi(luc) {
    if (!dung.matches || thoi) return void bang?.close();
    if (!bang) {
      bang = document.createElement("dialog"); bang.id = "xoay"; bang.setAttribute("aria-labelledby", "xoay-ten");
      bang.innerHTML = `<i aria-hidden="true"></i><h2 id="xoay-ten">Nên chơi ngang</h2><p></p><button type="button" data-ngang>Xoay ngang</button><button type="button" data-thoi>Đã hiểu</button>`;
      bang.onclick = (e) => {
        if (!e.target.closest("button")) return;
        const co = "ngang" in e.target.dataset; thoi = !co; bang.close();
        if (co) ngang(); else if (document.fullscreenEnabled) full().catch(() => {});
      };
      bang.addEventListener("cancel", () => { thoi = true; });
      const kieu = document.createElement("style");
      kieu.textContent = `#xoay { width: min(330px, calc(100vw - 32px)); box-sizing: border-box; margin: auto; padding: 22px 20px 18px; border: 0; border-radius: 20px; background: #fff; color: #14202e; font: 16px/1.45 "Be Vietnam Pro", system-ui, sans-serif; text-align: center; box-shadow: 0 18px 60px rgb(0 0 0 / .45); } #xoay::backdrop { background: rgb(6 12 20 / .66); }
        #xoay i { display: block; width: 34px; height: 60px; margin: 4px auto 14px; border: 4px solid #0b63ce; border-radius: 9px; box-sizing: border-box; animation: xoay-may 2.4s ease-in-out infinite; } @keyframes xoay-may { 0%, 20% { transform: none; } 60%, 100% { transform: rotate(90deg); } } @media (prefers-reduced-motion: reduce) { #xoay i { animation: none; transform: rotate(90deg); } }
        #xoay h2 { margin: 0 0 6px; color: inherit; font: inherit; font-size: 1.25rem; font-weight: 800; } #xoay p { margin: 0 0 16px; color: #3d4c5e; font-size: .95rem; }
        #xoay button { display: block; width: 100%; min-height: 48px; margin: 8px 0 0; border: 0; border-radius: 13px; background: #0b63ce; color: #fff; font: inherit; font-weight: 700; } #xoay button[data-thoi] { background: #e8eef5; color: #14202e; } #xoay [hidden] { display: none !important; }`;
      document.head.append(kieu); document.body.append(bang);
    }
    // iPhone vào khung ngang là phải tải lại trang. Giữa chừng mới dựng máy dọc thì máy đang tự xoay được, chỉ cần nhắc.
    const nut = luc || khoaDuoc; bang.querySelector("[data-ngang]").hidden = !nut;
    bang.querySelector("p").textContent = nut ? "Màn ngang nhìn rộng hơn, nút bấm thoải mái hơn. Máy đang khoá xoay vẫn dùng được." : "Xoay máy nằm ngang lại để nhìn rộng hơn.";
    if (!bang.open) bang.showModal();
  }
  const bat = () => { hoi(true); dung.addEventListener("change", () => hoi(false)); };
  if (document.body && document.readyState !== "loading") bat(); else addEventListener("DOMContentLoaded", bat);
})(globalThis);
