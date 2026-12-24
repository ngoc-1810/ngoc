// Bấm nhiều nút một lúc trên màn cảm ứng. Trình duyệt chỉ sinh "click" cho lần chạm một ngón: đang giữ cần đi mà ngón kia bấm nút onclick thì nút không ăn.
// Tệp này tự sinh click cho những ngón đó. Nút đã tự nghe touchstart (cam-ung.js) thì bỏ qua.
(() => {
  const ngon = new Map(), NUT = "button, a[href], label, summary, input[type=checkbox], input[type=radio], [role=button]";
  addEventListener("touchstart", (e) => {
    for (const t of e.changedTouches) ngon.set(t.identifier, { el: t.target.closest?.(NUT), x: t.clientX, y: t.clientY, e, nhieu: false });
    if (e.touches.length > 1) for (const g of ngon.values()) g.nhieu = true;
  }, { capture: true, passive: true });
  addEventListener("click", (e) => { for (const g of ngon.values()) if (g.el?.contains(e.target)) g.da = true; }, true); // nút tự gọi click() lúc nhấc ngón thì thôi
  addEventListener("touchend", (e) => {
    for (const t of e.changedTouches) {
      const g = ngon.get(t.identifier); ngon.delete(t.identifier);
      if (!g?.nhieu || g.da || !g.el || g.el.disabled || g.e.defaultPrevented || Math.hypot(t.clientX - g.x, t.clientY - g.y) > 14 || !g.el.contains(document.elementFromPoint(t.clientX, t.clientY))) continue;
      if (e.cancelable) e.preventDefault(); // trình duyệt nào có sinh click thì khỏi bấm hai lần
      g.el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: 1, clientX: t.clientX, clientY: t.clientY })); // detail 1: có nút coi 0 là bấm bằng bàn phím
    }
  }, { capture: true, passive: false });
  addEventListener("touchcancel", (e) => { for (const t of e.changedTouches) ngon.delete(t.identifier); }, true);
})();
