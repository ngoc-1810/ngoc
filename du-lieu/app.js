// Mục APP: ứng dụng để tải về máy. Tệp cài để trong thư mục tai.
// Cloudflare không nhận tệp quá 25 MB nên tệp phải cắt mảnh: split -b 20m --numeric-suffixes=1 -a 1 QuanLy.apk tai/QuanLy.apk.
// Số mảnh và độ nặng ghi ở TAI trong may-chu-tai-khoan/index.mjs, chỗ nối các mảnh lại lúc gửi.
themMuc({
  ten: "App",
  moTa: "Ứng dụng tải về máy.",
  kieu: "danh-sach",
}, [
  {
    ten: "Quản lý",
    nhan: "Thu chi, lịch nhắc",
    anh: "quan-ly.png",
    moi: "2026-12-26",
    moTa: "Ghi thu chi theo từng ví, chụp hoá đơn để tự điền số tiền, xem tổng kết, xuất PDF, đặt lịch nhắc việc. Dữ liệu lưu trên máy, đăng nhập thì lưu thêm lên tài khoản. Bản 1.1.0. Android 7 trở lên, nặng 72 MB. iPhone từ iOS 16.4, nặng 17 MB, phải ký trước khi cài.",
    cachLam: [
      "Android: bấm “Tải cho Android”, mở tệp QuanLy.apk trong mục Tải xuống. Máy hỏi thì cho phép trình duyệt cài ứng dụng không rõ nguồn gốc, rồi bấm Cài đặt.",
      "iPhone: bấm “Tải cho iPhone” để lấy tệp QuanLy.ipa. Tệp này chưa ký nên không cài thẳng được: mở bằng công cụ ký app (ví dụ Esign, Feather), ký bằng chứng chỉ của bạn rồi cài.",
      "Mở app và cho phép thông báo để nhận lời nhắc.",
      "Đang dùng bản 1.0.0 thì cài đè lên, đừng gỡ bản cũ: gỡ app là mất dữ liệu chỉ lưu trên máy.",
    ],
    link: {
      "iPhone": "api/tai/QuanLy.ipa",
      "Android": "api/tai/QuanLy.apk",
    },
  },
]);
