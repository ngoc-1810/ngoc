// Pháo Mây: máy nghĩ nước đi ở luồng riêng. man-hinh/luot.js gửi ván sang, tệp này trả về nước đi.
importScripts(
  ...["sung", "ky-nang", "nhan-vat", "trang-phuc", "hang", "ban-do", "quai", "thu-tai"].map((f) => `du-lieu/${f}.js`),
  "luat.js",
);
onmessage = ({ data: { hoi, s, dat, ho } }) => postMessage({ hoi, m: PM.mayNghi(s, dat, Math.random, ho) });
