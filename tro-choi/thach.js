// Thách bạn bằng link: link mang theo cách chơi và thành tích cần vượt, hai người không cần online cùng lúc.
// Game gọi Thach.tao một lần khi mở trang, rồi gọi ket(...) khi hết trận với máy.
// Thành tích k: { w: 1 là thắng, g: số giây, h: số hạ, x: xe đã dùng (chỉ Đua xe) }.
((root) => {
  // Thắng hơn thua; cùng thắng thì ai nhanh hơn, cùng thua thì ai hạ nhiều hơn.
  const hon = (a, b) => (a.w !== b.w ? a.w > b.w : a.w ? a.g < b.g : a.h > b.h);
  const sang64 = (b) => btoa(Array.from(b, (c) => String.fromCharCode(c)).join("")).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const tu64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  // Chuỗi trong link: thông tin trận, rồi tới xe ma nếu có. Link bị cắt cụt thì chỉ mất xe ma.
  const goi = (o, duoi) => sang64(new TextEncoder().encode(JSON.stringify(o))) + (duoi ? "." + duoi : "");
  // Link do người khác gửi nên không tin được: sai kiểu là bỏ, còn từng giá trị trong d thì game tự soát (hop).
  function mo(chuoi, game) {
    try {
      const [dau, duoi = ""] = chuoi.split("."), { c, t, d, k } = JSON.parse(new TextDecoder().decode(tu64(dau)));
      const so = (n, max) => Number.isFinite(n) && n >= 0 && n <= max;
      if (c !== game || !d || typeof d !== "object" || !k || !so(k.g, 86400) || !so(k.h, 99999)) return null;
      return { t: typeof t === "string" ? t.replace(/\s+/g, " ").trim().slice(0, 14) : "", d, k: { w: +!!k.w, g: k.g, h: Math.floor(k.h), ...(typeof k.x === "string" && { x: k.x }) }, duoi };
    } catch { return null; }
  }
  const phut = (g) => `${Math.floor(g / 60)}:${String(Math.floor(g % 60)).padStart(2, "0")}`;
  const chuKq = (k) => [k.w ? `thắng trong ${phut(k.g)}` : "", k.h ? `hạ ${k.h}` : ""].filter(Boolean).join(", ");

  // Trận hôm nay: ai mở game cũng gặp đúng một trận giống nhau, đổi lúc 0 giờ Việt Nam.
  const NGAY = "ngoc.tran-ngay", ngay = (t = Date.now()) => Math.floor((t + 252e5) / 864e5);
  // Dãy số ngẫu nhiên cố định theo ngày và theo game.
  function gieo(game, ng) {
    let x = ng * 2654435761 >>> 0; for (const c of game) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0;
    return () => { x = (x + 0x6d2b79f5) >>> 0; let t = Math.imul(x ^ (x >>> 15), x | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // cu: { ng, k: thành tích tốt nhất trong ngày, thang: ngày thắng gần nhất, chuoi: số ngày thắng liền }.
  function ghiNgay(cu, ng, k) {
    const o = { ng, k: cu?.ng === ng && cu.k && !hon(k, cu.k) ? cu.k : k, thang: cu?.thang, chuoi: cu?.chuoi || 0 };
    if (k.w && o.thang !== ng) { o.chuoi = o.thang === ng - 1 ? o.chuoi + 1 : 1; o.thang = ng; }
    return o;
  }
  const docNgay = () => { try { return JSON.parse(localStorage.getItem(NGAY)) || {}; } catch { return {}; } };

  const E = (the, lop, chu = "") => Object.assign(document.createElement(the), { className: lop, textContent: chu });
  // Cách chơi nằm trong các ô chọn của sảnh (Loạn chiến, Chiến sĩ). ke: những ô cần kể ra bằng chữ.
  function oChon(ids, ke, dat) {
    const o = (id) => document.getElementById(id), muc = (id, v) => [...o(id).options].find((x) => x.value === v);
    return {
      doc: () => Object.fromEntries(ids.map((id) => [id, o(id).value])), hop: (d) => ids.every((id) => muc(id, d[id])), moTa: (d) => ke.map((id) => muc(id, d[id]).text).join(" · "),
      ngau: (r, co) => Object.fromEntries(ids.map((id) => { const ds = o(id).options, so = Math.floor(r() * ds.length); return [id, co[id] ?? ds[so].value]; })),
      dat: (d) => { for (const id of ids) { o(id).value = d[id]; o(id).veNut?.(); } dat(); },
    };
  }
  // cach: { doc() cách chơi của trận vừa xong (null là không thách được), hop(d) link có hợp lệ không, moTa(d) kể ra bằng chữ, dat(d, loi) bày sẵn trận }
  function tao({ game, ten, cach, chu = chuKq }) {
    const ra = { loi: null }, tham = new URLSearchParams(location.search), chuoi = tham.get("thach");
    const link = (s) => `${location.origin}${location.pathname}?thach=${s}`, tenMinh = () => { try { return (localStorage.getItem("name") || "").trim().slice(0, 14); } catch { return ""; } };
    const dangLam = () => !!ra.loi && JSON.stringify(ra.loi.d) === JSON.stringify(cach.doc()); // đổi bản đồ, độ khó thì không còn là trận được thách
    if (chuoi) {
      tham.delete("thach");
      history.replaceState(null, "", location.pathname + (String(tham) && "?" + tham) + location.hash);
      const loi = mo(chuoi, game);
      if (loi && cach.hop(loi.d)) {
        const h = E("dialog", "s-hop"), dau = E("header"), than = E("div", "s-than"), nhan = E("button", "chinh", "Nhận lời"), thoi = E("button", "s-nut", "Để sau");
        h.id = "thach-hop"; nhan.type = thoi.type = "button"; dau.append(E("h2", "", `${loi.t || "Có người"} thách bạn`));
        than.append(E("p", "", cach.moTa(loi.d)), E("p", "thach-diem", chu(loi.k)), E("p", "", "Vượt được không?"), nhan, thoi);
        h.append(dau, than); document.body.append(h);
        h.addEventListener("close", () => h.remove()); thoi.onclick = () => h.close();
        nhan.onclick = () => { ra.loi = loi; h.close(); cach.dat(loi.d, loi); };
        h.showModal();
      }
    }
    // Nút Trận hôm nay đặt trước phần tử truoc. chon(r) trả cách chơi của ngày, xong() vào trận.
    let ngau = null, veNgay = () => {};
    const giong = (a, b) => !!a && !!b && Object.keys(b).every((x) => String(a[x]) === String(b[x])), hop = () => ngau(gieo(game, ngay()));
    ra.homNay = (truoc, chon, xong) => {
      ngau = chon;
      const nut = E("button", "s-nut hom-nay"), ten = E("b", "", "Trận hôm nay"), phu = E("small"); nut.type = "button"; nut.append(ten, phu); truoc.before(nut);
      veNgay = () => { const o = docNgay()[game], ng = ngay(), chuoi = o?.thang >= ng - 1 ? o.chuoi : 0; nut.classList.toggle("xong", o?.thang === ng); phu.textContent = [o?.ng === ng && o.k?.w ? "✓ " + chu(o.k) : cach.moTa(hop()), chuoi > 1 && `${chuoi} ngày liền`].filter(Boolean).join(" · "); };
      nut.onclick = async () => { veNgay(); ra.loi = null; nut.disabled = true; try { await cach.dat(hop()); } finally { nut.disabled = false; } xong(); };
      veNgay(); addEventListener("focus", veNgay); return nut;
    };
    // Hết trận: khoe đã vượt hay chưa, và nút thách bạn. truoc: đặt ngay trước nút này. duoi: xe ma đã gói.
    ra.ket = (truoc, k, duoi) => {
      document.getElementById("thach")?.remove();
      const d = truoc && cach.doc(); if (!d) return;
      const o = E("div"), loi = dangLam() ? ra.loi : null, vuot = loi && hon(k, loi.k); o.id = "thach";
      if (loi) o.append(E("p", vuot ? "vuot" : "", `${vuot ? "Bạn đã vượt" : "Chưa vượt được"} ${loi.t || "người thách"}: ${chu(loi.k)}.`));
      if (ngau && giong(d, hop())) {
        const tat = docNgay(), cu = tat[game], moi = tat[game] = ghiNgay(cu, ngay(), k); try { localStorage.setItem(NGAY, JSON.stringify(tat)); } catch { /* không nhớ được thì thôi */ }
        o.append(E("p", k.w ? "vuot" : "", !k.w ? "Trận hôm nay: chưa qua, thử lại bao nhiêu lần cũng được." : `Đã qua Trận hôm nay${moi.chuoi > 1 ? `, ${moi.chuoi} ngày liền` : ""}! Tốt nhất: ${chu(moi.k)}.`)); veNgay();
      }
      if ((k.w || k.h) && location.protocol !== "file:") {
        const hang = E("div", "hang"), nut = E("button", "", vuot ? `Thách lại${loi.t ? " " + loi.t : ""}` : "Thách bạn bè"), oTen = E("input"); nut.type = "button";
        if (!tenMinh()) { Object.assign(oTen, { maxLength: 14, placeholder: "Tên của bạn", ariaLabel: "Tên của bạn" }); oTen.onchange = () => { try { localStorage.setItem("name", oTen.value.trim()); } catch { /* không nhớ được thì thôi */ } }; hang.append(oTen); }
        nut.onclick = async () => {
          const t = oTen.value.trim() || tenMinh(), url = link(goi({ c: game, t, d, k }, duoi)), text = `${t || "Mình"} thách bạn chơi ${ten}: ${cach.moTa(d)}, ${chu(k)}. Vượt được không?`;
          const chep = async () => { try { await navigator.clipboard.writeText(`${text}\n${url}`); nut.textContent = "Đã chép, dán gửi bạn"; } catch { prompt("Chép link này gửi bạn bè:", url); } };
          if (!navigator.share) return chep();
          try { await navigator.share({ title: ten, text, url }); } catch (e) { if (e.name !== "AbortError") chep(); }
        };
        hang.append(nut); o.append(hang);
      }
      if (o.childNodes.length) truoc.before(o);
    };
    ra.dangLam = dangLam;
    return ra;
  }
  const api = { tao, oChon, hon, goi, mo, chuKq, gieo, ghiNgay, ngay, sang64, tu64 };
  if (typeof module === "object") module.exports = api; else root.Thach = api;
})(globalThis);
