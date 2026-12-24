// Tải đồ hoạ, dựng đảo, thả thú rồi mở màn chọn loài.
(async () => {
  const chu = $("tai-chu");
  try {
    kho = await DD.nap(T, renderer, muc, (v) => (chu.textContent = `Đang tải rừng ${Math.round(v * 100)}%`));
    chu.textContent = "Đang dựng đảo";
    await new Promise((ok) => setTimeout(ok, 30));
    st = DD.troi(kho, scene);
    hk = DD.hauKy(kho, st);
    fx = DD.khoi(kho, scene, 406, () => 145 * MucHinh.hat); // 406: đủ chỗ cho mức nhiều hạt nhất
    fx.nen = (x, z) => Math.max(0, caoDat(x, z));
    hat = DD.hatBay(kho, scene);
    dungDao();
    dungDau();
    dungSongDong();
    tg.gio = 9;
    troiLuc();
    doiCo();
    thaHet();
    try {
      const k = localStorage.getItem("dst-chon");
      if (LOAI[k]) chonLoai = k;
    } catch {
      /* máy cấm lưu */
    }
    veDau();
    buocMau(0.01);
    await Thu.nap(chonLoai, { bong: true, long: 0 }).catch(() => {});
    hk.dung(scene, camera);
  } catch (e) {
    console.error(e);
    chu.textContent = "Không tải được đồ hoạ. Kiểm tra mạng rồi tải lại trang.";
    return;
  }
  $("tai").hidden = true;
  Phong.sanSang();
  requestAnimationFrame((t) => {
    truoc = t;
    khung(t + 16);
  });
  TapChoi.tao({
    ten: "dao-sinh-ton",
    dang: () => dangChoi(),
    buoc: [
      {
        cham: "Đặt ngón trái vào vòng tròn rồi kéo để đi. Kéo hẳn lên trên là chạy.",
        chuot: "Bấm W A S D để đi, giữ Shift để chạy.",
        moc: () => ({ x: tg.toi.x, z: tg.toi.z }),
        xong: (m) => xa2(tg.toi, m) > 4,
        chi: () => $("joy"),
      },
      {
        cham: "Vuốt nửa phải màn hình để xoay máy quay quanh con vật.",
        chuot: "Bấm vào màn hình rồi rê chuột để xoay máy quay. Lăn chuột để lại gần, ra xa.",
        moc: () => mq.ngang,
        xong: (m) => Math.abs(goc_(mq.ngang - m)) > 0.6,
      },
      {
        cham: "Bấm nút này để đánh hơi: thấy hướng tới nước, món ăn và thú dữ.",
        chuot: "Bấm Q để đánh hơi: thấy hướng tới nước, món ăn và thú dữ.",
        xong: () => hoiT > 0,
        chi: () => $("hoi"),
      },
      {
        cham: "Tới gần nước hay món ăn thì nút này sáng lên. Bấm để ăn uống, đi chỗ khác là thôi.",
        chuot: "Tới gần nước hay món ăn thì bấm E để ăn uống.",
        moc: () => 0,
        xong: () => tg.toi.an || tg.toi.khat > 95,
        chi: () => $("an"),
      },
      {
        cham: "Nút to là đánh. Ba nút cạnh đó là kỹ năng, lớn lên mới mở đủ.",
        chuot: "Chuột trái là đánh. Phím 1, 2, 3 là kỹ năng, lớn lên mới mở đủ.",
        chi: () => $("danh"),
        ...TapChoi.doc(8),
      },
      {
        cham: "Dòng dưới ô này là việc nên làm, xong thì có thưởng. Bấm ô để xem lộ trình.",
        chuot: "Dòng dưới ô này là bản năng: việc nên làm lúc này, xong thì có thưởng. Bấm L để xem lộ trình lớn lên.",
        chi: () => $("the-toi"),
        ...TapChoi.doc(9),
      },
      {
        cham: "Bấm Kêu gọi rồi chọn tiếng: Gọi bầy để con cùng loài đi theo, Doạ nạt để đuổi, Báo nguy để cả đàn chạy.",
        chuot: "Bấm V rồi 1 để gọi con cùng loài đi theo, 2 để doạ nạt, 3 để báo nguy cho cả đàn chạy.",
        moc: () => keuT,
        xong: (m) => keuT > m,
        chi: () => ($("tieng").hidden ? $("keu") : $("tieng").firstChild),
      },
    ],
  });
})();
