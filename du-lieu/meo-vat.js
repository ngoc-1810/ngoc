// Mỗi ảnh trong anhBuoc minh họa bước tương ứng trong cachLam.
themMuc({
  ten: "Mẹo vặt",
  moTa: "Mấy chiêu nhỏ dùng hằng ngày.",
  kieu: "meo",
}, [
  {
    ten: "Giảm quảng cáo trên iPhone bằng AdGuard DNS",
    moTa: "Không cần cài thêm ứng dụng. DNS giúp giảm quảng cáo và trình theo dõi, nhưng vẫn có thể gặp quảng cáo trên YouTube, Facebook và TikTok.",
    trangHuongDan: "https://adguard-dns.io/vi/public-dns.html",
    anhBuoc: Array.from({ length: 11 }, (_, i) => `anh/adguard/${i + 1}.jpg`),
    cachLam: [
      "Mở đường dẫn ở trên bằng Safari hoặc tìm “dns adguard” và chọn “Kết nối với máy chủ DNS AdGuard công cộng” trên adguard-dns.io.",
      "Mở Tùy chọn 2 → iOS. Chọn Máy chủ mặc định rồi nhấn Tải xuống hồ sơ cấu hình.",
      "Kiểm tra trang yêu cầu tải là adguard-dns.io rồi nhấn Cho phép.",
      "Khi thấy “Đã tải về hồ sơ”, nhấn Đóng. Bạn cần cài hồ sơ ở bước tiếp theo.",
      "Mở Cài đặt trên iPhone và chọn Đã tải về hồ sơ ngay dưới tài khoản Apple.",
      "Kiểm tra tên AdGuard DNS, mục Xác nhận bởi là *.adguard-dns.com và nội dung là Cài đặt DNS. Nhấn Cài đặt ở góc trên bên phải.",
      "Nếu được hỏi, nhập mật mã mở khóa iPhone ngay trong ứng dụng Cài đặt.",
      "Đọc cảnh báo về việc máy chủ DNS có thể lọc hoặc theo dõi yêu cầu tên miền. Nếu đồng ý, nhấn Cài đặt và xác nhận.",
      "Khi thấy “Đã cài đặt hồ sơ”, nhấn dấu tích màu xanh để hoàn tất.",
      "Vào Cài đặt → Cài đặt chung → Quản lý VPN & thiết bị. Tìm AdGuard DNS trong danh sách hồ sơ.",
      "Kiểm tra dòng DNS. Nếu hiện AdGuard DNS như hình thì máy đã chọn đúng. Nếu chưa, chạm DNS và chọn AdGuard DNS. Để tắt, chọn lại Tự động.",
    ],
  },
  {
    ten: "Giảm quảng cáo trên Android bằng AdGuard DNS",
    moTa: "Dùng được với Wi-Fi và dữ liệu di động. DNS chỉ chặn được một phần quảng cáo. Hình minh họa có thể khác máy bạn tùy hãng và phiên bản Android.",
    anhBuoc: Array.from({ length: 5 }, (_, i) => `anh/adguard/android-${i + 1}.svg`),
    cachLam: [
      "Mở Cài đặt, tìm “DNS riêng tư” hoặc “DNS riêng” rồi chạm vào kết quả tương ứng.",
      "Chọn Tên máy chủ của nhà cung cấp DNS riêng tư để mở ô nhập địa chỉ.",
      "Nhập chính xác dns.adguard-dns.com rồi nhấn Lưu. Không thêm https:// hay dấu cách.",
      "Kiểm tra dòng DNS riêng tư. Nếu thấy dns.adguard-dns.com, bạn đã lưu xong và có thể dừng ở đây.",
      "Tùy chọn • Chỉ khi muốn tắt AdGuard hoặc xử lý lỗi kết nối, mở lại DNS riêng tư, chọn Tự động rồi nhấn Lưu.",
    ],
  },
  {
    ten: "Giải nén file ZIP trên iPhone",
    moTa: "Không cần cài thêm app nào.",
    cachLam: [
      "Mở app Tệp và tìm file ZIP vừa tải.",
      "Chạm vào file ZIP.",
      "iPhone tạo một thư mục cùng tên ngay bên cạnh, mở ra là thấy file.",
    ],
  },
  {
    ten: "Thêm web này ra màn hình chính",
    moTa: "Lần sau mở web bằng một chạm, như mở app.",
    cachLam: [
      "Mở web bằng Safari.",
      "Bấm nút Chia sẻ.",
      "Chọn Thêm vào MH chính, rồi bấm Thêm.",
    ],
  },
]);
