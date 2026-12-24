// Đấu hai máy: mỗi máy tự chạy luật, chỉ gửi nhau nút bấm. Chạy được trong Node.
// Bên kia chưa gửi tới thì đoán là họ vẫn giữ nút cũ. Nút thật tới mà khác thì tính lại từ khung chắc chắn gần nhất.
((root) => {
  const LD = typeof module === "object" ? require("./luat.js") : root.LD;
  const TRE = 3, // nút của mình có hiệu lực sau 3 khung (1/20 giây): bớt phải tính lại bên kia
    DOAN = 24, // đoán tối đa 24 khung, quá thì đứng chờ bạn
    NHIP_BAM = 120, // mỗi 120 khung so dấu một lần, lệch là hai máy chạy khác luật
    MOI_NUT = Object.values(LD.N).reduce((a, b) => a | b, 0);
  const chep = (st) => JSON.parse(JSON.stringify(st));
  const dau = (st) => st.ng.map((f) => [f.x, f.y, f.mau, f.khi].map((x) => Math.round(x * 1000)).join()).join("|");

  // toi: mình là võ sĩ 0 hay 1
  function tao(st, toi) {
    let chac = st, // trạng thái đã có đủ nút của cả hai
      khungChac = 0,
      khung = 0,
      hien = st,
      biet = 0, // bên kia đã nhận được bao nhiêu khung nút của mình
      xa = 0, // bên kia đang chạy trước nút của mình bao nhiêu khung
      nhin = 0,
      dauToi = null,
      dauBan = null,
      lech = false,
      cho = 0;
    const minh = Array(TRE).fill(0),
      ban = Array(TRE).fill(0),
      dauCu = new Map(),
      daBao = new Map(); // khung -> các sự kiện đã diễn, để tính lại không kêu hai lần
    const chay = (s, k, b, that, ra) => {
      const nut = toi ? [b, minh[k]] : [minh[k], b];
      for (const e of LD.buoc(s, ...nut)) {
        // hết hiệp, vào hiệp thì chờ chắc chắn mới báo
        if (!that && (e.l === "het" || e.l === "batdau")) continue;
        const ma = `${e.l}|${e.i}|${e.k}`,
          co = daBao.get(k) || daBao.set(k, new Set()).get(k);
        if (co.has(ma)) continue;
        co.add(ma);
        ra?.(e);
      }
    };
    const soDau = () => {
      if (dauBan && dauCu.has(dauBan[0]) && dauCu.get(dauBan[0]) !== dauBan[1]) lech = true;
    };
    return {
      get st() {
        return hien;
      },
      get xong() {
        return chac.pha === "xong";
      },
      get lech() {
        return lech;
      },
      get cho() {
        return cho;
      }, // đã đứng chờ mấy khung liền
      // Một nhịp 1/60 giây. b: nút đang giữ. ra(e): diễn sự kiện.
      buoc(b, ra) {
        const truoc = khung - ban.length;
        if (truoc >= DOAN) cho++;
        else {
          cho = 0;
          // máy mình chạy sớm hơn bạn thì thỉnh thoảng nhường một khung
          if (!(truoc - xa > 2 && ++nhin % 6 === 0)) {
            minh.push(b & MOI_NUT);
            khung++;
          }
        }
        const toiDau = Math.min(khung, ban.length);
        while (khungChac < toiDau && chac.pha !== "xong") {
          chay(chac, khungChac, ban[khungChac], true, ra);
          daBao.delete(khungChac++);
          if (khungChac % NHIP_BAM === 0) dauCu.set(...(dauToi = [khungChac, dau(chac)]));
        }
        soDau();
        hien = chep(chac);
        const cu = ban.at(-1) & ~(LD.N.nhay | LD.N.tuyet | LD.N.tro | LD.N.luot | LD.N.hien); // nút bấm một phát thì đừng đoán là giữ
        for (let k = khungChac; k < khung && hien.pha !== "xong"; k++) chay(hien, k, ban[k] ?? cu, false, ra);
      },
      // Tin gửi đi: mọi nút bạn chưa báo là đã nhận, nên rớt mạng rồi vào lại cũng tự đủ.
      goi: () => ({ t: "n", f: biet, b: minh.slice(biet), k: ban.length, a: khung - ban.length, h: dauToi }),
      nhan(m) {
        if (!Number.isInteger(m.f) || m.f < 0 || !Array.isArray(m.b) || m.b.length > 4000) return;
        m.b.forEach((x, i) => {
          if (m.f + i === ban.length && Number.isInteger(x)) ban.push(x & MOI_NUT);
        });
        if (Number.isInteger(m.k) && m.k <= minh.length) biet = Math.max(biet, m.k);
        if (Number.isFinite(m.a)) xa = m.a;
        if (Array.isArray(m.h)) dauBan = m.h;
        soDau();
      },
      get conNo() {
        return biet < minh.length;
      },
    };
  }
  const api = { tao, DOAN };
  if (typeof module === "object") module.exports = api;
  else root.DongBo = api;
})(globalThis);
