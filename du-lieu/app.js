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
  {
    ten: "Bitwarden",
    nhan: "Quản lý mật khẩu miễn phí",
    moTa: "Lưu và tự động điền mật khẩu an toàn, đồng bộ đa thiết bị, mã nguồn mở.",
    link: {
      "iPhone": "https://apps.apple.com/vn/app/bitwarden-password-manager/id1137397744",
      "Android": "https://play.google.com/store/apps/details?id=com.x8bit.bitwarden",
      "Máy tính": "https://bitwarden.com/download/",
    },
  },
  {
    ten: "Obsidian",
    nhan: "Ghi chú & lưu kiến thức bằng Markdown",
    moTa: "Ghi chú nhanh, liên kết các bài viết với nhau như một wiki cá nhân. Dữ liệu lưu trực tiếp trên máy.",
    link: {
      "iPhone": "https://apps.apple.com/vn/app/obsidian-connected-notes/id1557175442",
      "Android": "https://play.google.com/store/apps/details?id=md.obsidian",
      "Máy tính": "https://obsidian.md/download",
    },
  },
  {
    ten: "7-Zip",
    nhan: "Nén và giải nén file nhẹ trên máy tính",
    moTa: "Hỗ trợ .zip, .rar, .7z, .tar cực nhanh, nhẹ và hoàn toàn miễn phí.",
    link: {
      "Máy tính": "https://www.7-zip.org/download.html",
    },
  },
  {
    ten: "RustDesk",
    nhan: "Điều khiển máy tính từ xa",
    moTa: "Thay thế TeamViewer miễn phí, mã nguồn mở, dễ dùng để hỗ trợ bạn bè sửa máy từ xa.",
    link: {
      "iPhone": "https://apps.apple.com/vn/app/rustdesk-remote-desktop/id1581225015",
      "Android": "https://play.google.com/store/apps/details?id=com.carriez.flutter_hbb",
      "Máy tính": "https://rustdesk.com/download",
    },
  },
]);
