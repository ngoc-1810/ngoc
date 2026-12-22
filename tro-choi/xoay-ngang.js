// Game 3D chơi màn hình ngang: trên điện thoại, bấm vào trận thì mở toàn màn hình và khoá ngang (Android).
// iPhone không cho khoá xoay, nên khi đang trong trận mà cầm dọc thì hiện lời nhắc xoay ngang.
(() => {
  if (!matchMedia("(pointer: coarse)").matches) return;
  const tip = document.createElement("div");
  tip.id = "xoay";
  tip.hidden = true;
  tip.innerHTML = '<div><span aria-hidden="true">📱↻</span><b>Xoay ngang điện thoại để chơi</b></div>';
  tip.style.cssText = "position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:#0d1410;color:#fff;font:600 1.05rem system-ui;text-align:center";
  tip.firstChild.style.cssText = "display:grid;gap:12px;font-size:1.05rem";
  tip.querySelector("span").style.fontSize = "3rem";
  document.body.append(tip);
  const hud = document.getElementById("hud");
  const check = () => { tip.hidden = !(innerHeight > innerWidth && hud && !hud.hidden); };
  addEventListener("resize", check);
  setInterval(check, 500);
  document.getElementById("vao")?.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.({ navigationUI: "hide" });
      await screen.orientation?.lock?.("landscape");
    } catch { /* trình duyệt không cho: lời nhắc xoay ngang vẫn hiện */ }
  });
})();
