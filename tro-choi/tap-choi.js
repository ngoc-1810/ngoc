// Tập chơi: trận đầu chơi một mình có khung chỉ từng bước, làm xong bước nào thì tự sang bước kế.
// TapChoi.tao({ ten, dang, buoc }). dang(): đang trong trận và không tạm dừng.
// Mỗi bước: cham, chuot là lời cho màn cảm ứng và cho chuột; moc() ghi lại tình trạng lúc vào bước; xong(moc) là đã làm được chưa;
// chi() trả về nút trên trang hoặc [x, y] trên màn hình để khoanh sáng.
((root) => {
  // Phần giữ thứ tự bước, không dính tới trang web nên thử riêng được.
  function trinhTu(buoc) {
    let i = 0, moc = buoc[0].moc?.();
    return {
      get so() { return i; },
      xet() { while (i < buoc.length && buoc[i].xong(moc)) moc = buoc[++i]?.moc?.(); return buoc[i]; }, // hết bước thì trả về undefined
    };
  }
  // Bước chỉ để đọc: hiện đủ ngần này giây thì qua.
  const doc = (giay) => ({ moc: () => performance.now(), xong: (m) => performance.now() - m > giay * 1000 });

  function tao({ ten, dang, buoc }) {
    const KHOA = "ngoc.tap." + ten, nho = (v) => { try { return v === undefined ? localStorage.getItem(KHOA) : localStorage.setItem(KHOA, v); } catch { return "1"; } }; // máy cấm lưu thì thôi, đừng nhắc mãi
    let hen = 0;
    function batDau() {
      clearInterval(hen);
      const cham = matchMedia("(pointer: coarse)").matches, tt = { cu: null, chay: null };
      const khung = document.createElement("div"), chi = document.createElement("div");
      khung.id = "tap"; khung.setAttribute("role", "status"); khung.innerHTML = '<b></b><p></p><button type="button"></button>'; khung.hidden = true;
      chi.id = "tap-chi"; chi.hidden = true;
      const [so, chu, bo] = khung.children;
      const dung = () => { clearInterval(hen); khung.remove(); chi.remove(); removeEventListener("keydown", phim, true); nho("1"); };
      const phim = (e) => { if (e.code === "KeyK" && document.pointerLockElement && !khung.hidden) dung(); }; // chuột đang bị khoá vào game thì bấm nút không được
      bo.onclick = dung;
      addEventListener("keydown", phim, true);
      document.body.append(chi, khung);
      hen = setInterval(() => {
        const hien = !!dang();
        khung.hidden = !hien; if (!hien) { chi.hidden = true; return; }
        tt.chay ||= trinhTu(buoc);
        const b = tt.chay.xet();
        if (!b) return dung();
        if (b !== tt.cu) { tt.cu = b; so.textContent = `Tập chơi ${tt.chay.so + 1}/${buoc.length}`; chu.textContent = (cham ? b.cham : b.chuot) || b.cham; }
        bo.textContent = document.pointerLockElement ? "Bỏ qua (K)" : "Bỏ qua";
        const c = b.chi?.(), o = c?.getBoundingClientRect ? c.getBoundingClientRect() : c && { left: c[0] - 26, top: c[1] - 26, width: 52, height: 52 };
        chi.hidden = !o || !o.width;
        if (!chi.hidden) Object.assign(chi.style, { left: o.left - 5 + "px", top: o.top - 5 + "px", width: o.width + 10 + "px", height: o.height + 10 + "px" });
      }, 150);
    }
    const than = document.querySelector("#huong-dan .s-than");
    if (than) {
      const lai = document.createElement("button");
      lai.type = "button"; lai.className = "tap-lai"; lai.textContent = "Tập chơi từng bước ở trận sau";
      lai.onclick = () => { batDau(); lai.textContent = "Đã bật. Vào trận với máy là có chỉ dẫn."; };
      than.prepend(lai);
    }
    if (!nho()) batDau();
    return batDau; // gọi để tập lại
  }
  const api = { tao, doc, trinhTu };
  if (typeof module === "object") module.exports = api; else root.TapChoi = api;
})(globalThis);
