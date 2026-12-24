// Di Tích Rồng: các hòn đảo, đồ trang trí, thức ăn, ngọc.
((D) => {
  const DAO = {
    co: { ten: "Đảo Cỏ Xanh", mua: "co" },
    sanho: { ten: "Đảo San Hô", mua: "sanho" },
    lua: { ten: "Đảo Núi Lửa", mua: "lua" },
    tuyet: { ten: "Đảo Băng Tuyết", mua: "tuyet" },
    may: { ten: "Đảo Trên Mây", mua: "may" },
  };
  // Chỗ bày đồ trên mỗi đảo, tính theo khung 1600 × 900. Chỗ trống hiện biển "Đất trống".
  const CHO = [
    [470, 330],
    [640, 268],
    [830, 246],
    [1010, 272],
    [1165, 350],
    [1215, 470],
    [420, 480],
    [560, 640],
  ];
  const TRANG_TRI = {
    maycuoi: "Mây cầu vồng",
    trungvang: "Trứng vàng",
    caydo: "Cây lá đỏ",
    cayto: "Cây cổ thụ",
    nam: "Nhà nấm xanh",
    chuong: "Chuông cầu may",
    khicau: "Khinh khí cầu",
    xehoa: "Xe chở hoa",
    xuong: "Xương rồng cổ",
    giot: "Suối nước thần",
    hoalam: "Hoa băng lam",
    sanho: "San hô đỏ",
    thong: "Cây thông đèn",
    tuong: "Tượng rồng",
    phale: "Cụm pha lê",
    denlong: "Đèn lồng đá",
  };
  // thich: tộc thích món này thì no và lớn gấp rưỡi.
  const AN = {
    trai: { ten: "Trái mọng", thich: "cay", mau: "#e8456b" },
    khoai: { ten: "Củ khoai nướng", thich: "dat", mau: "#d9883a" },
    nam: { ten: "Nấm điện", thich: "sam", mau: "#f5cf2c" },
    ot: { ten: "Ớt cay", thich: "lua", mau: "#e2361f" },
    ca: { ten: "Cá băng", thich: "bang", mau: "#5bbbe6" },
    mat: { ten: "Mật hoa trời", thich: "sang", mau: "#ffc53d" },
    nho: { ten: "Nho đêm", thich: "toi", mau: "#8353c9" },
  };
  // Mỗi viên cộng một chỉ số. v: cộng mấy phần trăm ở mỗi cấp ngọc (cấp 1 đến 5).
  const NGOC = {
    mau: { ten: "Ngọc Lục", cs: "Máu", mau: "#3ecf5a", v: 8, hinh: 6 },
    danh: { ten: "Ngọc Đỏ", cs: "Sát thương", mau: "#f0364e", v: 7, hinh: 4 },
    hut: { ten: "Ngọc Tím", cs: "Hút máu", mau: "#b04ff0", v: 3, hinh: 5 },
    ne: { ten: "Ngọc Lam", cs: "Né tránh", mau: "#38b6f5", v: 3, hinh: 3 },
    chi: { ten: "Ngọc Vàng", cs: "Chí mạng", mau: "#ffbe2e", v: 5, hinh: 8 },
  };
  Object.assign(D, { DAO, CHO, TRANG_TRI, AN, NGOC });
})((globalThis.DRD ??= {}));
