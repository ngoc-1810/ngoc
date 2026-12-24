// Bá Vô: phòng chơi cùng bạn.

const cp = { che: hs.che, map: hs.map, muc: hs.muc, so: Math.max(2, hs.so) };
let caiPhong = null,
  sanhCu = "";
const phong = NhapVai.phong({
  g: "ba-vo",
  tenGame: "Bá Vô Chiến Xa",
  nhip: 0.08,
  toi() {
    const r = { x: 0, z: 0, vg: demo ? "sanh" : "tran", ...toiMoi(), phe: pheToi };
    if (phong.net?.host) {
      r.cp = cp;
      r.vn = demo ? 0 : van;
      if (!demo) {
        r.tr = BV.chup(s);
        r.sk = tich;
        tich = [];
      }
    } else if (!demo) r.l = { x: lenh.x, y: lenh.y, n: lenh.n, ban: lenh.ban, b: bam };
    return r;
  },
  moi(id, o) {
    if (phong.net?.host) {
      if (o.l && typeof o.l === "object") lenhKhach.set(id, o.l);
    } else if (o.cp) {
      caiPhong = o.cp;
      if (!o.vn) {
        if (khach && s.win === null && !demo) {
          bao("Chủ phòng đã dừng trận");
          veMenu();
        }
      } else if (o.vn !== van || !khach) {
        if (performance.now() - xinLuc > 1500 && !(o.vn === van && het)) {
          xinLuc = performance.now();
          phong.gui(0, { k: "xin" });
        }
      } else if (o.tr && !demo) {
        const cuB = s.dan;
        BV.nhanChup(s, o.tr);
        for (const b of s.dan) {
          const c = cuB.find((v) => v.id === b.id);
          if (c && Math.hypot(c.x - b.x, c.y - b.y) < 1) {
            b.x = (b.x + c.x) / 2;
            b.y = (b.y + c.y) / 2;
          }
        }
        const m = minh;
        minh = s.u.find((u) => u.id === m?.id) || null;
        if (Array.isArray(o.sk)) nhanSuKien(o.sk);
      }
    }
    veSanh();
  },
  di(id) {
    lenhKhach.delete(id);
    if (s && !demo && !khach)
      for (const u of s.u)
        if (u.chu === id) {
          u.chu = null;
          u.ten += " (máy)";
        }
    veSanh();
  },
  rieng(tu, d) {
    if (phong.net.host) {
      if (d.k === "xin" && !demo) phong.gui(tu, { k: "bd", vn: van, ch: cauHinh });
      return;
    }
    if (
      d.k === "bd" &&
      d.ch &&
      co(D.BAN_DO, d.ch.map) &&
      co(D.CHE, d.ch.che) &&
      Array.isArray(d.ch.ds) &&
      d.ch.ds.every((x) => co(D.XE, x.xe))
    ) {
      van = d.vn;
      moVan(d.ch, { k: true });
    }
  },
  chat(t, c) {
    bao(`${t}: ${c}`);
  },
  doi() {
    if (!phong.net) {
      caiPhong = null;
      van = 0;
      if (khach) {
        khach = false;
        veMenu();
      } else if (!demo) for (const u of s.u) if (u.chu !== null && u !== minh && u.chu !== undefined) u.chu = null;
      if (!demo && minh) minh.chu = 0;
    }
    veSanh();
  },
});
function batPhong() {
  if (!phong.net?.host) return;
  Nhac.mo();
  const ds = [
    { ...toiMoi(), chu: phong.net.id, phe: pheToi },
    ...[...phong.nguoi].map(([id, x]) => ({
      ten: x.ten,
      xe: co(D.XE, x.xe) ? x.xe : "trau",
      son: nguyen(x.son, 0, D.SON.length - 1, 0),
      phu: baPhu(x.phu),
      dao: co(D.DAO, x.dao) ? x.dao : "cuu",
      do: co(D.DO, x.do) ? x.do : "khong",
      vet: co(D.VET, x.vet) ? x.vet : "bui",
      chu: id,
      phe: x.phe ? 1 : 0,
    })),
  ];
  if (cp.che === "trum") for (const d of ds) d.phe = 0;
  const so = Math.max(cp.so, ...[0, 1].map((p) => ds.filter((d) => d.phe === p).length));
  van = hatMoi();
  moVan({ map: mapMoi(cp.map), che: cp.che, muc: cp.muc, hat: hatMoi(), ds: doMay(ds, so, cp.che) });
  for (const id of phong.nguoi.keys()) phong.gui(id, { k: "bd", vn: van, ch: cauHinh });
}
function veSanh() {
  const n = phong.net,
    h = $("trong-phong");
  $("tao").hidden = $("ma").parentElement.hidden = !!n;
  h.hidden = !n;
  if (!n) {
    h.innerHTML = sanhCu = "";
    return;
  }
  const ch = n.host ? cp : caiPhong || cp,
    ds = [[n.id, { ten: $("ten-toi").value.trim() || "Bạn", phe: pheToi, xe: hs.xe }], ...phong.nguoi],
    ma = JSON.stringify([n.ma, ch, ds.map(([i, x]) => [i, x.ten, x.phe, x.xe])]);
  if (ma === sanhCu) return;
  sanhCu = ma;
  $("nv-phong").textContent = n.host
    ? "Phòng đã mở. Gửi link mời, chỉnh trận rồi bấm Bắt đầu."
    : "Đã vào phòng. Chọn đội rồi chờ chủ phòng bắt đầu.";
  const cot = (p) =>
    `<ul class="p${p}">${
      ds
        .filter(([, x]) => (ch.che === "trum" ? 0 : x.phe ? 1 : 0) === p)
        .map(([, x]) => `<li>${an(x.ten)} · ${co(D.XE, x.xe) ? D.XE[x.xe].ten : ""}</li>`)
        .join("") || "<li><i>Máy lái</i></li>"
    }</ul>`;
  h.innerHTML = `<div class="hang s-moi"><span>Mã phòng <b>${an(n.ma)}</b> · ${phong.dong}/8 người</span></div><div class="doi-hinh">${cot(0)}${ch.che === "trum" ? "" : cot(1)}</div><div class="hang nut-sanh"></div>`;
  phong.moi(h.querySelector(".s-moi"));
  const nut = (t, f, l = "") => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = t;
    b.className = l;
    b.onclick = f;
    h.querySelector(".nut-sanh").append(b);
  };
  if (ch.che !== "trum")
    nut("Đổi đội", () => {
      pheToi = 1 - pheToi;
      veSanh();
    });
  nut("Đổi xe", () => {
    $("choi-mang").close();
    moGara();
  });
  if (n.host)
    nut("Chỉnh trận", () => {
      $("choi-mang").close();
      bang(
        "Chỉnh trận",
        (x, _, lai) =>
          chonTran(
            x,
            cp,
            () => {
              lai(true);
              veSanh();
            },
            1,
          ),
        {
          dong: () => {
            if (demo) $("choi-mang").showModal();
          },
        },
      );
    });
  nut("Rời phòng", () => phong.ra("Bạn đã rời phòng."));
  const p = document.createElement("p");
  p.textContent = `${co(D.CHE, ch.che) ? D.CHE[ch.che].ten : ""} · ${co(D.BAN_DO, ch.map) ? D.BAN_DO[ch.map].ten : "sân ngẫu nhiên"}`;
  h.append(p);
  if (n.host) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chinh";
    b.textContent = "Bắt đầu";
    b.onclick = batPhong;
    h.append(b);
  }
}
NhapVai.nutPhong(phong);
Phong.sanSang();

$("thoat").innerHTML = BT("thoat");
$("cai").innerHTML = BT("cai");
$("noi-mo").innerHTML = BT("chat");
$("cai").onclick = $("nut-cai").onclick = moCaiDat;
$("toi").onclick = moGara;
$("nut-dau").onclick = dauMay;
$("nut-cd").onclick = moChienDich;
$("nut-chon").onclick = moTuyChon;
$("nut-cach").onclick = moCach;
$("thoat").onclick = () =>
  bang("Thoát trận?", (h) => {
    h.innerHTML =
      '<p class="ghi-chu">Trận đang đánh sẽ mất.</p><div class="hang"><button class="chinh" type="button">Thoát</button><button class="phu" type="button" data-dong>Đánh tiếp</button></div>';
    h.querySelector(".chinh").onclick = () => {
      if (phong.net && !phong.net.host) phong.ra();
      veMenu();
    };
  });
$("ti-so").onclick = () => {
  xemDiem = !xemDiem;
  veHud();
};
$("noi-mo").onclick = () =>
  bang("Nhắn cả phòng", (h) => {
    h.innerHTML = `<div class="hang">${["Lên cùng nhau!", "Giữ nhà!", "Cứu mình với!", "Bắn đẹp!", "Cướp cờ đi!", "Cảm ơn ❤️"].map((x) => `<button class="phu" type="button">${x}</button>`).join("")}</div>`;
    h.onclick = (e) => {
      if (e.target.tagName === "BUTTON") {
        phong.noi(e.target.textContent);
        dongBang();
      }
    };
  });
TapChoi.tao({
  ten: "ba-vo",
  dang: () => dangBan() && !phong.net && !$("nv-bang").open,
  buoc: [
    {
      cham: "Kéo ngón tay ở nửa trái màn hình để lái xe.",
      chuot: "Bấm W A S D để lái xe.",
      moc: () => [minh?.x, minh?.y],
      xong: (m) => minh && Math.hypot(minh.x - m[0], minh.y - m[1]) > 2,
      chi: () => $("joy"),
    },
    {
      cham: "Giữ nút cam để bắn, súng tự ngắm xe gần nhất. Kéo nút để ngắm tay.",
      chuot: "Rê chuột để ngắm, giữ chuột trái để bắn.",
      moc: () => soBan,
      xong: (m) => soBan > m + 25,
      chi: () => $("n-ban"),
    },
    {
      cham: "Bấm một kỹ năng. Giữ rồi kéo nếu muốn tự ngắm.",
      chuot: "Bấm phím 1 để ra kỹ năng, chuột chỉ chỗ nào thì ra chỗ đó.",
      moc: () => soKy,
      xong: (m) => soKy > m,
      chi: () => $("n-1"),
    },
    {
      cham: "Nấp trong bụi cỏ thì địch không thấy. Máu thấp thì lùi về vòng tròn quanh nhà để hồi. Thùng đỏ trúng đạn là nổ, đừng đứng sát.",
      ...TapChoi.doc(7),
    },
  ],
});
xemThu();
requestAnimationFrame(khung);
window.baVo = {
  get s() {
    return s;
  },
  get minh() {
    return minh;
  },
  get demo() {
    return demo;
  },
  get khach() {
    return khach;
  },
  hs,
  cp,
  lenh,
  phong,
  dauMay,
  batPhong,
  tungKy,
}; // cho script thử
