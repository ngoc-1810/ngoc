// Mục CHỨNG CHỈ: file ký app iOS (.p12 + .mobileprovision) để tải về. Chỉ có chữ và nút tải.
themMuc({
  ten: "Chứng chỉ",
  moTa: "Chứng chỉ ký app iOS để tải về và dùng với công cụ ký.",
  kieu: "meo",
}, [
  {
    ten: "Yonsei Medical Center",
    moTa: "Chứng chỉ doanh nghiệp (Enterprise) ký app iOS. Mật khẩu file .p12: AppleP12.com. Hết hạn 19/01/2027.",
    tep: [
      { ten: "Chứng chỉ .p12", file: "chung-chi/yonsei-medical-center.p12" },
      { ten: "Hồ sơ .mobileprovision", file: "chung-chi/yonsei-medical-center.mobileprovision" },
    ],
    cachLam: [
      "Tải cả hai file .p12 và .mobileprovision về máy.",
      "Mở công cụ ký app (ví dụ Esign, Feather) trên iPhone.",
      "Thêm chứng chỉ: chọn file .p12, nhập mật khẩu AppleP12.com, rồi chọn file .mobileprovision.",
      "Dùng chứng chỉ vừa thêm để ký và cài file IPA.",
    ],
  },
]);
