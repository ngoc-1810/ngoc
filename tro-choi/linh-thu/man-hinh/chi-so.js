// Linh Thú: tính nết, đặc tính, tố chất, rèn luyện trong bảng của từng con.

const TEN_CS = ["Máu", "Công", "Thủ", "Tốc độ"],
  netTa = (n) => (n[1] ? `${LT.CS[n[1]]} +10%, ${LT.CS[n[2]]} −10%` : "Không tăng không giảm");
function nutTinh(bt, ten_, ta, mau, lam, dang = false) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chieu";
  b.style.setProperty("--h", mau);
  b.setAttribute("aria-pressed", dang);
  b.innerHTML = `${BT(bt)}<span><b>${ten_}</b><small>${ta}</small></span>`;
  b.onclick = lam;
  return b;
}
function veDacTinh(h, o, lai) {
  const net = LT.NET[o.tn],
    dac = LT.DAC[o.dt],
    giuMau = (lam) => {
      const day = o.hp >= LT.toiDa(o);
      lam();
      o.hp = day ? LT.toiDa(o) : Math.min(o.hp, LT.toiDa(o));
      Nhac.phat("mo");
    },
    trang = (chu) => {
      h.innerHTML = `<button class="phu nho" type="button">‹ Quay lại</button><p class="ghi-chu">${chu}</p><div class="ch"></div>`;
      h.firstChild.onclick = lai;
      return h.lastChild;
    };
  h.querySelector(".dtinh").append(
    nutTinh("noi", net[0], netTa(net), "#5a7bd8", () => {
      const l = trang("Tính nết tăng một chỉ số và giảm một chỉ số khác.");
      for (const [k, n] of Object.entries(LT.NET))
        l.append(
          nutTinh(
            "noi",
            n[0],
            netTa(n),
            "#5a7bd8",
            () => {
              giuMau(() => (o.tn = k));
              lai();
            },
            k === o.tn,
          ),
        );
    }),
    nutTinh(dac[2], dac[0], dac[1], "#8a4fc8", () => {
      const l = trang(`Đặc tính mà ${an(ten(o))} có thể có. Mỗi con chỉ dùng một.`);
      for (const k of LT.dacCua(o.l))
        l.append(
          nutTinh(
            LT.DAC[k][2],
            LT.DAC[k][0],
            LT.DAC[k][1],
            "#8a4fc8",
            () => {
              giuMau(() => (o.dt = k));
              lai();
            },
            k === o.dt,
          ),
        );
    }),
    nutTinh("cup", `Tố chất ${LT.phanTram(o)}%`, `Rèn luyện ${o.ev.reduce((a, b) => a + b)}/${LT.EV_TONG}`, "#2f9e6f", () => {
      const ve = () => {
        const con = LT.EV_TONG - o.ev.reduce((a, b) => a + b);
        trang(
          `Tố chất có từ lúc sinh, càng gần ${LT.IV_MAX} càng tốt. Rèn luyện tăng khi hạ đối thủ: hạ loài mạnh chỉ số nào thì rèn chỉ số đó. Cứ 4 điểm rèn luyện bằng 1 điểm tố chất. Còn <b>${con}</b> điểm rèn luyện.`,
        ).outerHTML = `<div class="ren">${TEN_CS.map(
          (t, i) =>
            `<div><b>${t}</b><label>Tố chất <output>${o.iv[i]}</output><input type="range" min="1" max="${LT.IV_MAX}" value="${o.iv[i]}" data-iv="${i}" aria-label="Tố chất ${t}"></label><label>Rèn luyện <output>${o.ev[i]}</output><input type="range" min="0" max="${LT.EV_MAX}" step="2" value="${o.ev[i]}" data-ev="${i}" aria-label="Rèn luyện ${t}"></label></div>`,
        ).join(
          "",
        )}</div><div class="hang"><button type="button" class="chinh nho">Tố chất tối đa</button><button type="button" class="phu nho">Rèn lại từ đầu</button></div>`;
        const [a, b] = h.querySelectorAll(".hang button");
        a.onclick = () => {
          giuMau(() => o.iv.fill(LT.IV_MAX));
          ve();
        };
        b.onclick = () => {
          giuMau(() => o.ev.fill(0));
          ve();
        };
        for (const x of h.querySelectorAll("input")) {
          const k = x.dataset.iv ? "iv" : "ev",
            i = +x.dataset[k];
          // Kéo quá số điểm còn lại thì thanh dừng ở mức tối đa cho phép.
          x.oninput = () => {
            const khac = o.ev.reduce((s, n, j) => s + (j === i ? 0 : n), 0);
            if (k === "ev") x.value = Math.min(+x.value, LT.EV_TONG - khac);
            x.previousElementSibling.textContent = x.value;
          };
          x.onchange = () => {
            giuMau(() => (o[k][i] = +x.value));
            h.querySelector("p b").textContent = LT.EV_TONG - o.ev.reduce((s, n) => s + n);
          };
        }
      };
      ve();
    }),
  );
}
