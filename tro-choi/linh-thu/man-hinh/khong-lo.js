// Linh Thú: linh thú khổng lồ.

// Mỗi ngày một con. Trong phòng thì mỗi người đánh trận của mình, sát thương cộng chung vào một thanh máu.
const CUOI = LT.DS.filter((l) => !LT.L(l).tien),
  trumNay = () => LTV.trumNgay(NhapVai.homNay(), CUOI),
  tenKL = (l) => `${LT.L(l).ten} khổng lồ`,
  soVn = (n) => n.toLocaleString("vi");
const KIET = "Đội bạn đã kiệt sức";
let kl = null,
  klCho = null,
  klMoi = null; // kl: trận đang đánh; klCho: đã nhận lời, chờ bắt đầu; klMoi: mình đang rủ
function moKhongLo() {
  const l = trumNay(),
    i = LT.L(l),
    xong = G.kl === NhapVai.homNay(),
    khac = Object.keys(LT.HE).filter((a) => LT.heSo(a, i.he) > 1),
    ban = phong?.nguoi.size || 0;
  bang("Linh thú khổng lồ", (h) => {
    h.innerHTML = `<div class="ct"><div class="ct-hinh"><img src="${anh(l)}" alt=""><b>${an(tenKL(l))}</b><span>${i.he.map(chip).join("")}</span></div><div><p>${xong ? "Hôm nay bạn đã hạ nó và nhận quà rồi. Đánh lại vẫn có kinh nghiệm." : `Hạ nó lần đầu trong ngày thì được tặng một <b>${an(i.ten)} ✦ màu hiếm</b> cấp 50.`}</p><div class="hang"></div><p class="ghi-chu">Sợ hệ: ${khac.map(chip).join(" ")}</p><ul class="ghi-chu"><li>Cả đội được tính cấp 50, nên người mới cũng đánh được.</li><li>Nó không ngủ, không tê, không dính độc. Còn nửa máu thì nổi giận, đánh đau hơn.</li><li>Rủ bạn trong phòng thì mọi người cùng rút chung một thanh máu, ai ra đòn lúc nào cũng được.</li></ul><p class="ghi-chu">Mỗi ngày một con khác. Bạn đã hạ ${G.klSo} con khổng lồ.</p></div></div>`;
    const nut = (chu, lam, lop) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = lop;
      b.textContent = chu;
      b.onclick = lam;
      h.querySelector(".hang").append(b);
    };
    if (!G.doi.length)
      return nut(
        "Nhận linh thú trước đã",
        () => {
          dongBang();
          moDoi("free");
        },
        "chinh",
      );
    nut(
      "Đánh một mình",
      () => {
        dongBang();
        danhKL(l, [], 1, "");
      },
      "chinh",
    );
    nut(
      ban ? `Rủ cả phòng (${ban} bạn)` : "Rủ bạn bè",
      () => {
        dongBang();
        if (ban) ruKL(l);
        else $("choi-mang").showModal();
      },
      ban ? "chinh" : "phu",
    );
  });
}
function ruKL(l) {
  const ai = [...phong.nguoi.keys()],
    tra = new Map(),
    ma = Math.random().toString(36).slice(2, 10);
  let di = false;
  const het = setTimeout(() => {
      di = true;
      dongBang();
    }, 25000),
    theo = () => ai.filter((id) => tra.get(id) && phong.nguoi.has(id));
  klMoi = {
    ma,
    nhan(id, co) {
      if (!ai.includes(id) || tra.has(id)) return;
      tra.set(id, co);
      if (tra.size >= ai.length) {
        di = true;
        dongBang();
      } else NhapVai.veLai();
    },
  };
  for (const id of ai) phong.gui(id, { k: "klm", l, ma });
  bang(
    `Rủ đánh ${tenKL(l)}`,
    (h) => {
      h.innerHTML = `<p class="ghi-chu">Đang chờ mọi người trả lời.</p><ul>${ai.map((id) => `<li>${an(phong.nguoi.get(id)?.ten || "Bạn")}: ${!tra.has(id) ? "đang hỏi…" : tra.get(id) ? "<b>sẵn sàng</b>" : "đang bận"}</li>`).join("")}</ul><div class="hang"><button class="chinh" type="button">Vào luôn</button><button class="phu" type="button" data-dong>Huỷ</button></div>`;
      h.querySelector(".chinh").onclick = () => {
        di = true;
        dongBang();
      };
    },
    {
      dong() {
        clearTimeout(het);
        klMoi = null;
        const ds = di ? theo() : [];
        for (const id of ai) if (!ds.includes(id)) phong.gui(id, { k: "klh", ma });
        if (!di) return;
        if (!ds.length) bao("Chưa ai rảnh, bạn đánh trước vậy.");
        for (const id of ds) phong.gui(id, { k: "klb", ma, l, ds: [phong.net.id, ...ds] });
        danhKL(l, ds, ds.length + 1, ma);
      },
    },
  );
}
// ban_: số hiệu các bạn cùng đánh. n: số người lúc bắt đầu, mọi máy phải dùng cùng một số để ra cùng một thanh máu.
async function danhKL(l, ban_, n, ma) {
  const con = LT.khongLo(l, n),
    minh = { ten: "Bạn", m: 0 },
    t = (kl = {
      ma,
      l,
      n,
      max: con.hp,
      xong: false,
      tru: 0,
      minh,
      ban: new Map(ban_.map((id) => [id, { ten: phong.nguoi.get(id)?.ten || "Bạn", m: 0 }])),
      tong: () => [minh, ...t.ban.values()].reduce((a, x) => a + x.m, t.tru),
    });
  const chung =
      n > 1
        ? {
            hang: [],
            bao: null,
            ke: () => [minh, ...t.ban.values()].map((x) => `${an(x.ten)} ${soVn(x.m)}`).join(" · "),
            gui(m) {
              if (m > 0) guiKL({ k: "kld", m });
            },
          }
        : { hang: [], bao: null, ke: () => `Bạn ${soVn(minh.m)}`, gui() {} },
    gui = chung.gui;
  chung.gui = (m) => {
    minh.m += m;
    gui(m);
  };
  t.chung = chung;
  thayLoai(l);
  const r = await danh({
    a: banDoi().map(LT.chuan),
    b: [con],
    kieu: "khonglo",
    ten: tenKL(l),
    kho: 0.8,
    nhac: "trum",
    nen: ["thu", "nui", "ma", "lua", "tuyet"][NhapVai.homNay() % 5],
    chung,
  });
  if (r.thang) await thuong(r, true);
  await xong(r);
  t.xong = true;
  if (r.thang || t.tong() >= t.max) quaKL(t);
  else ketKL(t);
}
const guiKL = (d) => {
  for (const id of kl.ban.keys()) phong.gui(id, { ...d, ma: kl.ma });
};
function rutKL(ten, m) {
  kl.chung.hang.push({ ten, m });
  kl.chung.bao?.();
  if (!kl.xong || kl.qua) return;
  if (kl.tong() >= kl.max) quaKL(kl);
  else if ($("nv-bang").open) NhapVai.veLai();
}
function nhanKL(id, m) {
  const b = kl.ban.get(id);
  if (!b || b.roi) return;
  m = Math.max(0, Math.min(kl.max, Math.floor(m) || 0));
  b.m += m;
  rutKL(b.ten, m);
} // một bạn vừa gây m sát thương
function roiKL(id) {
  const b = kl?.ban.get(id);
  if (!b || b.roi || kl.qua) return;
  b.roi = true;
  const m = Math.max(0, Math.floor(kl.max / kl.n) - b.m);
  kl.tru += m;
  bao(`${b.ten} rời trận, trùm mất phần máu của bạn ấy.`);
  rutKL(b.ten, m);
}
function quaKL(t) {
  if (t.qua) return;
  t.qua = true;
  if (t.minh.m > 0) {
    G.klSo++;
    if (G.kl !== NhapVai.homNay()) {
      G.kl = NhapVai.homNay();
      const o = LT.sinh(LT.moi(t.l, LT.CAP_KL, undefined, ngauN(360)));
      t.noi = them(o);
      Nhac.phat("batDuoc");
    }
    veHud();
    luu();
  }
  if (ban || ($("nv-bang").open && $("nv-bang").dataset.ten !== KIET))
    bao(`Cả nhóm đã hạ ${tenKL(t.l)}!${t.noi ? ` Bạn được tặng ${LT.L(t.l).ten} ✦, đã vào ${t.noi}.` : ""}`, "vui");
  else ketKL(t);
}
function ketKL(t) {
  if ($("nv-bang").open) dongBang();
  bang(t.qua ? `Đã hạ ${tenKL(t.l)}!` : KIET, (h) => {
    const ds = [t.minh, ...t.ban.values()].sort((a, b) => b.m - a.m),
      con = Math.max(0, t.max - t.tong());
    h.innerHTML = `<div class="ct"><div class="ct-hinh"><img src="${anh(t.l)}" alt=""><b>${an(tenKL(t.l))}</b>${vach(t.qua ? 0 : con, t.max)}</div><div><p>${t.noi ? `Quà hôm nay: <b>${an(LT.L(t.l).ten)} ✦ màu hiếm</b>, đã vào ${t.noi}.` : t.qua ? "Quà màu hiếm mỗi ngày chỉ có một lần. Mai có con khác." : t.n > 1 ? "Các bạn vẫn đang đánh. Họ hạ được thì bạn cũng có quà, cứ để bảng này mở hoặc đi chơi tiếp." : `Nó còn ${Math.ceil((con / t.max) * 100)}% máu. Thử đổi sang con có hệ khắc rồi đánh lại.`}</p><ol class="cong">${ds.map((x) => `<li><span>${an(x.ten)}</span><i><u style="width:${Math.min(100, (x.m / t.max) * 100)}%"></u></i><b>${soVn(x.m)}</b></li>`).join("")}</ol><div class="hang">${t.qua || t.n > 1 ? "" : '<button class="chinh" type="button">Đánh lại</button>'}<button class="phu" type="button" data-dong>Đóng</button></div></div></div>`;
    const b = h.querySelector(".chinh");
    if (b)
      b.onclick = () => {
        dongBang();
        danhKL(t.l, [], 1, "");
      };
  });
}
async function riengKL(id, d) {
  const o = phong.nguoi.get(id),
    ma = String(d.ma);
  if (d.k === "klm") {
    if (!CUOI.includes(d.l)) return;
    if (ban || !G.doi.length || klCho || klMoi || NhapVai.dangThoai() || document.body.classList.contains("o-dau"))
      return phong.gui(id, { k: "klk", ma });
    dongBang();
    if ($("choi-mang").open) $("choi-mang").close();
    dk.tha();
    const t = (klCho = { id, ma }),
      c = await thoai(o.ten, `Cùng mình đánh ${tenKL(d.l)} nhé! Ai cũng được tính cấp 50.`, { chon: ["Đi thôi!", "Để sau"] });
    if (klCho !== t) return;
    if (c) klCho = null;
    else {
      bao("Chờ mọi người vào đủ…");
      setTimeout(() => {
        if (klCho === t) klCho = null;
      }, 40000);
    }
    return phong?.gui(id, { k: c === 0 ? "klt" : "klk", ma });
  }
  if (d.k === "klt" || d.k === "klk") {
    if (klMoi?.ma === ma) klMoi.nhan(id, d.k === "klt");
    else if (d.k === "klt" && kl?.ma !== ma) phong.gui(id, { k: "klh", ma });
    return;
  }
  if (d.k === "klh") {
    if (klCho?.id === id && klCho.ma === ma) {
      klCho = null;
      if (NhapVai.dangThoai()) NhapVai.huyThoai();
      bao(`${o.ten} đã đi trước hoặc huỷ lời mời.`);
    }
    return;
  }
  if (d.k === "klb") {
    if (klCho?.id !== id || klCho.ma !== ma || !CUOI.includes(d.l) || !Array.isArray(d.ds)) return;
    klCho = null;
    const ds = [...new Set(d.ds)].slice(0, 8),
      ban_ = ds.filter((x) => x !== phong.net.id && phong.nguoi.has(x));
    if (ban || NhapVai.dangThoai()) {
      for (const x of ban_) phong.gui(x, { k: "klr", ma });
      return;
    }
    dongBang();
    return danhKL(d.l, ban_, ds.length, ma);
  }
  if (kl?.ma !== ma || !ma) return;
  if (d.k === "kld") nhanKL(id, d.m);
  if (d.k === "klr") roiKL(id);
}
