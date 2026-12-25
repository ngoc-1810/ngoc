// Di Tích Rồng: màn Đấu Ngọc. Đổi hai viên kề nhau, ba viên cùng màu thì rồng tộc ấy ra đòn. Luật ở luat-ngoc.js.

let dauNg = null; // trận đang chơi
const oNgoc = $("ng-ban"),
  mauNgoc = (k) => (k === "tim" ? "#ff5f86" : D.TOC[k].mau);
function moNgoc() {
  const tang = v.dn + 1;
  bang(D.NGOC_DAU.ten, (h) => {
    h.innerHTML = `<p class="ghi-chu">Vuốt một viên để đổi chỗ với viên bên cạnh. Ba viên cùng màu thì <b>rồng tộc đó ra đòn</b>, bốn viên sinh ra viên nổ, năm viên đánh cả bầy. Nổ dây chuyền càng dài đòn càng đau. Viên tim hồi máu cho cả đội.</p>
      <h3>Tầng ${tang}</h3><div class="vs">${hangDoi(DR.doiCua(v))}<b>VS</b>${hangDoi(DR.dichNgoc(tang, D.NGOC_DAU.dot - 1).map((d) => d.x))}</div>
      <div class="hang giua"><button type="button" class="chinh">Vào tầng ${tang}</button><button type="button" class="phu">Đổi đội hình</button></div>
      <p class="ghi-chu">Mỗi tầng ba đợt địch, con số trên đầu địch là còn mấy lượt nữa nó đánh. Ba tầng có kim cương, năm tầng có trứng, tầng ${D.NGOC_DAU.thanQuy} có trứng Thần Quy Long. Đội nhiều tộc khác nhau thì màu nào cũng có rồng đánh.</p>
      <h3>Nộ đầy thì chạm vào rồng để tung chiêu</h3><p class="huong">${Object.entries(D.CHIEU_NGOC)
        .map(([k, K]) => `<span class="toc" style="--m:${D.TOC[k].mau}">${BI(D.TOC[k].bt)}${D.TOC[k].ten}: ${K.ta}</span>`)
        .join("")}</p>`;
    h.onclick = null;
    h.querySelector(".chinh").onclick = vaoNgoc;
    h.querySelector(".phu").onclick = () => moDoi(moNgoc);
  });
}
function vaoNgoc() {
  if (!sanSang()) return;
  dongBang();
  const s = DR.taoNgoc(DR.doiCua(v).map(DR.gonRong), v.dn + 1);
  dauNg = { s, ban: false, vien: new Map(), chon: -1, nhac: 0 };
  oNgoc.innerHTML = "";
  $("man-ngoc").hidden = false;
  document.body.classList.add("trong-tran");
  $("ng-ta").innerHTML = s.ta
    .map(
      (a, i) =>
        `<button type="button" data-i="${i}" style="--m:${D.TOC[a.toc].mau}" aria-label="${an(a.x.ten)}, chiêu: ${D.CHIEU_NGOC[a.toc].ta}"><img src="${R.anh(a.x.loai, a.x.doan, a.x.mac)}" alt="">${BI(D.TOC[a.toc].bt)}<i class="no"><i></i></i></button>`,
    )
    .join("");
  coNgoc();
  dungDich();
  veVien(s.o);
  veTrangThai();
  goiY();
  Nhac.nen("dau");
}
function dongNgoc() {
  dauNg = null;
  clearTimeout(henNhac);
  $("man-ngoc").hidden = true;
  document.body.classList.remove("trong-tran");
  Nhac.nen("dong");
  veVeBanDo();
}
function coNgoc() {
  if (!dauNg) return;
  const q = Math.min(1.5, MucHinh.net()),
    c = DRTran.nen(["may", "nuoc", "lua", "tuyet", "toi"][Math.floor((dauNg.s.tang - 1) / 5) % 5], innerWidth * q, innerHeight * q),
    n = $("cn");
  n.width = c.width;
  n.height = c.height;
  n.getContext("2d").drawImage(c, 0, 0);
}
function dungDich() {
  const { s } = dauNg;
  $("ng-ten").innerHTML = `<b>Tầng ${s.tang}</b> <span>Đợt ${s.w + 1}/${D.NGOC_DAU.dot}</span>`;
  $("ng-dich").innerHTML = s.dich
    .map(
      (d, i) =>
        `<button type="button" data-d="${i}" class="${d.x.trum ? "trum" : ""}" style="--m:${D.TOC[d.toc].mau}" aria-label="Nhắm ${D.LOAI[d.x.loai].ten}"><em></em><img src="${R.anh(d.x.loai, d.x.doan)}" alt=""><span class="thanh">${BI(D.TOC[d.toc].bt)}<i></i></span></button>`,
    )
    .join("");
}
function veTrangThai() {
  const { s } = dauNg;
  [...$("ng-dich").children].forEach((h, i) => {
    const d = s.dich[i];
    if (!d) return;
    h.classList.toggle("ha", d.mau <= 0);
    h.classList.toggle("nham", s.nham === i && d.mau > 0);
    h.querySelector("em").textContent = d.cho;
    h.querySelector("em").classList.toggle("gap", d.cho < 2);
    h.querySelector(".thanh i").style.width = (d.mau / d.max) * 100 + "%";
  });
  [...$("ng-ta").children].forEach((h, i) => {
    h.classList.toggle("day", s.ta[i].no >= 100);
    h.querySelector(".no i").style.width = s.ta[i].no + "%";
  });
  veMau();
}
function veMau(mau = dauNg.s.mau) {
  const { s } = dauNg;
  $("ng-mau").firstChild.style.width = (mau / s.max) * 100 + "%";
  $("ng-mau").lastChild.textContent = `${soDep(mau)} / ${soDep(s.max)}${s.che ? ` · Che ${s.che} lượt` : ""}`;
}
// Đưa các viên về đúng chỗ theo mảng o. Viên mới thì rơi từ trên xuống.
function veVien(o) {
  const { rong: W } = D.NGOC_DAU,
    { vien } = dauNg,
    con = new Set(o.map((x) => x.id)),
    moi = [];
  for (const [id, h] of vien)
    if (!con.has(id)) {
      h.remove();
      vien.delete(id);
    }
  o.forEach((x, i) => {
    let h = vien.get(x.id);
    const cot = i % W,
      hang = Math.floor(i / W);
    if (!h) {
      h = el(
        `<i class="vien ${x.no ? "no-lon" : ""}" data-k="${x.k}" style="--m:${mauNgoc(x.k)};--c:${cot};--h:${x.no ? hang : hang - D.NGOC_DAU.cao}">${BI(x.k === "tim" ? "timLon" : D.TOC[x.k].bt)}</i>`,
      );
      vien.set(x.id, h);
      oNgoc.append(h);
      moi.push(h);
    }
    h.dataset.o = i;
  });
  if (moi.length) void oNgoc.offsetWidth; // cho trình duyệt nhận chỗ xuất phát rồi mới trượt xuống
  o.forEach((x, i) => {
    const h = vien.get(x.id);
    h.style.setProperty("--c", i % W);
    h.style.setProperty("--h", Math.floor(i / W));
  });
}
const cho = (ms) => new Promise((r) => setTimeout(r, ms));
function chuNgoc(cha, chu, mau, to = 1) {
  const h = el(`<span class="chu-ngoc" style="--m:${mau};--to:${to};--x:${Math.random() * 40 - 20}px">${chu}</span>`);
  h.addEventListener("animationend", () => h.remove());
  cha.append(h);
}
const rungLen = (h, ten) => {
  h.classList.remove(ten);
  void h.offsetWidth;
  h.classList.add(ten);
};
async function dienNgoc(ra) {
  const T = dauNg,
    con = () => dauNg === T;
  T.ban = true;
  clearTimeout(henNhac);
  for (const h of oNgoc.querySelectorAll(".goi, .chon")) h.classList.remove("goi", "chon");
  for (const e of ra) {
    if (!con()) return;
    if (e.l === "ban") {
      veVien(e.o);
      await cho(230);
    } else if (e.l === "an") {
      for (const id of e.bo) T.vien.get(id)?.classList.add("an-roi");
      Nhac.phat(e.lien > 3 ? "tien" : "hoa", 1 + e.lien * 0.06);
      if (e.lien > 1) chuNgoc($("ng-san"), `Liền ${e.lien}!`, "#ffe14d", Math.min(2, 1 + e.lien * 0.12));
      await cho(190);
    } else if (e.l === "chieu") {
      Nhac.phat("rong");
      rungLen($("ng-ta").children[e.a], "danh");
      chuNgoc($("ng-san"), D.TOC[e.toc].chieu, D.TOC[e.toc].mau, 1.7);
      await cho(420);
    } else if (e.l === "trung") {
      const h = $("ng-dich").children[e.d];
      if (e.a >= 0) rungLen($("ng-ta").children[e.a], "danh");
      h.querySelector(".thanh i").style.width =
        (T.s.dich[e.d] && !ra.some((x) => x.l === "dot") ? T.s.dich[e.d].mau / T.s.dich[e.d].max : 0) * 100 + "%";
      rungLen(h, "trung");
      chuNgoc(h, soDep(e.n), e.chi ? "#ff5a4a" : e.khac ? "#ffb52e" : D.TOC[e.toc].mau, e.chi ? 1.35 : 1);
      Nhac.phat(e.chi ? "manh" : KEU[e.toc]);
      await cho(130);
    } else if (e.l === "hoi") {
      veMau(e.mau);
      chuNgoc($("ng-mau"), "+" + soDep(e.n), "#7dff7a");
      Nhac.phat("hoi");
      await cho(160);
    } else if (e.l === "dich") {
      await cho(120);
      if (!con()) return;
      rungLen($("ng-dich").children[e.d], "danh");
      rungLen($("ng-san"), "lac");
      veMau(e.mau);
      chuNgoc($("ng-mau"), "-" + soDep(e.n), "#ff5a4a", 1.2);
      Nhac.phat("trung");
      await cho(260);
    } else if (e.l === "dot") {
      await cho(380);
      if (!con()) return;
      dungDich();
      Nhac.phat("mo");
      if (e.w === D.NGOC_DAU.dot - 1) Nhac.nen("trum");
    } else if (e.l === "xao") bao("Hết nước đi, xáo lại bàn ngọc.");
  }
  if (!con()) return;
  veTrangThai();
  if (T.s.xong) {
    await cho(600);
    return con() && hetNgoc();
  }
  T.ban = false;
  goiY();
}
// Nghĩ lâu thì hai viên đi được sẽ nhún nhẹ.
let henNhac = 0;
function goiY() {
  clearTimeout(henNhac);
  henNhac = setTimeout(() => {
    if (!dauNg || dauNg.ban) return;
    const [a, b] = DR.nuocNgoc(dauNg.s).sort((x, y) => y[2] - x[2])[0];
    for (const i of [a, b]) dauNg.vien.get(dauNg.s.o[i].id)?.classList.add("goi");
  }, 7000);
}
function doiVien(a, b) {
  const T = dauNg;
  if (!T || T.ban || !DR.ngocKe(a, b)) return;
  chonVien(-1);
  const cu = T.s.o,
    ra = DR.doiNgoc(T.s, a, b);
  if (ra) return dienNgoc(ra);
  // không ăn được: trượt qua rồi trượt về
  const o = [...cu];
  [o[a], o[b]] = [o[b], o[a]];
  T.ban = true;
  Nhac.phat("loi");
  veVien(o);
  setTimeout(() => {
    if (dauNg !== T) return;
    veVien(cu);
    T.ban = false;
  }, 190);
}
function chonVien(i) {
  for (const h of oNgoc.querySelectorAll(".chon")) h.classList.remove("chon");
  dauNg.chon = i;
  if (i >= 0) dauNg.vien.get(dauNg.s.o[i].id).classList.add("chon");
}
let vuot = null;
oNgoc.addEventListener("pointerdown", (e) => {
  const h = e.target.closest(".vien");
  if (!h || !dauNg || dauNg.ban) return;
  const i = +h.dataset.o;
  if (dauNg.chon >= 0 && DR.ngocKe(dauNg.chon, i)) return doiVien(dauNg.chon, i);
  vuot = { i, x: e.clientX, y: e.clientY };
  chonVien(i);
  Nhac.phat("bam");
});
addEventListener("pointermove", (e) => {
  if (!vuot || !dauNg) return;
  const dx = e.clientX - vuot.x,
    dy = e.clientY - vuot.y,
    { i } = vuot;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < oNgoc.offsetWidth / 18) return;
  vuot = null;
  doiVien(i, i + (Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * D.NGOC_DAU.rong));
});
for (const k of ["pointerup", "pointercancel"]) addEventListener(k, () => (vuot = null));
$("ng-dich").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || !dauNg || !(dauNg.s.dich[b.dataset.d]?.mau > 0)) return;
  dauNg.s.nham = +b.dataset.d;
  Nhac.phat("bam");
  if (!dauNg.ban) veTrangThai();
};
$("ng-ta").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || !dauNg || dauNg.ban) return;
  const ra = DR.chieuNgoc(dauNg.s, +b.dataset.i);
  if (ra) return dienNgoc(ra);
  bao(`${D.CHIEU_NGOC[dauNg.s.ta[b.dataset.i].toc].ta}. Xếp ngọc màu của rồng này để nộ đầy.`);
};
$("ng-ve").innerHTML = BI("thoat");
$("ng-ve").onclick = dongNgoc;
function hetNgoc() {
  const { s } = dauNg,
    thang = s.xong === 1,
    q = DR.xongNgoc(v, s);
  doi();
  dongNgoc();
  Nhac.phat(thang ? "thang" : "thua");
  baoKq(thang, 0, q.qua, {
    ten: thang ? `Qua tầng ${s.tang}!` : "Thua mất rồi",
    chuThua: "Để ý con số trên đầu địch, sắp bị đánh thì xếp viên tim. Đào tạo rồng và khảm ngọc máu cũng giúp trụ lâu hơn.",
    cong: s.ta.map((a) => ({ x: a.x, n: a.st })),
    tiep: vaoNgoc,
    chuTiep: thang ? "Tầng kế tiếp" : "Chơi lại",
    ve: veVeBanDo,
  });
}
