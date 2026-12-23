// Nối phòng dùng chung cho Loạn chiến và Chiến sĩ: chờ máy chủ thức dậy, rớt mạng tự vào lại đúng chỗ, link mời, tên người chơi.
(function (root) {
  const GIU = 55000; // máy chủ giữ chỗ 60 giây
  const khoaMoi = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  const $ = (id) => document.getElementById(id);
  let dai = null;
  function mat(chu) { // dải báo mất mạng, trận vẫn thấy bên dưới
    if (!dai) { dai = document.createElement("div"); dai.className = "phong-mat"; dai.setAttribute("role", "alert"); document.body.append(dai); }
    dai.textContent = chu;
    dai.hidden = !chu;
  }
  // dau: tin đầu tiên (tạo hoặc vào phòng). vao(m): đã vào phòng. nhan(m): tin của trận. cho(chu): báo đang chờ. hong(chu, daVao): thôi hẳn.
  function noi({ url, dau, vao, nhan, cho, hong }) {
    const key = khoaMoi();
    let ws, rot, ma = "", matLuc = 0, nghe = true, xong = false, hen, henHoi;
    const gui = (m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)); };
    function thoi(chu) { const da = !!ma; dong(); hong(chu, da); }
    function dong() {
      if (xong) return;
      gui({ t: "leave" }); // rời hẳn, khác với rớt mạng
      xong = true;
      clearTimeout(hen); clearTimeout(henHoi); clearInterval(deu);
      mat("");
      ws.onclose = null;
      ws.close();
    }
    function mo() {
      const s = (ws = new WebSocket(url));
      const het = setTimeout(() => rotS(), ma ? 8000 : 75000), thuc = setTimeout(() => ma || xong || cho("Máy chủ miễn phí đang thức dậy, chờ khoảng 1 phút…"), 4000);
      const rotS = (rot = () => {
        if (s !== ws || xong) return;
        clearTimeout(het); clearTimeout(thuc);
        s.onclose = s.onmessage = null;
        s.close();
        if (!ma) return thoi("Không vào được máy chủ phòng. Kiểm tra mạng rồi bấm lại nhé.");
        matLuc ||= Date.now();
        if (Date.now() - matLuc > GIU) return thoi("Mất kết nối với máy chủ phòng.");
        mat("Mất mạng, đang vào lại phòng…");
        clearTimeout(hen);
        hen = setTimeout(mo, 1500);
      });
      s.onopen = () => gui(ma ? { t: "join", code: ma, key, lai: true } : { ...dau, key, name: ten() });
      s.onclose = rotS;
      s.onmessage = (e) => {
        let m;
        try { m = JSON.parse(e.data); } catch { return; }
        nghe = true;
        if (m.t === "con") return;
        if (m.t === "error" || m.t === "closed") return thoi(m.error);
        if (m.t === "chu") return mat(m.mat ? "Chủ phòng mất mạng, đang chờ vào lại…" : "");
        if (m.t !== "room") return nhan(m);
        clearTimeout(het); clearTimeout(thuc);
        matLuc = 0;
        mat("");
        if (!ma) { ma = m.code; vao(m); }
      };
    }
    // Hỏi đều xem đường truyền còn sống không: đổi wifi sang 4G hay máy vừa ngủ dậy thì trình duyệt có khi không báo.
    function hoi() {
      if (!ma || matLuc) return;
      const cu = rot;
      nghe = false;
      gui({ t: "hoi" });
      clearTimeout(henHoi);
      // máy vừa đứng hình (dựng bản đồ) thì tin trả lời còn xếp hàng, cho thêm một nhịp để đọc
      henHoi = setTimeout(() => { henHoi = setTimeout(() => { if (!nghe && cu === rot) cu(); }, 1000); }, 4000);
    }
    const deu = setInterval(hoi, 10000);
    const day = () => {
      if (xong || document.hidden) return;
      if (matLuc && ws.readyState > 1) { matLuc = Date.now(); clearTimeout(hen); mo(); } else hoi();
    };
    document.addEventListener("visibilitychange", day);
    addEventListener("online", day);
    addEventListener("pagehide", (e) => e.persisted || dong());
    mo();
    return { gui, dong };
  }

  const ten = () => ($("ten-toi")?.value || "").trim();
  // Nút gửi link mời, gắn vào dòng mã phòng.
  function moi(cho, tenGame, ma) {
    const nut = document.createElement("button"), link = `${location.origin}${location.pathname}?phong=${ma}`;
    nut.type = "button"; nut.className = "nut-moi"; nut.innerHTML = "<span>Gửi link mời</span><span>Mời</span>"; nut.setAttribute("aria-label", "Gửi link mời"); // màn thấp chỉ đủ chỗ cho chữ ngắn
    const chep = async () => { try { await navigator.clipboard.writeText(link); nut.textContent = "Đã chép link"; } catch { nut.textContent = "Đọc mã cho bạn bè nhé"; } };
    nut.onclick = async () => {
      if (!navigator.share) return chep();
      try { await navigator.share({ title: tenGame, text: `Vào chơi ${tenGame} với mình, mã phòng ${ma}`, url: link }); } catch (e) { if (e.name !== "AbortError") chep(); }
    };
    cho.append(nut);
  }
  // Gọi khi trang dựng xong: nhớ tên, và nếu mở từ link mời thì bày sẵn mã, chỉ còn bấm Vào phòng.
  function sanSang() {
    const o = $("ten-toi"), tham = new URLSearchParams(location.search), ma = tham.get("phong");
    o.value = (localStorage.getItem("name") || "").slice(0, 14);
    o.onchange = () => localStorage.setItem("name", ten());
    if (!ma) return;
    tham.delete("phong");
    history.replaceState(null, "", location.pathname + (tham.size ? "?" + tham : ""));
    if (!/^\d{6}$/.test(ma) || $("mo-mang").hidden) return;
    $("cm-ten").textContent = "Bạn được mời vào phòng";
    $("ma").value = ma;
    if (!$("choi-mang").open) $("choi-mang").showModal();
    $("choi-mang").classList.add("duoc-moi");
    $("choi-mang").addEventListener("close", () => { $("choi-mang").classList.remove("duoc-moi"); $("cm-ten").textContent = "Chơi cùng bạn"; }, { once: true });
    $("vao-phong").focus();
  }
  root.Phong = { noi, moi, sanSang };
})(window);
