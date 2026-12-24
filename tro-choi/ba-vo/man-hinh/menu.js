// Bá Vô: menu và các bảng.

function veToi() {
  const X = D.XE[hs.xe];
  $("toi").innerHTML =
    `<img src="${BVVe.anh(hs.xe, hs.son, 160, hs.do)}" alt=""><b>${X.ten}</b><small>${X.vai} · ${hs.tran ? `thắng ${hs.thang}/${hs.tran}` : "bấm để đổi xe"}</small>`;
  $("che").innerHTML = "";
  for (const k in D.CHE) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = D.CHE[k].ten;
    b.setAttribute("aria-pressed", k === hs.che);
    b.onclick = () => {
      hs.che = k;
      Nhac.phat("bam");
      luu();
      veToi();
    };
    $("che").append(b);
  }
}
const chon = (h, ten, ds, dang, f, kho) => {
  const d = document.createElement("div");
  d.className = "nhom";
  d.innerHTML = `<b>${ten}</b><div class="hang"></div>`;
  for (const [k, t] of ds) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "phu";
    b.textContent = t;
    b.setAttribute("aria-pressed", k === dang);
    b.onclick = () => {
      Nhac.phat("bam");
      f(k);
    };
    d.lastChild.append(kho ? KhoDo.gan(b, kho, k, t) : b);
  }
  h.append(d);
};
function moGara() {
  bang(
    "Gara",
    (h, the, lai) => {
      const X = D.XE[hs.xe],
        doi = () => {
          luu();
          veToi();
          lai(true);
        };
      if (the === "xe") {
        h.innerHTML = `<div class="xe-to"><img src="${BVVe.anh(hs.xe, hs.son, 320, hs.do)}" alt=""><div><h3>${X.ten}</h3><p class="ghi-chu"><b>${X.vai}.</b> ${X.ta}</p><div class="chi-so">${[
          ["Máu", X.hp / 1450],
          ["Tốc độ", (X.toc - 2.8) / 1.6],
          ["Sát thương", X.cong / X.nap / 200],
          ["Tầm bắn", X.tam / 10],
        ]
          .map(([t, v]) => `<div>${t}<i style="--v:${Math.round(Math.min(1, v) * 100)}%"></i></div>`)
          .join(
            "",
          )}</div></div></div><div class="ky-ds">${X.ky.map((k, i) => `<div>${BT(HINH[k.kieu])}<div><b>${k.ten}${i === 2 ? " · tuyệt kỹ" : ""}</b><small>${k.ta}</small></div><span>${k.cho} giây</span></div>`).join("")}</div><div class="luoi xe-ds"></div>`;
        for (const k of XE) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "o";
          b.setAttribute("aria-pressed", k === hs.xe);
          b.innerHTML = `<img src="${BVVe.anh(k, k === hs.xe ? hs.son : 0)}" alt=""><b>${D.XE[k].ten}</b><small>${D.XE[k].vai}</small>`;
          b.onclick = () => {
            hs.xe = k;
            Nhac.phat("mo");
            luu();
            veToi();
            lai();
          };
          h.querySelector(".xe-ds").append(KhoDo.gan(b, "xe", k, D.XE[k].ten));
        }
      } else if (the === "phu") {
        h.innerHTML = `<p class="ghi-chu">Gắn ba phụ kiện. Bấm món mới thì món gắn lâu nhất nhường chỗ.</p><div class="luoi" style="--o:140px"></div>`;
        for (const k of PHU) {
          const [t, ta, bt] = D.PHU[k],
            b = document.createElement("button");
          b.type = "button";
          b.className = "o";
          b.setAttribute("aria-pressed", hs.phu.includes(k));
          b.innerHTML = `${BT(bt)}<b>${t}</b><small>${ta}</small>`;
          b.onclick = () => {
            if (!hs.phu.includes(k)) {
              hs.phu = [...hs.phu.slice(1), k];
              Nhac.phat("tien");
              doi();
            }
          };
          h.querySelector(".luoi").append(KhoDo.gan(b, "phu", k, t));
        }
      } else if (the === "dao") {
        h.innerHTML = `<p class="ghi-chu">Mang một món vào trận. <span class="chi-cham">Bấm nút xanh ngọc</span><span class="chi-may">Bấm phím 4 hoặc F</span>, dùng lại được sau khi hồi.</p><div class="luoi" style="--o:150px"></div>`;
        for (const k of DAO) {
          const K = D.DAO[k],
            b = document.createElement("button");
          b.type = "button";
          b.className = "o";
          b.setAttribute("aria-pressed", k === hs.dao);
          b.innerHTML = `${BT(K.bt)}<b>${K.ten}</b><small>${K.ta} · ${K.cho} giây</small>`;
          b.onclick = () => {
            hs.dao = k;
            Nhac.phat("tien");
            doi();
          };
          h.querySelector(".luoi").append(KhoDo.gan(b, "dao", k, K.ten));
        }
      } else {
        h.innerHTML = `<div class="xe-to"><img src="${BVVe.anh(hs.xe, hs.son, 320, hs.do)}" alt=""><div class="hang son"></div></div>`;
        const nhom = (ten, ds, k) =>
          chon(
            h,
            ten,
            ds,
            hs[k],
            (v) => {
              hs[k] = v;
              doi();
            },
            k,
          );
        nhom("Đồ gắn xe", Object.entries(D.DO), "do");
        nhom(
          "Vệt chạy",
          Object.entries(D.VET).map(([k, v]) => [k, v[0]]),
          "vet",
        );
        D.SON.forEach(([t, m], i) => {
          const b = document.createElement("button");
          b.type = "button";
          b.style.setProperty("--c", m || X.mau);
          b.setAttribute("aria-label", t);
          b.title = t;
          b.setAttribute("aria-pressed", i === hs.son);
          b.onclick = () => {
            hs.son = i;
            Nhac.phat("bam");
            doi();
          };
          h.querySelector(".son").append(b);
        });
      }
    },
    {
      the: [
        ["xe", "Chiến xa"],
        ["phu", "Phụ kiện"],
        ["dao", "Đạo cụ"],
        ["son", "Trang trí"],
      ],
    },
  );
}
const chonTran = (h, o, doi, mang) => {
  chon(
    h,
    "Chế độ",
    Object.entries(D.CHE).map(([k, c]) => [k, c.ten]),
    o.che,
    (k) => {
      o.che = k;
      doi();
    },
  );
  const p = document.createElement("p");
  p.className = "ghi-chu";
  p.textContent = D.CHE[o.che].ta;
  h.append(p);
  chon(h, "Sân đấu", [["", "Ngẫu nhiên"], ...MAP.map((k) => [k, D.BAN_DO[k].ten])], o.map, (k) => {
    o.map = k;
    doi();
  });
  chon(
    h,
    mang ? "Số xe mỗi đội (thiếu thì máy lái)" : "Số xe mỗi đội",
    [1, 2, 3, 4].map((k) => [k, String(k)]),
    o.so,
    (k) => {
      o.so = k;
      doi();
    },
  );
  chon(
    h,
    "Máy đánh",
    Object.entries(D.MUC).map(([k, c]) => [k, c.ten]),
    o.muc,
    (k) => {
      o.muc = k;
      doi();
    },
  );
};
const moTuyChon = () =>
  bang("Tuỳ chọn trận", (h, _, lai) =>
    chonTran(h, hs, () => {
      luu();
      veToi();
      lai(true);
    }),
  );
const SAO = (n) => `<span class="sao-cd" role="img" aria-label="${n} trên 3 sao">${"★".repeat(n)}<i>${"★".repeat(3 - n)}</i></span>`;
const moCd = (i) => i === 0 || hs.cd[i - 1] > 0; // qua màn trước mới mở màn sau
function moChienDich() {
  bang("Chiến dịch: Trống Đồng Gọi Mưa", (h) => {
    h.innerHTML = `<p class="ghi-chu">Đã có ${hs.cd.reduce((a, b) => a + b)}/${D.CHIEN_DICH.length * 3} sao. Sao 1: thắng. Sao 2: gục nhiều nhất 3 lần. Sao 3: không gục lần nào.</p><div class="luoi xe-ds"></div>`;
    D.CHIEN_DICH.forEach((m, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "o";
      b.disabled = !moCd(i);
      b.innerHTML = `<b>${i + 1}. ${m.ten}</b><small>${D.CHE[m.che].ten} · ${D.BAN_DO[m.map].ten} · ${D.MUC[m.muc].ten}</small>${moCd(i) ? SAO(hs.cd[i]) : "<small>Chưa mở</small>"}`;
      b.onclick = () => vaoChienDich(i);
      h.lastChild.append(b);
    });
  });
}
async function vaoChienDich(i) {
  const m = D.CHIEN_DICH[i];
  dongBang();
  Nhac.mo();
  if (await NhapVai.thoai(`Màn ${i + 1}. ${m.ten}`, m.ke, { chon: ["Lên xe", "Để sau"] })) return moChienDich();
  const ds = [
    { ...toiMoi(), phe: 0, chu: 0, kim: KhoDo.kim("xe", hs.xe) },
    ...(m.dich || []).map((xe) => ({ ...doMay([], 1, "diem")[1], xe })),
  ];
  moVan({ map: m.map, che: m.che, muc: m.muc, hat: hatMoi(), ds: doMay(ds, m.ta, "trum"), cd: i });
}
const moCach = () =>
  bang("Cách chơi", (h) => {
    h.innerHTML = `<ul class="cach"><li class="chi-cham"><b>Lái và bắn:</b> kéo ngón ở nửa trái để lái. Giữ nút cam để bắn, kéo nó để ngắm; chỉ giữ mà không kéo thì tự ngắm xe gần nhất.</li><li class="chi-cham"><b>Kỹ năng:</b> chạm là tự ngắm. Giữ rồi kéo để ngắm tay, thả ra là tung. Kéo về giữa nút là huỷ.</li><li class="chi-may"><b>Phím:</b> WASD để lái, chuột để ngắm, giữ chuột trái để bắn, phím 1 2 3 hoặc Q E R ra kỹ năng, 4 hoặc F dùng đạo cụ.</li><li><b>Bụi cỏ</b> giấu được xe. Bắn hoặc đứng sát thì lộ.</li><li><b>Gạch</b> bắn thủng được, thép thì không. Nước chặn xe nhưng đạn bay qua. Bùn thì qua được nhưng chạy chậm.</li><li>Đứng gần nhà mình thì hồi máu nhanh. Viên ngọc giữa sân cho hồi máu, đau hơn hoặc chạy nhanh.</li>${Object.values(
      D.CHE,
    )
      .map((c) => `<li><b>${c.ten}:</b> ${c.ta}</li>`)
      .join("")}</ul>`;
  });
function moCaiDat() {
  bang("Cài đặt", (h) => {
    h.innerHTML = `<div class="hang"><label>Tiếng động <input type="range" min="0" max="1" step=".05" value="${Nhac.am}"></label><label>Nhạc <input type="range" min="0" max="1" step=".05" value="${Nhac.nhac}"></label></div>`;
    const [a, b] = h.querySelectorAll("input");
    a.oninput = b.oninput = () => Nhac.dat(+a.value, +b.value);
    MucHinh.hang(h);
  });
}
// Vật liệu thật tải xong sau khi bảng đã hiện: vẽ lại ảnh xe
if (BVThat.bat())
  BVThat.nap().then(() => {
    BVXe.xoaKho();
    veToi();
  });
