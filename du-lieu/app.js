// Mục APP, trình bày kiểu danh sách. Biểu tượng vuông để trong thư mục anh/app.
// Cách thêm: xem du-lieu/README.md.
themMuc({
  ten: "App",
  moTa: "Những app mình thấy đáng có trong máy.",
  kieu: "danh-sach",
}, [
  {
    ten: "VLC",
    nhan: "Xem phim, nghe nhạc",
    anh: "vlc.jpg",
    moTa: "Mở được hầu hết định dạng video và nhạc, không cần chuyển đổi trước. Miễn phí, mã nguồn mở.",
    link: {
      "iPhone": "https://apps.apple.com/vn/app/vlc-media-player/id650377962",
      "Android": "https://play.google.com/store/apps/details?id=org.videolan.vlc",
      "Máy tính": "https://www.videolan.org/vlc/",
    },
  },
  {
    ten: "LocalSend",
    nhan: "Gửi file qua Wi-Fi",
    anh: "localsend.jpg",
    moTa: "Gửi ảnh và file giữa điện thoại với máy tính khi cùng mạng Wi-Fi. Không cần tài khoản, không qua máy chủ.",
    anhThem: ["localsend-2.jpg"],
    link: {
      "iPhone": "https://apps.apple.com/vn/app/localsend/id1661733229",
      "Android": "https://play.google.com/store/apps/details?id=org.localsend.localsend_app",
      "Máy tính": "https://localsend.org/download",
    },
  },
]);
