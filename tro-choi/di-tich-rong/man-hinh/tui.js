// Di Tích Rồng: Shop, balo, sổ rồng, nhiệm vụ, quà ngày, vòng quay, thuyền thám hiểm, cài đặt.

const shopNhan = (loiGi, chu) => {
  if (loiGi) return (loi(loiGi), false);
  Nhac.phat("tien");
  bao(chu, "vui");
  doi();
  return true;
};
function moShop(dang = "trung") {
  bang(
    "Shop",
    (h, k, lai) => {
      if (k === "trung")
        h.innerHTML = `${viChu()}<div class="luoi">${Object.entries(D.LOAI)
          .filter(([l]) => DR.giaTrung(l) || laDu())
          .map(
            ([l, L]) =>
              `<button type="button" class="o" data-l="${l}"><img src="${R.anhTrung(l)}" alt="">${L.ten}<small>${D.TOC[L.toc].ten} · bậc ${L.bac}</small>${giaChu(DR.giaTrung(l))}</button>`,
          )
          .join("")}</div>`;
      else if (k === "ngoc")
        h.innerHTML =
          viChu() +
          Object.entries(D.NGOC)
            .map(
              ([n, N]) =>
                `<h3>${N.ten}: ${N.cs}</h3><div class="luoi" style="--o:84px">${[1, 2, 3, 4, 5].map((c) => `<button type="button" class="o" data-n="${n}" data-c="${c}">${ngocHinh(n, c)}+${N.v * c}%${giaChu(D.GIA.ngoc[c])}</button>`).join("")}</div>`,
            )
            .join("");
      else
        h.innerHTML = `${viChu()}<div class="luoi" style="--o:150px">${[
          ["vang", "🪙", "2.000 vàng"],
          ["xeng", "⛏️", "5 xẻng xới vườn"],
          ["phan", "🌱", "5 túi phân bón"],
        ]
          .map(
            ([x, b, t]) =>
              `<button type="button" class="o" data-x="${x}" data-t="${t}"><span class="bieu">${b}</span>${t}${giaChu(D.GIA.vuon[x])}</button>`,
          )
          .join("")}</div><p class="ghi-chu">Kim cương có từ quà ngày, nhiệm vụ, thành tựu, đấu trường, ải mới và Hầm Di Tích.</p>`;
      h.onclick = (e) => {
        const b = e.target.closest("button.o");
        if (!b) return;
        const { l, n, c, x, t } = b.dataset,
          gia = l ? DR.giaTrung(l) : n ? D.GIA.ngoc[c] : D.GIA.vuon[x];
        // tiêu kim cương hoặc nhiều vàng thì hỏi lại
        if (gia && !laDu() && (gia[0] === "kim" || gia[1] >= 5000) && !chacChua(b)) return;
        if (
          l
            ? shopNhan(DR.muaTrung(v, l, laDu()), `Trứng ${D.LOAI[l].ten} đã vào balo`)
            : n
              ? shopNhan(DR.muaNgoc(v, n, +c, laDu()), `${D.NGOC[n].ten} cấp ${c} đã vào kho`)
              : shopNhan(DR.muaVuon(v, x, laDu()), "Đã mua " + t)
        )
          lai(true);
      };
    },
    {
      the: [
        ["trung", "Trứng rồng"],
        ["ngoc", "Ngọc"],
        ["tien", "Vàng, đồ vườn"],
      ],
      dang,
    },
  );
}
function moBalo() {
  bang(
    "Balo",
    (h, k) => {
      if (k === "rong") {
        h.innerHTML = `<div class="luoi">${xepManh(v.rong)
          .map((r) => theRong(r, `<small>${r.dao ? D.DAO[r.dao].ten : "Trong hang"}</small>`))
          .join("")}</div>`;
        h.onclick = (e) => {
          const b = e.target.closest("[data-id]");
          if (b) moRong(+b.dataset.id);
        };
      } else if (k === "trung") {
        h.innerHTML = `<div class="luoi">${
          Object.entries(v.trung)
            .map(
              ([l, n]) =>
                `<button type="button" class="o"><img src="${R.anhTrung(l)}" alt="">${D.LOAI[l].ten}<small>Còn ${n}</small></button>`,
            )
            .join("") || '<p class="ghi-chu">Chưa có trứng.</p>'
        }</div>`;
        h.onclick = (e) => e.target.closest(".o") && moLo();
      } else {
        h.innerHTML = `<div class="luoi" style="--o:84px">${
          Object.entries(v.ngoc)
            .map(
              ([m, n]) =>
                `<div class="o">${ngocHinh(m.slice(0, -1), +m.slice(-1))}${D.NGOC[m.slice(0, -1)].cs}<small>${n} viên</small></div>`,
            )
            .join("") || '<p class="ghi-chu">Chưa có ngọc.</p>'
        }</div><p class="ghi-chu">Chạm vào một rồng rồi mở thẻ Khảm Ngọc để gắn.</p>`;
        h.onclick = null;
      }
    },
    {
      the: [
        ["rong", "Rồng"],
        ["trung", "Trứng"],
        ["ngoc", "Ngọc"],
      ],
    },
  );
}
function moSo() {
  bang(
    "Sổ rồng",
    (h, k) => {
      const ds = Object.entries(D.LOAI).filter(([, L]) => k === "het" || L.toc === k);
      h.innerHTML = `<p class="ghi-chu">Đã gặp ${Object.keys(v.bst).length}/${Object.keys(D.LOAI).length} loài.</p><div class="luoi" style="--o:118px">${ds.map(([l, L]) => `<div class="o so ${v.bst[l] ? "" : "chua"}"><img src="${R.anh(l, 2)}" alt="">${L.ten}<small>${D.TOC[L.toc].ten} · bậc ${L.bac}</small><small class="nguon">${DR.nguon(l)}</small></div>`).join("")}</div>`;
    },
    { the: [["het", "Tất cả"], ...Object.entries(D.TOC).map(([k, t]) => [k, t.ten])] },
  );
}
const hangViec = (ten, n, can, nhan, k, them = "") =>
  `<li><span>${ten}${them}</span><span class="thanh"><i style="width:${(Math.min(n, can) / can) * 100}%"></i></span><button type="button" class="${n >= can && !nhan ? "chinh" : "phu"} nho" data-k="${k}" ${n >= can && !nhan ? "" : "disabled"}>${nhan ? "Đã nhận" : n >= can ? "Nhận" : `${Math.floor(n)}/${can}`}</button></li>`;
const quaChu = (q) =>
  [
    q.vang && soDep(q.vang) + " vàng",
    q.kim && q.kim + " kim cương",
    q.ngoc && "ngọc cấp " + q.ngoc,
    q.trung && `trứng bậc ${q.trung[0]}–${q.trung[1]}`,
  ]
    .filter(Boolean)
    .join(", ");
function moViec() {
  bang(
    "Nhiệm vụ",
    (h, k, lai) => {
      const ngayNay = k === "ngay";
      h.innerHTML = `<ul class="viec">${
        ngayNay
          ? D.VIEC.map((x) => hangViec(x.ten, v.ngay.d[x.k] || 0, x.n, v.ngay.nhan.includes(x.k), x.k)).join("")
          : [...D.THANH_TUU]
              .sort((a, b) => v.tt.includes(a.k) - v.tt.includes(b.k) || (b.so(v) >= b.n) - (a.so(v) >= a.n)) // nhận được thì lên đầu, nhận rồi xuống cuối
              .map((x) => hangViec(x.ten, x.so(v), x.n, v.tt.includes(x.k), x.k, `<small>${quaChu(x.qua)}</small>`))
              .join("")
      }</ul>`;
      h.onclick = (e) => {
        const m = e.target.dataset.k,
          q = m && (ngayNay ? DR.nhanViec(v, m) : DR.nhanTT(v, m));
        if (!q) return;
        Nhac.phat("batDuoc");
        khoeQua(q);
        doi();
        lai(true);
      };
    },
    {
      the: [
        ["ngay", "Hôm nay"],
        ["tt", `Thành tựu ${v.tt.length}/${D.THANH_TUU.length}`],
      ],
      dang: !D.VIEC.some((x) => (v.ngay.d[x.k] || 0) >= x.n && !v.ngay.nhan.includes(x.k)) && DR.xongTT(v).length ? "tt" : "ngay",
    },
  );
}
function nhanQua() {
  const q = DR.quaNgay(v);
  if (!q) return loi("Quà hôm nay nhận rồi, mai quay lại nhé.");
  Nhac.phat("thang");
  khoeQua(q);
  doi();
}
function moQuay() {
  let goc = 0,
    dang = false;
  bang("Quay may mắn", (h) => {
    const mau = ["#ffcf4a", "#ff7a59", "#5fc9f2", "#9be36a"],
      n = D.QUAY.length;
    h.innerHTML = `<div class="quay"><i class="kim"></i><div class="dia" style="background:conic-gradient(from ${-180 / n}deg, ${D.QUAY.map((_, i) => `${mau[i % 4]} ${(i * 360) / n}deg ${((i + 1) * 360) / n}deg`).join(",")})">${D.QUAY.map((o, i) => `<span style="rotate:${(i * 360) / n}deg"><b>${o.ten}</b></span>`).join("")}</div><button type="button" class="chinh"></button></div>`;
    const nut = h.querySelector("button"),
      dia = h.querySelector(".dia"),
      chu = () => {
        nut.textContent = `Quay (còn ${DR.LUOT_QUAY - v.ngay.quay})`;
        nut.disabled = dang || v.ngay.quay >= DR.LUOT_QUAY;
      };
    chu();
    nut.onclick = () => {
      const q = DR.quay(v);
      if (q.loi) return loi(q.loi);
      dang = true;
      goc += 1800 - ((((goc % 360) + 360) % 360) + (q.o * 360) / n);
      dia.style.rotate = goc + "deg";
      Nhac.phat("bay");
      chu();
      luu(); // quà đã vào túi ngay lúc quay, đĩa chỉ diễn lại
      dia.addEventListener(
        "transitionend",
        () => {
          dang = false;
          Nhac.phat("thang");
          khoeQua(q.qua);
          doi();
          chu();
        },
        { once: true },
      );
    };
  });
}
let lamMoiThuyen = null;
function moThuyen() {
  let chon = [];
  bang(
    "Thuyền thám hiểm",
    (h, _, lai) => {
      const T = v.thuyen;
      lamMoiThuyen =
        T &&
        (() =>
          gio() >= T.xong
            ? !h.querySelector("[data-ve]") && lai(true)
            : (h.querySelector(".con").textContent = "Còn " + lauChu(T.xong - gio())));
      if (T)
        h.innerHTML = `<div class="thuyen">${BI("thuyen")}<div>${T.ds
          .map((id) => DR.rongCua(v, id))
          .filter(Boolean)
          .map((r) => `<img src="${R.anh(r.loai, r.doan, r.mac)}" alt="">`)
          .join(
            "",
          )}</div>${gio() >= T.xong ? '<button type="button" class="chinh" data-ve>Mở kho báu</button>' : `<p class="con">Còn ${lauChu(T.xong - gio())}</p><p class="ghi-chu">Rồng đi thuyền vẫn ra trận được. Tắt máy thì thuyền vẫn chạy.</p>`}</div>`;
      else
        h.innerHTML = `<p class="ghi-chu">Chọn tối đa ba rồng. Mười phút sau thuyền chở kho báu về: vàng, kim cương, ngọc, có khi cả trứng.</p><div class="hang"><button type="button" class="chinh" data-ra ${chon.length ? "" : "disabled"}>Ra khơi (${chon.length}/3)</button></div><div class="luoi">${xepManh(
          v.rong,
        )
          .map((r) => theRong(r).replace("<button", `<button aria-pressed="${chon.includes(r.id)}"`))
          .join("")}</div>`;
      h.onclick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.dataset.id) {
          const id = +b.dataset.id;
          chon = chon.includes(id) ? chon.filter((x) => x !== id) : [...chon, id].slice(-3);
          return lai(true);
        }
        if ("ra" in b.dataset) {
          const q = DR.raKhoi(v, chon, gio());
          if (q) return loi(q);
          Nhac.phat("nuoc");
        } else if ("ve" in b.dataset) {
          khoeQua(DR.thuyenVe(v, gio()));
          chon = [];
          Nhac.phat("thang");
        } else return;
        doi();
        lai();
      };
    },
    { dong: () => (lamMoiThuyen = null) },
  );
}
function moCaiDat() {
  bang("Cài đặt", (h) => {
    h.innerHTML = `<label class="dong"><span>Tiếng động</span><input type="range" min="0" max="1" step="0.05" value="${Nhac.am}"></label><label class="dong"><span>Nhạc nền</span><input type="range" min="0" max="1" step="0.05" value="${Nhac.nhac}"></label>
      <h3>Cách chơi</h3><ul class="ghi-chu"><li class="chi-may">Phím tắt: trong trận bấm 1, 2, 3 để ra lệnh, phím cách để đổi tốc độ, X để bỏ qua. Giữ Tổ Rồng bấm 1 tới 5 để chọn rồng, phím cách để dừng, Enter để gọi đợt kế. Trên đảo bấm mũi tên trái, phải để sang đảo khác.</li><li>Chạm vào rồng để thu vàng. Hết vàng thì chạm là mở bảng: cho ăn, đào tạo, khảm ngọc, học sách, tiến hoá.</li><li>Trang bị: trong bảng rồng, mở thẻ Trang bị để mặc mũ, giáp cổ, yên. Đủ ba món cùng bộ thì có sức mạnh riêng. Cường hoá tới +10 bằng vàng, từ +5 thì món phát sáng.</li><li>Giữ Tổ Rồng, Đấu Ngọc nằm trên bản đồ Viễn chinh. Hạ Hắc Long xong thì đường lên Quần Đảo Trời mở.</li><li>Shop bán trứng, ngọc, đồ vườn. Sách, bộ trang bị và đồ trang trí mua một lần dùng mãi. Mỗi món bày trên đảo làm rồng ở đó nhả thêm 3% vàng.</li><li>Trên đảo trời sáng tối theo giờ thật.</li><li>Nút trứng để ấp. Trứng chín thì gõ vỏ năm cái.</li><li>Nút tim để lai hai rồng từ cấp 4. Khác tộc thì có thể ra loài lai.</li><li>Nút kiếm mở bản đồ viễn chinh. Đội có năm con, hai con đầu đứng hàng trước chịu đòn. Hai rồng cùng tộc thì cả đội được cộng hưởng, ba con thì gấp đôi; năm tộc khác nhau cũng có phần riêng.</li><li>Hầm Di Tích ở hòn đảo ngoài khơi trên bản đồ: mười tầng, máu rồng giữ nguyên giữa các trận, mỗi tầng chọn một cửa, thắng thì chọn một cổ vật. Mỗi ngày hai chuyến đủ quà.</li><li>Trong trận: chạm một địch để cả đội nhắm nó (nhắm hàng sau lúc hàng trước còn đứng thì đòn thường yếu đi một phần tư). Long khí ◆ thêm một mỗi lượt, dùng để Gầm (thêm nộ), Che chắn (khiên), Hồi sức. Lệnh có hiệu lực từ lượt kế tiếp. Đấu với bạn bè thì không ra lệnh.</li><li>Đua bay: giữ để bay lên, thả để lượn xuống, chui qua vòng gió và tránh mây giông. Mỗi ngày một đường bay mới, ba chuyến đầu có quà, cùng phòng thì so điểm.</li><li>Khắc nhau: Lửa hơn Cây, Cây hơn Đất, Đất hơn Sấm, Sấm hơn Băng, Băng hơn Lửa. Ánh Sáng và Bóng Tối khắc nhau.</li><li>Hạ trùm sáu vùng để lấy sáu mảnh phong ấn, rồi vào Vực Phong Ấn gặp Hắc Long.</li><li>Vườn hoa: dùng xẻng xới ô đất để lấy quà và trồng hoa. Hoa nở lúc 0 giờ và 12 giờ, đem hoa mở chậu tìm món đặc biệt. Rồng Hoa cho đánh năm lượt mỗi ngày, vào phòng thì sức cả phòng cộng lại.</li></ul><div class="hang"><button type="button" class="phu" id="tap-lai">Tập chơi lại</button><button type="button" class="phu" id="troi-sang" aria-pressed="${!!NhapVai.doc(KHOA_TROI)}">Trời luôn sáng</button><a class="phu" href="../../index.html#game">Trang chủ</a></div>`;
    const [x, y] = h.querySelectorAll("input");
    x.oninput = y.oninput = () => Nhac.dat(+x.value, +y.value);
    h.querySelector("h3").before(MucHinh.hang(h));
    $("troi-sang").onclick = (e) => {
      const s = !NhapVai.doc(KHOA_TROI);
      NhapVai.ghi(KHOA_TROI, s);
      e.target.setAttribute("aria-pressed", s);
    };
    $("tap-lai").onclick = () => {
      dongBang();
      tap();
    };
  });
}
