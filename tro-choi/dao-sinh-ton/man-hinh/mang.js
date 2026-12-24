// Chơi cùng bạn, tối đa 8 người trên một đảo. Chủ phòng nuôi mọi con thú máy; ai chơi con nào thì máy người đó tính con ấy.
// Con do máy khác tính là "bóng": có c.xa (số hiệu người giữ, 0 là chủ phòng) và c.ma. Bóng chỉ đi theo tin nhận được.
// Đòn trúng bóng thì gửi sang máy giữ nó, bên đó mới trừ máu (trungDon trong con-vat.js).
// Tin: hi, ok (chào), p (con của khách), b (mọi người chơi), n (thú gần một khách), d (ra đòn), h (trúng đòn), k (hạ được), a (ăn xác), to (làm tổ), g (kêu gọi).
const Mang = (() => {
  const G = "dst",
    CO = { an: 1, nghi: 2, ngoi: 4, boi: 8, bay: 16, chet: 32, gam: 64, nhay: 128, non: 256, trai: 512, gay: 1024, lan: 2048, mau: 4096 };
  let kenh = null,
    net = null, // { id, host, ma, ok }
    nhipN = 0,
    nhipB = 0,
    luotN = 0;
  const bong = new Map(), // mã -> con
    ten = new Map(), // số hiệu -> tên, gồm cả mình
    nhan = new Map(), // số hiệu -> nhãn tên trên đầu
    anDo = new Map(), // mã xác -> số kg đã ăn chưa báo
    toRoi = new Map(), // khách đã xin tổ lúc nào
    keuRoi = new Map(); // khách đã kêu lúc nào
  const so = (v, a, b, m = 0) => (Number.isFinite(v) ? kep(v, a, b) : m),
    tron2 = (v) => Math.round(v * 100) / 100,
    tenToi = () => ($("ten-toi").value.trim() || "Bạn").slice(0, 14),
    laToi = (ma) => ma === "p" + net.id;
  const maCua = (c) => (c === tg.toi ? "p" + net.id : (c.ma ?? c.id));
  const timMa = (ma) => (laToi(ma) ? tg.toi : bong.get(ma) || (net.host && tg.con.find((c) => c.may && c.id === ma)) || null);

  // ---------- Gói và mở một con ----------
  function goi(c) {
    const f =
      (c.an ? CO.an : 0) |
      (c.nghi ? CO.nghi : 0) |
      (c.ngoi ? CO.ngoi : 0) |
      (c.boi ? CO.boi : 0) |
      (c.bay ? CO.bay : 0) |
      (c.chet ? CO.chet : 0) |
      (c.gamT > 0 ? CO.gam : 0) |
      (c.nhayV ? CO.nhay : 0) |
      (conNon(c) ? CO.non : 0) |
      (c.ngaTrai ? CO.trai : 0) |
      (c.gay > 0 ? CO.gay : 0) |
      (c.lan ? CO.lan : 0) |
      (c.chay > 0 ? CO.mau : 0);
    const ra = [maCua(c), c.loai, Math.round(c.lon * 1000) / 1000, tron2(c.x), tron2(c.y), tron2(c.z), tron2(c.goc), tron2(c.v)];
    ra.push(c.chet ? tron2(c.thit) : Math.round((c.mau / c.cs.mau) * 1000) / 1000, f);
    ra.push(c.dot || [], tron2(c.gia || 0), c.da || "goc", c.bun > 0 ? 1 : 0); // bản cũ chỉ đọc tới đột biến
    return ra;
  }
  function mo(s, xa) {
    if (!Array.isArray(s) || !Object.hasOwn(LOAI, s[1])) return null;
    const [ma, loai] = s,
      lon = so(s[2], 0, 1),
      x = so(s[3], -700, 700),
      y = so(s[4], -80, 200),
      z = so(s[5], -700, 700);
    let c = bong.get(ma);
    if (c && c.loai !== loai) {
      bo(ma);
      c = null;
    }
    if (!c) {
      c = themCon(loai, lon, x, z, { ma, xa, y, goc: so(s[6], -4, 4) });
      bong.set(ma, c);
    }
    const f = so(s[9], 0, 8191) | 0;
    c.lon = lon;
    c.dot = Array.isArray(s[10]) ? s[10].filter((d) => Object.hasOwn(DOT_BIEN, d)).slice(0, 5) : [];
    c.gia = so(s[11], 0, 1);
    c.bun = s[13] ? 90 : 0;
    const da = typeof s[12] === "string" && Object.hasOwn(MAU_DA, s[12]) ? s[12] : "goc";
    if (da !== (c.da || "goc")) nhuomCon(c, da);
    c.cs = Luat.chiSo(c);
    c.tin = { x, y, z, goc: so(s[6], -4, 4, c.goc), v: so(s[7], 0, 60), tuoi: 0 };
    c.an = f & CO.an ? 1 : 0;
    for (const k of ["nghi", "ngoi", "boi", "bay", "non", "lan"]) c[k] = !!(f & CO[k]);
    c.nhayV = f & CO.nhay ? 1 : 0;
    c.gay = f & CO.gay ? 1 : 0;
    c.chay = f & CO.mau ? 1 : 0;
    if (f & CO.gam) {
      if (c.gamT <= 0 && typeof ma === "string") Tieng3.keu(c, 0.9); // bạn bè vừa kêu
      c.gamT = Math.max(c.gamT, 0.25);
    }
    if (f & CO.chet) {
      if (!c.chet) {
        Object.assign(c, { chet: true, don: null, mau: 0, xac: 0, ngaTrai: !!(f & CO.trai) });
        Tieng3.keu(c, 0.6);
      }
      c.thit = Math.max(0, so(s[8], 0, 1e5) - (anDo.get(ma) || 0));
    } else {
      if (c.chet) c.chet = false; // người chơi sống lại bằng con cùng loài
      c.mau = so(s[8], 0, 1) * c.cs.mau;
    }
    return c;
  }
  function bo(ma) {
    const c = bong.get(ma);
    if (!c) return;
    bong.delete(ma);
    if (tg.dich === c) tg.dich = null;
    for (const b of tg.con.filter((b) => b.theo === c)) b.may?.riengTu ? boCon(b) : (b.theo = null);
    boCon(c);
  }
  // Mỗi khung hình: bóng lướt tới chỗ mới, đoán trước một chút theo tốc độ.
  function buocBong(c, dt) {
    const t = c.tin;
    c.cs = Luat.chiSo(c);
    c.trungT = Math.max(0, c.trungT - dt * 2.5);
    c.gamT = Math.max(0, c.gamT - dt);
    if (c.biQuan > 0) c.biQuan -= dt;
    if (c.bu && (c.bu.con -= dt) <= 0) c.bu = null;
    t.tuoi += dt;
    const doan = c.chet ? 0 : Math.min(t.tuoi, 0.35) * t.v,
      x = t.x + Math.sin(t.goc) * doan,
      z = t.z + Math.cos(t.goc) * doan,
      k = Math.hypot(x - c.x, z - c.z) > 18 ? 1 : Math.min(1, dt * 9),
      y0 = c.y,
      quay = goc_(t.goc - c.goc);
    c.x += (x - c.x) * k;
    c.z += (z - c.z) * k;
    c.goc = goc_(c.goc + quay * Math.min(1, dt * 9));
    c.xoay += (kep(quay * 5, -4, 4) - c.xoay) * Math.min(1, dt * 9);
    c.v += ((c.chet ? 0 : t.v) - c.v) * Math.min(1, dt * 8);
    const h = caoDat(c.x, c.z),
      tuDo = c.bay || c.boi || c.nhayV || c.chet;
    c.y += ((tuDo ? t.y : h) - c.y) * (k === 1 ? 1 : Math.min(1, dt * 12));
    c.vy = dt > 0 ? (c.y - y0) / dt : 0;
    c.sau = Math.max(0, -h);
    if (c.don && !c.chet) buocDon(c, dt);
    if (!c.chet && Math.random() < dt * 0.012 && xa2(c, tg.toi || camera.position) < 140) Tieng3.keu(c, 0.7);
  }

  // ---------- Gửi ----------
  const phat = (d, to) => kenh?.gui(net.host ? (to === undefined ? d : { ...d, to }) : d);
  // Gửi tới máy giữ con có số hiệu xa. Khách gửi qua chủ phòng, chủ phòng chuyển tiếp theo den.
  const toiMay = (xa, d) => (net.host ? phat(d, xa) : phat({ ...d, den: xa }));
  function trung(a, b, k, d) {
    const i = d.i ?? -1;
    toiMay(b.xa, {
      t: "h",
      a: maCua(a),
      b: maCua(b),
      i,
      x: k.x ?? 1,
      mau: k.mau || 0,
      l: (a.boi || a.sau > 0.3 ? 1 : 0) | (a.bay ? 2 : 0) | (d.rinh ? 4 : 0),
    });
  }
  function nhanTrung(m, tu) {
    const a = timMa(m.a),
      b = timMa(m.b);
    if (!a || !b || a === b || b.xa !== undefined || b.chet || !a.cs) return;
    if (tu !== undefined && a.xa !== tu) return; // khách chỉ được đánh bằng con của mình
    if (xa2(a, b) > 45) return;
    const i = [-1, 0, 1, 2].includes(m.i) ? m.i : -1,
      goc = i < 0 ? { ...DON_CHINH(a.L), sau: 0 } : a.L.ky[i];
    b.cs ||= Luat.chiSo(b);
    trungDon(
      a,
      b,
      { ...goc, x: so(m.x, 0, goc.x || 1, 1), mau: so(m.mau, 0, goc.mau || 0) },
      { rinh: !!(m.l & 4), tuXa: { nuoc: !!(m.l & 1), bay: !!(m.l & 2), rinh: !!(m.l & 4) } },
    );
  }
  function nhanDon(m, tu) {
    const c = bong.get(m.m);
    if (!c || c.chet || (tu !== undefined && c.xa !== tu) || ![-1, 0, 1, 2].includes(m.i)) return;
    c.don = null;
    c.choang = c.biQuan = 0;
    raDon(c, m.i);
  }

  // ---------- Nhận ----------
  function chung(m, tu) {
    // tin tới từ ai cũng xử lý như nhau. tu: số hiệu khách, chỉ có ở máy chủ phòng
    if (m.t === "d") nhanDon(m, tu);
    else if (m.t === "h") nhanTrung(m, tu);
    else if (m.t === "k" && tg.toi) {
      tg.toi.ha++;
      if (Object.hasOwn(LOAI, m.l)) baoHa(m.l);
    } else if (m.t === "a") {
      const c = timMa(m.b);
      if (c?.chet && c.xa === undefined) c.thit = Math.max(0, c.thit - so(m.kg, 0, 200));
    } else if (m.t === "g" && Object.hasOwn(TIENG, m.k ?? "")) {
      const c = laToi(m.m) ? tg.toi : bong.get(m.m);
      if (!c || c.chet) return;
      if (c !== tg.toi) banKeu(c, ten.get(c.xa) || "Bạn", m.k);
      else if (m.r && typeof m.r === "object") ketTieng(c, m.k, { ...m.r, n: so(m.r.n, 0, 99) | 0 });
    }
  }
  function nhanKhach(tu, m) {
    // máy chủ phòng nhận tin của khách
    if (m.t === "hi") {
      if (m.g !== G) return;
      const la = !ten.has(tu);
      ten.set(tu, String(m.ten || "Bạn").slice(0, 14));
      phat({ t: "ok", g: G }, tu);
      if (la) bao(`${ten.get(tu)} vào đảo`);
      return vePhong();
    }
    if (!ten.has(tu)) return;
    if (m.t === "p") {
      const s = Array.isArray(m.s) ? ["p" + tu, ...m.s.slice(1)] : null;
      if (!s || !mo(s, tu)) bo("p" + tu);
    } else if (m.t === "to") {
      const c = bong.get("p" + tu);
      if (c && !c.chet && performance.now() - (toRoi.get(tu) ?? -1e9) > 20000) {
        toRoi.set(tu, performance.now());
        for (const b of tg.con.filter((b) => b.theo === c && b.may?.riengTu)) boCon(b);
        thaConCai(2, c);
      }
    } else if (m.t === "g") {
      const c = bong.get("p" + tu);
      if (!c || c.chet || !Object.hasOwn(TIENG, m.k ?? "") || performance.now() - (keuRoi.get(tu) ?? -1e9) < 5000) return;
      keuRoi.set(tu, performance.now());
      const d = { t: "g", m: "p" + tu, k: m.k };
      phat({ ...d, r: thuNghe(c, m.k) }, tu);
      for (const id of ten.keys()) if (id !== tu && id !== net.id) phat(d, id);
      chung(d);
    } else if (["h", "k", "a"].includes(m.t) && Number.isInteger(m.den) && m.den !== 0) {
      if (ten.has(m.den) && (m.t !== "h" || m.a === "p" + tu)) phat(m, m.den);
    } else {
      chung(m, tu);
      if (m.t === "d" && m.m === "p" + tu) phat(m); // người ra đòn nhận lại tin của chính mình thì bỏ qua vì không có bóng của mình
    }
  }
  function nhanTin(m) {
    if (!net) return;
    if (net.host) {
      if (m.t === "from" && m.d && typeof m.d === "object") nhanKhach(m.id, m.d);
      if (m.t === "left" && ten.has(m.id)) {
        bao(`${ten.get(m.id)} đã rời đảo`);
        roi(m.id);
      }
      return;
    }
    if (m.t === "ok" && m.g === G) {
      if (!net.ok) vaoKhach();
    } else if (!net.ok) return;
    else if (m.t === "b" && Array.isArray(m.ds)) {
      const co = new Set([net.id]);
      for (const [id, t, s] of m.ds) {
        if (id === net.id || !Number.isInteger(id)) continue;
        co.add(id);
        if (!ten.has(id)) bao(`${String(t).slice(0, 14)} đang ở trên đảo`);
        if (ten.get(id) !== t) {
          ten.set(id, String(t).slice(0, 14));
          vePhong();
        }
        if (!s || !mo(["p" + id, ...s.slice(1)], id)) bo("p" + id);
      }
      for (const id of [...ten.keys()])
        if (!co.has(id)) {
          bao(`${ten.get(id)} đã rời đảo`);
          roi(id);
        }
      tg.gio = so(m.gio, 0, 24, tg.gio);
      tg.mua = so(m.mua, 0, 200);
      tg.muaSau = 999;
      if (Array.isArray(m.dc)) {
        const [x, z] = m.dc.map((v) => so(v, -500, 500)),
          con = so(m.dc[2], 0, DI_CU.lau);
        if (tg.diCu?.x === x && tg.diCu.z === z) tg.diCu.con = con;
        else doiDiCu(x, z, con);
      }
    } else if (m.t === "n" && Array.isArray(m.ds)) {
      const co = new Set();
      for (const s of m.ds) if (Number.isInteger(s?.[0]) && mo(s, 0)) co.add(s[0]);
      for (const ma of bong.keys()) if (typeof ma === "number" && !co.has(ma)) bo(ma);
    } else chung(m);
  }
  function roi(id) {
    ten.delete(id);
    bo("p" + id);
    nhan.get(id)?.remove();
    nhan.delete(id);
    vePhong();
  }

  // ---------- Vào, ra ----------
  const kim = () => tg.toi && (tg.toi.kim = net ? 1 : KhoDo.kim("loai", tg.toi.loai)); // chơi với người khác thì không nhân Ánh Kim
  function vaoKhach() {
    net.ok = true;
    for (const c of tg.con.filter((c) => c.may)) boCon(c);
    if (tg.toi?.to) Mang.lamTo();
    bao("Đã vào đảo của bạn bè", 4);
    vePhong();
  }
  function vao(ma) {
    if (kenh) return;
    const info = $("nv-phong");
    if (!window.NGOC_ROOM_SERVER) return void (info.textContent = "Chưa có máy chủ phòng.");
    info.textContent = "Đang kết nối máy chủ phòng…";
    kenh = Phong.noi({
      url: window.NGOC_ROOM_SERVER + "/loan-chien/ws",
      dau: ma ? { t: "join", code: ma } : { t: "create" },
      cho: (c) => (info.textContent = c),
      nhan: nhanTin,
      hong(chu) {
        kenh = null;
        ra(chu);
      },
      vao(m) {
        net = { id: m.id, host: m.host, ma: m.code, ok: m.host };
        ten.set(m.id, tenToi());
        kim();
        tg.dung = false;
        vePhong();
        if (m.host) return;
        const cua = net;
        let lan = 0;
        const chao = () => {
          if (net !== cua || net.ok) return;
          if (++lan > 3) return ra("Mã này không phải phòng Hòn Đảo Sinh Tồn.");
          phat({ t: "hi", g: G, ten: tenToi() });
          setTimeout(chao, 4000);
        };
        chao();
      },
    });
  }
  function ra(chu) {
    const k = kenh,
      khach = net && !net.host && net.ok;
    kenh = null;
    k?.dong();
    net = null;
    for (const ma of [...bong.keys()]) bo(ma);
    for (const e of nhan.values()) e.remove();
    for (const m of [ten, nhan, anDo, toRoi, keuRoi]) m.clear();
    kim();
    if (khach) {
      thaHet();
      if (tg.toi?.to && !tg.toi.chet) thaConCai(2);
    }
    vePhong();
    if (chu) {
      $("nv-phong").textContent = chu;
      bao(chu, 5);
    }
  }

  // ---------- Mỗi khung hình ----------
  const TAM_GUI = 250; // thú trong khoảng này quanh khách mới gửi
  function buoc(dt) {
    if (!net?.ok) return;
    for (const c of bong.values()) buocBong(c, dt);
    const toi = tg.toi && tg.toi.cs ? goi(tg.toi) : null;
    if ((nhipB += dt) > 0.12) {
      nhipB = 0;
      if (net.host) {
        if (ten.size > 1) {
          const ds = [...ten].map(([id, t]) => {
            const c = bong.get("p" + id);
            return [id, t, id === net.id ? toi : c ? goi(c) : null];
          });
          phat({ t: "b", ds, gio: tron2(tg.gio), mua: tron2(tg.mua), dc: tg.diCu && [tg.diCu.x, tg.diCu.z, Math.round(tg.diCu.con)] });
        }
      } else phat({ t: "p", s: toi });
      for (const [ma, kg] of anDo) {
        const c = bong.get(ma);
        if (c && kg > 0) toiMay(c.xa, { t: "a", b: ma, kg: tron2(kg) });
        anDo.delete(ma);
      }
    }
    // thú: lần lượt từng khách, cả thảy không quá 24 tin mỗi giây
    const khach = [...ten.keys()].filter((id) => id !== net.id);
    if (net.host && khach.length && (nhipN += dt) > Math.max(1 / 24, 0.18 / khach.length)) {
      nhipN = 0;
      const id = khach[(luotN = (luotN + 1) % khach.length)],
        o = bong.get("p" + id) || { x: CHO_DUNG[0], z: CHO_DUNG[1] };
      phat({ t: "n", ds: tg.con.filter((c) => c.may && c.cs && xa2(c, o) < TAM_GUI).map(goi) }, id);
    }
  }
  const vTen = new T.Vector3();
  function veTen() {
    for (const [id, t] of ten) {
      if (id === net?.id) continue;
      let e = nhan.get(id);
      if (!e) {
        e = document.createElement("div");
        e.className = "ten-ban";
        $("mui").append(e);
        nhan.set(id, e);
      }
      const c = bong.get("p" + id),
        xa = c && tg.toi ? xa2(c, tg.toi) : 1e9;
      if (c) vTen.set(c.x, c.y + c.L.kt[4] * c.cs.co + 0.5, c.z).project(camera);
      e.hidden = !c || c.chet || xa > 160 || vTen.z > 1 || tg.che !== "choi" || !!c.bu?.an || c.lan;
      if (e.hidden) continue;
      const chu = xa > 25 ? `${t} · ${Math.round(xa)} m` : t;
      if (e.textContent !== chu) e.textContent = chu;
      e.style.transform = `translate(${((vTen.x + 1) / 2) * innerWidth}px, ${((1 - vTen.y) / 2) * innerHeight}px) translate(-50%, -100%)`;
    }
  }

  // ---------- Hộp Chơi cùng bạn ----------
  function vePhong() {
    const h = $("trong-phong");
    $("ngoai-phong").hidden = !!net;
    h.hidden = !net;
    $("cd-mang").textContent = net ? `Phòng ${net.ma}, ${ten.size} người` : "Chơi cùng bạn";
    if (!net) return;
    $("nv-phong").textContent = net.host
      ? "Phòng đã mở. Gửi link cho bạn bè, ai vào lúc nào cũng được. Bạn là chủ phòng nên hãy để trang này mở."
      : net.ok
        ? "Đã vào đảo của bạn bè. Chọn loài rồi nở từ trứng, bạn sẽ ở gần họ."
        : "Đang vào đảo…";
    h.innerHTML = '<p>Mã phòng <b></b></p><div class="hang"></div><ul></ul><button type="button">Rời phòng</button>';
    h.querySelector("b").textContent = net.ma;
    Phong.moi(h.querySelector(".hang"), "Hòn Đảo Sinh Tồn", net.ma);
    for (const [id, t] of ten) {
      const l = document.createElement("li");
      l.textContent = t + (id === net.id ? " (bạn)" : "") + (id === 0 ? ", chủ phòng" : "");
      h.querySelector("ul").append(l);
    }
    h.lastChild.onclick = () => ra("Bạn đã rời phòng.");
  }
  $("mo-mang").onclick = $("cd-mang").onclick = () => {
    if ($("cai-dat").open) $("cai-dat").close();
    moBang("choi-mang");
  };
  $("tao").onclick = () => vao("");
  $("vao-phong").onclick = () => {
    const m = $("ma").value.trim();
    if (/^\d{6}$/.test(m)) vao(m);
    else $("nv-phong").textContent = "Mã phòng gồm 6 chữ số.";
  };
  return {
    get co() {
      return !!net;
    },
    get khach() {
      return !!net && !net.host;
    },
    ten,
    bong,
    buoc,
    veTen,
    trung,
    // con của máy này vừa ra đòn
    don(c, i) {
      if (net?.ok && c.xa === undefined && ten.size > 1 && (c === tg.toi || net.host)) phat({ t: "d", m: maCua(c), i });
    },
    keu: (k) => net?.ok && phat(net.host ? { t: "g", m: "p" + net.id, k } : { t: "g", k }),
    ha: (ai, c) => typeof ai.ma === "string" && toiMay(ai.xa, { t: "k", l: c.loai }),
    an: (c, kg) => c.xa !== undefined && anDo.set(c.ma, (anDo.get(c.ma) || 0) + kg),
    lamTo: () => setTimeout(() => net?.ok && phat({ t: "to" }), 1500), // chờ chủ phòng nhận được con mới đã
    // một bạn đang sống trên đảo, để con mới nở ở gần
    banGan: () => [...bong.values()].find((c) => typeof c.ma === "string" && !c.chet && !c.bay && c.sau <= 0),
  };
})();
