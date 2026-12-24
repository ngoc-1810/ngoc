// Bắc Nam Truyền Kỳ: chơi chung.

// Rủ: gửi lời mời, chờ trả lời. Trả về danh sách người nhận lời, hoặc null nếu huỷ.
function ru(tin, ten, ai = [...phong.nguoi.keys()]) {
  return new Promise((xong) => {
    const nhan = [],
      tra = new Set();
    let di = false;
    moiCho = {
      tin,
      nhan(id, d) {
        if (!ai.includes(id) || tra.has(id)) return;
        tra.add(id);
        if (d.k === "theo" && nhan.length < 4)
          nhan.push({
            id,
            ten: (phong.nguoi.get(id)?.ten || "Bạn").slice(0, 14),
            n: KH.chuanNguoi(d.n),
            doi: (Array.isArray(d.doi) ? d.doi : [{}]).slice(0, 5).map(KH.chuanNguoi),
            d: KH.chuanDo(d.d),
            tp: co(D.TRAN, d.tp) ? d.tp : "tudo",
          });
        if (tra.size >= ai.length) {
          di = true;
          dongBang();
        } else NhapVai.veLai();
      },
    };
    for (const id of ai) phong.gui(id, tin);
    const het = setTimeout(() => {
      di = true;
      dongBang();
    }, 25000);
    bang(
      ten,
      (h) => {
        h.innerHTML = `<p class="ghi-chu">Đang chờ mọi người trả lời. Ai nhận lời thì hiện ở đây.</p><ul>${ai.map((id) => `<li>${an(phong.nguoi.get(id)?.ten || "Bạn")}: ${nhan.some((x) => x.id === id) ? "<b>sẵn sàng</b>" : tra.has(id) ? "đang bận" : "đang hỏi…"}</li>`).join("")}</ul><div class="hang"><button class="chinh" type="button">Vào luôn</button><button class="phu" type="button" data-dong>Huỷ</button></div>`;
        h.querySelector(".chinh").onclick = () => {
          di = true;
          dongBang();
        };
      },
      {
        dong() {
          clearTimeout(het);
          moiCho = null;
          for (const id of ai) if (!di || !nhan.some((x) => x.id === id)) phong?.gui(id, { k: "khong" });
          xong(di ? nhan.filter((x) => phong.nguoi.has(x.id)) : null);
        },
      },
    );
  });
}
async function rieng(id, d) {
  const o = phong.nguoi.get(id);
  if (!o || !d || typeof d !== "object") return;
  d = JSON.parse(JSON.stringify(d).replace(/[<>]/g, "")); // chữ của máy khác có thể đi vào innerHTML
  if (d.k === "ru") {
    if (ban || NhapVai.dangThoai() || oCho !== null || document.body.classList.contains("o-dau")) return phong.gui(id, { k: "ban" });
    const pb = d.loai === "pb" && D.PHUBAN[d.i],
      th = d.loai === "thanh" && co(D.THANH, d.ma);
    const qc = d.loai === "qc" && co(D.CU_DIEM, d.ma) && D.NUOC[d.nuoc];
    if (!pb && !th && !qc && d.loai !== "pvp") return;
    dongBang();
    if ($("choi-mang").open) $("choi-mang").close();
    dk.tha();
    oCho = id;
    const c = await thoai(
      o.ten,
      pb
        ? `Đi phụ bản ${pb.ten} (${MUC[d.muc] || MUC[0]}) cùng mình nhé!`
        : th
          ? `Cùng bang mình ${d.vay ? "giữ" : "đánh"} thành ${V[d.ma].ten} nhé! Ai cũng tính cấp 100, đồ Vô Song +16.`
          : qc
            ? `Quốc chiến! Cùng ${qc[0]} ${d.vay ? "giữ" : "đánh"} ${D.CU_DIEM[d.ma][0]} nhé! Ai cũng tính cấp 100, đồ Vô Song +16.`
            : "Tỷ thí với mình một trận nhé! Hai bên đều cấp 100, đồ Vô Song +16.",
      { chon: ["Đi thôi!", "Để sau"] },
    );
    if (oCho !== id) return;
    if (c) oCho = null;
    else
      setTimeout(() => {
        if (oCho === id && !tran) oCho = null;
      }, 40000);
    phong.gui(id, c === 0 ? { k: "theo", n: G.doi[0], doi: pb ? undefined : G.doi, d: G.do, tp: G.tp } : { k: "ban" });
    return;
  }
  if (d.k === "theo" || d.k === "ban") return moiCho?.nhan(id, d);
  if (d.k === "khong") {
    if (oCho === id && !tran) {
      oCho = null;
      if (NhapVai.dangThoai()) NhapVai.huyThoai();
      bao(`${o.ten} đã đi trước hoặc huỷ lời mời.`);
    }
    return;
  }
  if (d.k === "bd") {
    if (oCho !== id || tran) return;
    oCho = null;
    const r = await theo(id, d);
    if (!r) return;
    if (Array.isArray(r.s.pb) && D.PHUBAN[r.s.pb[0]] && [0, 1, 2].includes(r.s.pb[1])) await xongPhuBan(r.s, r.thang);
    else if (Array.isArray(r.s.thanh) && co(D.THANH, r.s.thanh[0])) await xongThanh(r.s, r.thang, false);
    else if (r.s.qc === 1) {
      quanCong(r.thang ? 25 : 8);
      await veBanDo();
    } else {
      if (r.thang) G.thang++;
      bao(r.thang ? `Bạn đã thắng ${o.ten}!` : `${o.ten} đã thắng.`, r.thang ? "vui" : "");
      await veBanDo();
    }
    return;
  }
  if (!tran) return;
  if (tran.chu) {
    if (d.k === "lenh" && d.lan === tran.s.lan && tran.thieu.has(id)) {
      for (const u of tran.s.u) if (u.chu === id && d.l?.[u.id]) tran.lenh[u.id] = { ch: d.l[u.id].ch, m: d.l[u.id].m };
      tran.thieu.delete(id);
      tran.du();
    }
    if (d.k === "xin" && tran.ban_.includes(id)) phong.gui(id, { k: "sk", kb: [], s: tran.s });
    if (d.k === "roi") boNguoi(id);
  } else if (tran.chuTran === id) {
    if (d.k === "sk") {
      tran.hang.push(d);
      tran.tin?.();
      DAU.dang?.huy?.();
    }
    if (d.k === "thoi") {
      bao(`${o.ten} đã rời trận.`);
      thoiTheo();
    }
  }
}
function boNguoi(id) {
  if (!tran?.chu || !tran.ban_.includes(id)) return;
  tran.ban_ = tran.ban_.filter((x) => x !== id);
  for (const u of tran.s.u) if (u.chu === id) u.chu = null;
  tran.thieu.delete(id);
  tran.du?.();
  bao("Máy đánh thay người vừa rời trận.");
}
const thoiTheo = () => {
  if (!tran || tran.chu) return;
  tran.thoat = true;
  tran.tin?.();
  DAU.dang?.huy?.();
};
const macBan = (o) => {
  const [vk, ao, canh, sang, y, nh] = Array.isArray(o.m) ? o.m : [];
  return KH.chuanDo(
    Object.fromEntries(
      Object.keys(D.O).map((k) => [k, { b: k === "vukhi" ? vk : k === "canh" ? canh : ao, p: 5, c: sang ? 16 : 0, y, nh }]),
    ),
  );
};
const dangTao = new Set();
function nguoiMoi(id, o) {
  const e = [...tg.vat].find((e) => e.id === id),
    nv = D.NV.includes(o.nv) ? o.nv : D.NV[0],
    p = co(D.PHAI, o.p) ? o.p : "kiem",
    cung = o.vg === G.vung,
    nhan = tenHieu(o.hieu) ? `${o.ten} · ${tenHieu(o.hieu)}` : o.ten;
  if (e && (!cung || e.mo !== nv)) tg.bo(e);
  if (!cung || !tg.ta) return;
  const mac = JSON.stringify([p, o.m]);
  if (e && e.mo === nv) {
    e.toi = [o.x, o.z];
    if (e.nhan !== nhan) tg.nhan(e, (e.nhan = nhan));
    if (e.mac !== mac) {
      e.mac = mac;
      e.p = p;
      KHTran.mac(e.m, p, macBan(o));
    }
    return;
  }
  if (dangTao.has(id)) return;
  dangTao.add(id);
  tg.them({ mo: nv, ao: p, p, cao: 1.25, x: o.x, z: o.z, id, noi: "ban", ten: o.ten, nhan, lop: "ban" }).then((x) => {
    dangTao.delete(id);
    if (x) {
      x.mac = mac;
      KHTran.mac(x.m, p, macBan(o));
    }
  });
}
function nguoiDi(id) {
  for (const e of [...tg.vat]) if (e.id === id) tg.bo(e);
  if (oCho === id) oCho = null;
  boNguoi(id);
  if (tran && !tran.chu && tran.chuTran === id) thoiTheo();
  moiCho?.nhan(id, { k: "ban" });
}
phong = NhapVai.phong({
  g: "kh",
  tenGame: "Bắc Nam Truyền Kỳ",
  rieng,
  chat: NhapVai.chat,
  moi: nguoiMoi,
  di: nguoiDi,
  doi: () =>
    NhapVai.vePhong(phong, V, (m) => {
      if (!ban) batDau().then(() => sang(m.vg, m.x, m.z));
    }),
  toi: () => ({
    vg: G.vung,
    x: +(tg.ta?.x || 0).toFixed(2),
    z: +(tg.ta?.z || 0).toFixed(2),
    nv: G.doi[0].nv,
    p: G.doi[0].p,
    hieu: hieuTa(),
    m: [G.do.vukhi.b, G.do.ao.b, G.do.canh.b, Object.values(G.do).every((x) => x.c >= 10) ? 1 : 0, G.do.thoitrang.y, G.do.thoitrang.nh],
  }),
});
NhapVai.nutPhong(phong);
async function voiBan(id) {
  const o = phong.nguoi.get(id);
  if (!o) return;
  const c = await thoai(o.ten, "Muốn làm gì cùng bạn này?", { chon: ["Tỷ thí", "Rủ đi phụ bản", "Thôi"] });
  if (c === 0) tyThi(id);
  if (c === 1) moThuThach("pb");
}
