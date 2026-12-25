// Pháo Mây: menu.

const o = (loai, k, ten, mo, chon) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "o";
  b.dataset.k = k;
  b.setAttribute("aria-pressed", chon);
  b.append(PMVe.oHinh(loai, k));
  b.insertAdjacentHTML("beforeend", `${ten ? `<b>${an(ten)}</b>` : ""}${mo ? `<small>${an(mo)}</small>` : ""}`);
  return b;
};
function moTrangBi(dang = "sung") {
  const trong = !demo && minh,
    dangDau = trong && s.win === null;
  bang(
    "Trang bị",
    (h, the) => {
      if (the === "nv") {
        h.innerHTML = '<div class="luoi"></div>';
        for (const k of D.NHAN_VAT) h.firstChild.append(o("nv", k, "", "", hs.nv === k));
        h.firstChild.onclick = (e) => {
          const k = e.target.closest(".o")?.dataset.k;
          if (k) {
            hs.nv = k;
            if (trong) bao("Nhân vật mới dùng từ ván sau");
            xong();
          }
        };
      }
      if (the === "sung") {
        h.innerHTML = `<p class="ghi-chu">${dangDau ? "Đổi súng thoải mái trong lượt của bạn. Ở đây chỉ hiện súng đã mở." : "Súng khoá thì mở bằng hồng ngọc. POW là tuyệt chiêu khi nộ đầy."}</p><div class="luoi rong"></div>`;
        const l = h.querySelector(".luoi");
        for (const [k, x] of Object.entries(D.SUNG)) {
          if (dangDau && !KhoDo.co("sung", k)) continue;
          const b = o("dan", k, x.ten, x.mo, (trong ? minh.vk : hs.vk) === k);
          b.insertAdjacentHTML(
            "beforeend",
            `<span class="chi-so"><i style="--v:${(x.st * (x.lien || x.n || x.phan || 1)) / 5.2}%">Sức</i><i style="--v:${x.r}%">Nổ</i><i style="--v:${x.ho * 1.1}%">Đào</i></span><small class="p">POW: ${an(x.pow.ten)}</small>`,
          );
          l.append(KhoDo.gan(b, "sung", k, x.ten));
        }
        l.onclick = (e) => {
          const k = e.target.closest(".o")?.dataset.k;
          if (!k) return;
          hs.vk = k;
          if (trong) {
            if (!luotToi()) bao("Chờ tới lượt bạn mới đổi được súng");
            else {
              minh.vk = V.get(minh.id).vk = k;
              datGoc(goc);
              veDuoi();
              luu();
              Nhac.phat("mo");
              return dongBang();
            }
          }
          xong();
        };
      }
      if (the === "ban") {
        h.innerHTML =
          '<p class="ghi-chu">Thú bay cạnh bạn, cho một nội tại và một kỹ năng riêng trong trận.</p><div class="luoi rong"></div>';
        const l = h.querySelector(".luoi");
        for (const [k, x] of Object.entries(D.BAN)) {
          const b = o("ban", k, x.ten, x.mo, hs.ban === k);
          b.insertAdjacentHTML("beforeend", `<small class="p">Kỹ năng: ${an(D.KY[x.kn].ten)}</small>`);
          l.append(KhoDo.gan(b, "ban", k, x.ten));
        }
        l.onclick = (e) => {
          const k = e.target.closest(".o")?.dataset.k;
          if (k) {
            hs.ban = k;
            if (trong) bao("Thú mới dùng từ ván sau");
            xong();
          }
        };
      }
      if (the === "cuoi" || the === "mac") {
        h.innerHTML = `<div class="thu-do"></div><p class="ghi-chu">${the === "cuoi" ? "Cưỡi thú ra trận, mỗi con giúp một kiểu." : "Mặc một món mỗi loại, công dụng cộng dồn."} Bấm món đang mặc để cởi ra.</p>`;
        h.firstChild.append(PMVe.hinhNguoi(hs.nv, hs.mac, 120));
        for (const l of the === "cuoi" ? ["cuoi"] : ["canh", "kinh", "dau"]) {
          if (the === "mac") h.insertAdjacentHTML("beforeend", `<h3>${D.TEN_MAC[l]}</h3>`);
          const d = document.createElement("div");
          d.className = "luoi rong";
          for (const [k, x] of Object.entries(D.MAC[l])) d.append(KhoDo.gan(o(l, k, x.ten, x.mo, hs.mac[l] === k), l, k, x.ten));
          d.onclick = (e) => {
            const k = e.target.closest(".o")?.dataset.k;
            if (!k) return;
            hs.mac[l] = hs.mac[l] === k ? "" : k;
            if (trong) bao("Đồ mới dùng từ ván sau");
            xong();
          };
          h.append(d);
        }
      }
      if (the === "ky" || the === "dc") {
        const la = the === "ky",
          kho = la ? D.KY : D.DO,
          ds = la ? D.KY_CHON : Object.keys(D.DO),
          k3 = la ? "kn" : "dc";
        h.innerHTML = `<p class="ghi-chu">${la ? "Súng nào cũng có Liên tục và Lan toả. Chọn thêm <b>ba kỹ năng</b> mang vào trận." : "Chọn <b>ba đạo cụ</b> mang vào trận. Dùng đạo cụ là hết lượt, nhưng tốn ít điểm nên sớm tới lượt lại."} Bấm món mới thì món chọn lâu nhất nhường chỗ.${trong ? " Đổi ở đây thì ván sau mới dùng." : ""}</p><div class="luoi rong"></div>`;
        const l = h.querySelector(".luoi");
        for (const k of ds) {
          const x = kho[k],
            b = document.createElement("button");
          b.type = "button";
          b.className = "o";
          b.dataset.k = k;
          b.setAttribute("aria-pressed", hs[k3].includes(k));
          b.innerHTML = `${BT(x.hinh)}<b>${an(x.ten)}</b><small>${an(x.mo)}</small><small class="p">Tốn ${x.gia} điểm, chờ ${x.cho}</small>`;
          l.append(KhoDo.gan(b, la ? "ky" : "dc", k, x.ten));
        }
        l.onclick = (e) => {
          const k = e.target.closest(".o")?.dataset.k;
          if (k && !hs[k3].includes(k)) {
            hs[k3] = [...hs[k3].slice(1), k];
            xong();
          }
        };
      }
    },
    {
      the: trong
        ? [
            ["sung", "Súng"],
            ["ky", "Kỹ năng"],
            ["dc", "Đạo cụ"],
            ["nv", "Nhân vật"],
            ["ban", "Thú"],
            ["cuoi", "Thú cưỡi"],
            ["mac", "Thời trang"],
          ]
        : [
            ["nv", "Nhân vật"],
            ["sung", "Súng"],
            ["ky", "Kỹ năng"],
            ["dc", "Đạo cụ"],
            ["ban", "Thú"],
            ["cuoi", "Thú cưỡi"],
            ["mac", "Thời trang"],
          ],
      dang,
    },
  );
  const xong = () => {
    Nhac.phat("bam");
    luu();
    veToi();
    veLai();
  };
}
const nhomNut = (ten, ds, v, dat_) => {
  const d = document.createElement("div");
  d.className = "nhom";
  d.innerHTML = `<b>${ten}</b><div class="hang"></div>`;
  for (const [k, t] of ds) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "phu";
    b.textContent = t;
    b.setAttribute("aria-pressed", k === v);
    b.onclick = () => {
      Nhac.phat("bam");
      dat_(k);
    };
    d.lastChild.append(b);
  }
  return d;
};
const KHO_PL = [
    [0, "Dễ"],
    [1, "Thường"],
    [2, "Khó"],
  ],
  MUC = [
    ["de", "Dễ"],
    ["vua", "Vừa"],
    ["kho", "Khó"],
    ["acmong", "Ác mộng"],
  ],
  DS_MAP = [["", "Ngẫu nhiên"], ...Object.entries(D.BAN_DO).map(([k, b]) => [k, b.ten])];
function moDau() {
  bang("Đấu với máy", (h) => {
    const d = (k) => (v) => {
      hs[k] = v;
      luu();
      veLai();
    };
    h.append(
      nhomNut(
        "Số người mỗi đội",
        [1, 2, 3, 4].map((n) => [n, `${n} đấu ${n}`]),
        hs.so,
        d("so"),
      ),
      nhomNut("Máy", MUC, hs.may, d("may")),
      nhomNut("Bản đồ", DS_MAP, hs.map, d("map")),
    );
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chinh to";
    b.textContent = "Vào trận";
    b.onclick = dauMay;
    h.append(b);
  });
}
function moSinh() {
  bang("Sinh tồn", (h) => {
    h.innerHTML = `<p class="ghi-chu">Quái tới mãi không dứt, mỗi đợt một mạnh. Cứ 5 đợt gặp một trùm, hạ xong thì sang bản đồ mới và ai đã gục được đứng dậy. Kỷ lục của bạn: <b>${hs.sinh} đợt</b>.</p>`;
    h.append(
      nhomNut(
        "Máy đi cùng",
        [
          [0, "Một mình"],
          [1, "1 bạn"],
          [2, "2 bạn"],
          [3, "3 bạn"],
        ],
        hs.dong,
        (v) => {
          hs.dong = v;
          luu();
          veLai();
        },
      ),
    );
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chinh to";
    b.textContent = "Bắt đầu";
    b.onclick = batSinh;
    h.append(b);
  });
}
const batSinh = () => batDau({ che: "sinh", map: "", ds: [toiMoi(), ...Array.from({ length: hs.dong }, (_, i) => mayMoi(0, i, "kho"))] });
const theChang = (h, chon) => {
  const l = document.createElement("div");
  l.className = "luoi chang";
  D.CHANG.forEach((c, i) => {
    const q = c.dot[2].find((x) => D.QUAI[x].trum),
      b = document.createElement("button"),
      m = D.BAN_DO[c.map];
    b.type = "button";
    b.className = "o";
    b.style.cssText = `--a:${m.troi[0]};--b:${m.troi[1]}`;
    b.append(PMVe.oHinh("nv", D.QUAI[q].mo, 72));
    b.insertAdjacentHTML(
      "beforeend",
      `<b>${i + 1}. ${an(c.ten)}</b><small>Trùm: ${an(D.QUAI[q].ten)}</small><span class="sao">${[1, 2, 3].map((n) => `<i class="${n <= (hs.sao[i] || 0) ? "co" : ""}">★</i>`).join("")}</span>`,
    );
    b.disabled = i > 0 && !hs.sao[i - 1] && !hs.sao[i]; // qua chặng trước mới mở chặng sau
    b.onclick = () => chon(i);
    l.append(b);
  });
  h.append(l);
};
function moPhieu() {
  bang("Phiêu lưu", (h) => {
    h.append(
      nhomNut(
        "Máy đi cùng",
        [
          [0, "Một mình"],
          [1, "1 bạn"],
          [2, "2 bạn"],
          [3, "3 bạn"],
        ],
        hs.dong,
        (v) => {
          hs.dong = v;
          luu();
          veLai();
        },
      ),
      nhomNut("Độ khó", KHO_PL, hs.muc, (v) => {
        hs.muc = v;
        luu();
        veLai();
      }),
    );
    theChang(h, phieuLuu);
  });
}
// Thử tài: qua bài trước mới mở bài sau, mỗi sao mới được thưởng một lần.
function moThu() {
  bang("Thử tài", (h) => {
    const tong = hs.tai.reduce((a, b) => a + b, 0);
    h.innerHTML = `<p class="ghi-chu">Bia đứng yên, súng cho sẵn, số phát có hạn. Càng ít phát càng nhiều sao, mỗi sao mới được <b>${KhoDo.chu(THUONG_SAO)}</b>. Đã có <b>${tong}/${D.THU_TAI.length * 3}</b> sao.</p><div class="luoi chang"></div>`;
    const l = h.lastChild;
    D.THU_TAI.forEach((c, i) => {
      const b = document.createElement("button"),
        m = D.BAN_DO[c.map];
      b.type = "button";
      b.className = "o";
      b.style.cssText = `--a:${m.troi[0]};--b:${m.troi[1]}`;
      b.append(PMVe.oHinh("dan", c.vk, 40));
      b.insertAdjacentHTML(
        "beforeend",
        `<b>${i + 1}. ${an(c.ten)}</b><small>${an(D.SUNG[c.vk].ten)}, ${c.dan} phát</small><span class="sao">${[1, 2, 3].map((n) => `<i class="${n <= (hs.tai[i] || 0) ? "co" : ""}">★</i>`).join("")}</span>`,
      );
      b.disabled = i > 0 && !hs.tai[i - 1] && !hs.tai[i];
      b.onclick = () => thuTai(i);
      l.append(b);
    });
  });
}
function moCaiDat() {
  bang("Cài đặt", (h) => {
    h.innerHTML = `<label class="keo">Tiếng <input id="cd-am" type="range" min="0" max="1" step=".05" value="${Nhac.am}"></label><label class="keo">Nhạc <input id="cd-nhac" type="range" min="0" max="1" step=".05" value="${Nhac.nhac}"></label>`;
    const f = () => Nhac.dat(+$("cd-am").value, +$("cd-nhac").value);
    $("cd-am").onchange = () => {
      f();
      Nhac.phat("mo");
    };
    $("cd-nhac").oninput = f;
    MucHinh.hang(h);
  });
}
$("nut-cach").onclick = () =>
  bang("Cách chơi", (h) => {
    h.innerHTML = `<ol class="cach"><li><b>Bắn.</b> <span class="chi-cham">Đặt ngón tay</span><span class="chi-may">Nhấn chuột</span> lên nhân vật, kéo ngược hướng muốn bắn như kéo ná, thả ra là bắn. Kéo càng dài đạn bay càng xa. Muốn thôi thì kéo về chỗ cũ rồi thả.</li><li><b>Xem gió.</b> Mũi tên giữa màn hình cho biết gió đẩy đạn về bên nào, số càng lớn đẩy càng mạnh.</li><li class="chi-may"><b>Bàn phím.</b> ↑ ↓ ngắm, giữ phím cách lấy lực, ← → đi, 1–9, 0 và - chọn ô, Q bật POW, E đổi súng, P bỏ lượt, T tua nhanh.</li><li><b>Thanh hành động.</b> Mỗi người một thanh ở góc trái. Ai đầy trước thì tới lượt. Mỗi lượt làm một việc: bắn, dùng đạo cụ, bay hoặc bỏ lượt. Việc nào tốn nhiều điểm thì lâu tới lượt sau, nên đòn nhẹ có khi đánh được hai lần liền.</li><li><b>Kỹ năng.</b> Súng nào cũng có Liên tục và Lan toả, cộng ba kỹ năng bạn chọn và một kỹ năng của thú. Dùng xong phải chờ mới dùng lại được.</li><li><b>Đạo cụ.</b> Mang ba món vào trận. Bấm một lần để xem, bấm lần nữa để dùng.</li><li><b>Hiệu ứng.</b> Câm lặng: chỉ bắn thường được. Trói: không đi, không bay. Mù: chỉ thấy quanh mình. Vỡ giáp: nhận thêm 30% sát thương. Tàng hình: địch không thấy bạn.</li><li><b>Chỉnh lại phát trước.</b> Tới lượt bạn, vòng tròn đứt nét là chỗ bạn thả tay lần trước. Kéo tới đó là bắn y như cũ, từ đó nhích đi một chút để sửa.</li><li><b>Tua nhanh.</b> Bấm nút Tua nhanh lúc chờ thì lượt của người khác chiếu nhanh gấp đôi. Chơi cùng bạn thì không có nút này.</li><li><b>Trứng hẹn giờ.</b> Số trên quả trứng là còn mấy lượt nữa thì nổ. Đứng gần thì đi ra xa.</li><li><b>Đi.</b> Hai nút mũi tên, mỗi lượt đi được một quãng ngắn.</li><li><b>POW.</b> Nộ tăng khi bắn trúng, khi bị đau và mỗi lượt. Đầy 100% thì bật POW để tung tuyệt chiêu.</li><li><b>Đào hố.</b> Bắn thủng đất dưới chân, đối thủ rơi khỏi bản đồ là thua ngay. Trong Phiêu lưu, bạn rơi thì mây đưa lên và mất 1/4 máu.</li><li><b>Cột trời.</b> Thỉnh thoảng giữa bản đồ có một cột đứng ba lượt. Lốc xoáy hất đạn lên cao, bay xa hơn. Cột nắng làm đạn bay qua đau gấp rưỡi. Nổ trong cột sét thì sét đánh thêm kẻ đứng gần. Vệt ngắm và máy đều tính theo cột.</li><li><b>Thú cưỡi, thời trang.</b> Mở Trang bị để chọn thú cưỡi, cánh, kính và đồ đội đầu. Mỗi món thêm một chút sức, công dụng cộng dồn.</li><li><b>Đấu hạng.</b> Thắng thì thêm sao, đủ bốn sao lên bậc. Bậc càng cao máy càng giỏi. Bậc chỉ để khoe, không khoá món đồ nào.</li><li><b>Phát đẹp.</b> Trúng thẳng sau khi nảy, lăn, vòng về, từ rất xa hay từ trên cao rơi xuống thì được thêm 10% nộ.</li><li><b>Đất lạ.</b> Đồi Cối Xay và Mắt Bão gió mạnh hơn. Ở Vương Quốc Thạch, đạn nào cũng nảy thêm một lần. Trạm Vũ Trụ thì trọng lực nhẹ.</li><li><b>Đắp đất.</b> Súng Xôi và đạo cụ Đắp mây làm đất mọc thêm: lấp hố, dựng vách che, hay đứng cho khỏi rơi.</li><li><b>Thử tài.</b> Bắn hết bia bằng số phát cho sẵn, không tính giờ. Số trong vòng tròn cạnh gió là số phát còn lại. Mỗi sao mới được thưởng một lần.</li><li><b>Thùng tiếp tế.</b> Cứ 4 lượt có một thùng rơi xuống. Đi chạm vào hoặc bắn trúng để hồi 300 máu, đầy nộ, có khiên, hay phát sau đau gấp rưỡi.</li></ol><div class="hang"><button class="phu" type="button">Tập chơi từng bước ở trận sau</button></div>`;
    h.querySelector("button").onclick = () => {
      tapLai();
      dongBang();
      bao("Đã bật. Vào trận với máy là có chỉ dẫn.");
    };
  });
function veToi() {
  const b = $("toi");
  b.replaceChildren(PMVe.hinhNguoi(hs.nv, hs.mac, 78), PMVe.oHinh("dan", hs.vk, 46), PMVe.oHinh("ban", hs.ban, 46));
  b.insertAdjacentHTML("beforeend", `<span><b>${an(D.SUNG[hs.vk].ten)}</b>${an(D.BAN[hs.ban].ten)}<em>Bấm để đổi trang bị</em></span>`);
}
$("toi").onclick = () => moTrangBi("nv");
$("nut-dau").onclick = moDau;
$("nut-phieu").onclick = moPhieu;
$("nut-sinh").onclick = moSinh;
$("nut-thu").onclick = moThu;
