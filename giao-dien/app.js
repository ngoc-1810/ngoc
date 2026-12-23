// Mọi trang: cất file vào máy để mất mạng vẫn chơi được.
if ("serviceWorker" in navigator && isSecureContext) {
  navigator.serviceWorker.register(new URL("../sw.js", document.currentScript.src)).catch(() => {});
  // data-them: file chỉ tải lúc vào trận, trang phải kể ra thì mới cất trước được.
  const the = document.currentScript, them = (the.dataset.them || "").split(" ").filter(Boolean).map((f) => new URL(f, location.href).href);
  const cat = async () => {
    await Promise.allSettled([...document.fonts].map((f) => f.load())); // phông chỉ dùng trong trận thì trình duyệt chưa tải, nạp trước để cất luôn
    (await navigator.serviceWorker.ready).active?.postMessage({ cat: [location.href, ...them, ...performance.getEntriesByType("resource").map((x) => x.name)] });
  };
  addEventListener("load", () => setTimeout(cat, 3000));
}

// Trang chủ: nút cài web thành app. Android, máy tính thì trình duyệt tự hỏi; iPhone không cho nên chỉ cách làm.
const nutCai = document.getElementById("cai");
if (nutCai && !matchMedia("(display-mode: standalone)").matches && !navigator.standalone) {
  let hoi = null;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); hoi = e; nutCai.hidden = false; });
  addEventListener("appinstalled", () => { nutCai.hidden = true; });
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) nutCai.hidden = false;
  nutCai.onclick = () => hoi ? hoi.prompt() : document.getElementById("cai-iphone").showModal();
}
