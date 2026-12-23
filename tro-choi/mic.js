// Mic nói với đồng đội khi chơi online. Tiếng đi thẳng từ máy này sang máy kia (WebRTC); phòng chơi chỉ chuyển giúp lời chào nối máy.
// Mỗi người đang nói mở một đường một chiều tới từng đồng đội, nên bật tắt mic không ảnh hưởng tiếng của người khác.
// Trang đặt nút [data-mic] ở đâu cũng được: nút tự hiện khi vào phòng.
(function (root) {
  // Loạn chiến, Chiến sĩ: khách không gửi thẳng cho nhau được nên chủ phòng chuyển hộ, và chỉ chuyển giữa người cùng phe.
  // Trả về hàm nhận mọi tin của phòng, trả true nếu tin đó là của mic.
  function quaChu({ id, host, doi, gui, ds, nhan, ten = "" }) {
    let bang = []; // khách giữ: danh sách phe chủ phòng gửi lần cuối
    const phe = new Map([[0, doi]]), tenDs = new Map([[0, ten]]); // chủ phòng giữ: người chơi → phe, tên; tên gửi cho mọi người cùng thấy
    const chia = () => { gui({ t: "mic-ds", ds: [...phe].map(([i, p]) => [i, p, tenDs.get(i)]) }); ds([...phe].filter(([i, p]) => i !== 0 && p === doi).map(([i]) => i)); };
    return {
      bang: () => (host ? [...phe] : bang).map(([i, p]) => [i, p]), // ai đang ở phe nào
      xep(moi) { for (const [i, p] of moi) if (phe.has(i)) phe.set(i, p); doi = phe.get(0); chia(); }, // chủ phòng chia lại phe
      ten: (i) => tenDs.get(i) || (i === 0 ? "Chủ phòng" : `Người chơi ${i}`),
      gui: (to, d) => gui(host ? { t: "mic", to, tu: 0, d } : { t: "mic", to, d }),
      tin(m) {
        if (!host) {
          if (m.t === "mic-ds" && Array.isArray(m.ds)) { bang = m.ds; for (const [i, , t] of m.ds) tenDs.set(i, String(t || "")); const minh = m.ds.find(([i]) => i === id)?.[1]; ds(m.ds.filter(([i, p]) => i !== id && p === minh).map(([i]) => i)); return true; }
          if (m.t === "mic") { nhan(m.tu, m.d); return true; }
          return false;
        }
        if (m.t === "peer") { phe.set(m.id, m.team); tenDs.set(m.id, m.name); chia(); }
        if (m.t === "ve") chia(); // khách vừa vào lại có thể đã lỡ danh sách
        if (m.t === "left") { phe.delete(m.id); chia(); }
        if (m.t !== "from" || m.d?.t !== "mic") return false;
        const { to, d } = m.d;
        if (to !== m.id && phe.has(to) && phe.get(to) === phe.get(m.id)) { if (to === 0) nhan(m.id, d); else gui({ t: "mic", to, tu: m.id, d }); }
        return true;
      },
    };
  }
  if (typeof module !== "undefined") { module.exports = { quaChu }; return; }

  // shortcut: chỉ dùng STUN, hai mạng cùng chặn nối thẳng thì không nghe được nhau; khi nhiều người gặp thì thêm máy chủ TURN.
  const ICE = { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }] };
  const VE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2.5" width="6" height="11.5" rx="3" fill="currentColor"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5M8.5 21.5h7"/><path class="gach" d="M4 3l16 18" stroke-width="2.6"/></svg>';
  const ra = new Map(), vao = new Map(); // người chơi → đường tiếng: ra = mình nói cho họ, vao = họ nói cho mình
  let phong = null, ban = [], tieng = null, bat = false, cho = false, baoT = 0, noi = null;

  const o = () => { if (!noi) { noi = document.createElement("div"); noi.id = "mic-noi"; noi.setAttribute("role", "status"); document.body.append(noi); } return noi; };
  function bao(chu) { o().textContent = chu; baoT = Date.now() + 5000; }
  function ve() {
    for (const b of document.querySelectorAll("[data-mic]")) {
      if (!b.querySelector("svg")) b.insertAdjacentHTML("afterbegin", VE);
      b.hidden = !phong; b.setAttribute("aria-pressed", String(bat)); b.disabled = cho;
      b.setAttribute("aria-label", bat ? "Tắt mic" : "Bật mic"); b.title = (bat ? "Tắt mic" : "Bật mic nói với đồng đội") + (phong?.phim ? " (B)" : "");
      const chu = b.querySelector("span"); if (chu) chu.textContent = bat ? "Tắt mic" : "Bật mic";
    }
  }
  const dong = (kho, id) => { const p = kho.get(id); if (!p) return; kho.delete(id); p.pc.onconnectionstatechange = null; p.pc.close(); if (p.loa) p.loa.srcObject = null; };
  function mo(kho, id) {
    dong(kho, id);
    const p = { pc: new RTCPeerConnection(ICE), viec: Promise.resolve(), loa: null };
    p.pc.onicecandidate = (e) => e.candidate && phong.gui(id, { k: "ice", ra: kho === ra, c: e.candidate });
    kho.set(id, p);
    return p;
  }
  const lam = (p, viec) => { p.viec = p.viec.then(viec).catch((e) => p.pc.signalingState !== "closed" && console.warn("mic", e)); }; // các bước của một đường chạy lần lượt
  function goi(id, lan = 0) {
    const p = mo(ra, id), { pc } = p;
    p.loaRa = pc.addTransceiver(bat ? tieng : "audio", { direction: "sendonly" }).sender;
    const hong = () => {
      if (ra.get(id) !== p) return;
      dong(ra, id);
      if (lan < 1) setTimeout(() => bat && ban.includes(id) && !ra.has(id) && goi(id, lan + 1), 2000);
      else bao(`Không nối được tiếng với ${phong.ten(id)}. Thử đổi Wi-Fi hoặc 4G.`);
    };
    pc.onconnectionstatechange = () => { if (pc.connectionState === "connected") lan = 0; if (pc.connectionState === "failed") hong(); };
    setTimeout(() => ["new", "connecting"].includes(pc.connectionState) && hong(), 8000); // lời chào bị rơi giữa đường thì gọi lại
    lam(p, async () => { await pc.setLocalDescription(); phong.gui(id, { k: "moi", s: pc.localDescription.sdp }); });
  }
  const noiHet = () => { if (bat) for (const id of ban) if (!ra.has(id)) goi(id); };
  function nhan(tu, d) {
    if (!phong || !d || !ban.includes(tu)) return;
    if (d.k === "moi") {
      const p = mo(vao, tu), { pc } = p;
      pc.ontrack = (e) => {
        p.loa = new Audio(); p.loa.srcObject = new MediaStream([e.track]);
        const phat = () => p.loa.play().catch(() => addEventListener("pointerdown", phat, { once: true })); phat(); // trình duyệt đòi chạm vào trang trước khi phát tiếng
      };
      lam(p, async () => { await pc.setRemoteDescription({ type: "offer", sdp: d.s }); await pc.setLocalDescription(); phong.gui(tu, { k: "tra", s: pc.localDescription.sdp }); });
    } else if (d.k === "tra") { const p = ra.get(tu); if (p) lam(p, () => p.pc.setRemoteDescription({ type: "answer", sdp: d.s })); }
    else if (d.k === "ice") { const p = (d.ra ? vao : ra).get(tu); if (p) lam(p, () => p.pc.addIceCandidate(d.c)); }
  }
  function ds(ids, lai) { // danh sách đồng đội mới; lai: số thứ tự người chơi đã đổi, phải nối lại từ đầu
    ban = ids;
    for (const kho of [ra, vao]) for (const id of [...kho.keys()]) if (lai || !ban.includes(id)) dong(kho, id);
    noiHet();
  }
  function tat() { bat = false; tieng?.stop(); tieng = null; for (const p of ra.values()) p.loaRa.replaceTrack(null); ve(); }
  async function bam() {
    if (cho || !phong) return;
    if (bat) { tat(); bao("Đã tắt mic"); return; }
    if (!navigator.mediaDevices?.getUserMedia || !root.RTCPeerConnection) return bao("Trình duyệt này không dùng được mic. Mở trang bằng Chrome hoặc Safari nhé.");
    cho = true; ve();
    try {
      const q = await navigator.permissions?.query({ name: "microphone" }).catch(() => null);
      if (q?.state === "prompt") document.exitPointerLock?.(); // thả chuột ra để bấm được bảng xin quyền
      tieng = (await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })).getAudioTracks()[0];
      tieng.onended = () => { tat(); bao("Mic bị ngắt"); };
      bat = true;
      for (const p of ra.values()) p.loaRa.replaceTrack(tieng);
      noiHet();
      bao(ban.length ? "Mic đang bật, đồng đội nghe được bạn" : "Mic đang bật. Chưa có đồng đội trong phòng");
    } catch (e) {
      bao(e.name === "NotAllowedError" ? "Mic đang bị chặn. Bấm biểu tượng cạnh địa chỉ web, cho phép Micrô rồi bấm lại." : e.name === "NotFoundError" ? "Máy này không có mic." : "Không mở được mic. Có thể ứng dụng khác đang dùng.");
    }
    cho = false; ve();
  }
  document.addEventListener("click", (e) => { if (e.target.closest?.("[data-mic]")) { bam(); e.target.closest("[data-mic]").blur(); } });
  addEventListener("keydown", (e) => { if (phong?.phim && e.code === "KeyB" && !e.repeat && !e.target.closest?.("input, textarea, select")) bam(); });
  async function doTieng(p) { // năng lượng tiếng cộng dồn: lấy mẫu âm lượng tức thời thì hụt tiếng ngắn
    for (const x of (await p.pc.getStats()).values()) if (x.type === "inbound-rtp") { if (x.totalAudioEnergy - (p.nangLuong ?? 0) > 2e-4) p.noiLuc = Date.now(); p.nangLuong = x.totalAudioEnergy; }
  }
  setInterval(async () => { // ai đang nói
    if (!vao.size && !noi) return;
    await Promise.all([...vao.values()].map(doTieng));
    if (Date.now() < baoT) return;
    const ai = [...vao].filter(([, p]) => Date.now() - p.noiLuc < 800).map(([id]) => phong.ten(id));
    if (noi || ai.length) o().textContent = ai.length ? "🔊 " + ai.join(", ") : "";
  }, 250);

  // p: { gui(id, d): gửi lời chào nối máy, ten(id), phim: dùng phím B }
  const vaoPhong = (p) => { phong = p; ve(); };
  root.Mic = {
    vaoPhong, ds, nhan, ra, vao,
    // Phòng kiểu Loạn chiến, Chiến sĩ. gui(m): gửi tin vào phòng. Trả về { tin: hàm lọc tin, ten(id) }.
    phongChu({ id, host, doi, gui, ten }) {
      const k = quaChu({ id, host, doi, gui, ds, nhan, ten });
      vaoPhong({ gui: k.gui, ten: k.ten, phim: true });
      return k;
    },
  };
  ve();
})(typeof window === "undefined" ? globalThis : window);
