// Trình duyệt chặn lưu dữ liệu thì chỉ đụng vào localStorage là văng lỗi, trò không mở được: thay bằng kho tạm, đóng trang là mất.
// Vì vậy file này phải nạp trước các file có đọc localStorage lúc mở trang.
for (const ten of ["localStorage", "sessionStorage"]) try { window[ten].length; } catch {
  const kho = new Map();
  window.KHO_TAM = true;
  Object.defineProperty(window, ten, { value: { getItem: (k) => kho.get(String(k)) ?? null, setItem: (k, v) => { kho.set(String(k), String(v)); }, removeItem: (k) => { kho.delete(String(k)); } } });
}

// Mọi trang: cất file vào máy để mất mạng vẫn chơi được.
if ("serviceWorker" in navigator && isSecureContext) {
  navigator.serviceWorker.register(new URL("../sw.js", document.currentScript.src)).catch(() => {});
  // data-them: file chỉ tải lúc vào trận, trang phải kể ra thì mới cất trước được.
  const the = document.currentScript, them = (the.dataset.them || "").split(" ").filter(Boolean).map((f) => new URL(f, location.href).href);
  const cat = async () => {
    await Promise.allSettled([...document.fonts].map((f) => f.load())); // phông chỉ dùng trong trận thì trình duyệt chưa tải, nạp trước để cất luôn
    // Mức Thấp không dùng ảnh đất, hình cây và ảnh nổi (đổi mức lúc mất mạng thì trò giữ hình cũ).
    const can = window.MucHinh?.muc === "thap" ? them.filter((f) => !/\/do-hoa\/|-n\.webp$/.test(f)) : them;
    (await navigator.serviceWorker.ready).active?.postMessage({ cat: [location.href, ...can, ...performance.getEntriesByType("resource").map((x) => x.name)] });
  };
  addEventListener("load", () => setTimeout(cat, 3000));
}
