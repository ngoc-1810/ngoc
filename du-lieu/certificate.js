// Mục CHỨNG CHỈ: danh sách cert ký app iOS. Mỗi dòng một cert, bấm vào tải file .p12 + .mobileprovision.
// Thêm cert mới: chép một khối, sửa ten, nhan mật khẩu trong moTa, và hai dòng tep.
themMuc({
  ten: "Chứng chỉ",
  moTa: "Cert ký app iOS. Bấm vào một dòng để tải file về.",
  kieu: "tai",
}, [
  {
    ten: "Yonsei Medical Center",
    moi: "2026-12-21",
    nhan: "Enterprise · hết hạn 19/01/2027",
    anh: "esign.svg",
    moTa: "Chứng chỉ doanh nghiệp (Enterprise) ký app iOS.",
    matKhau: "AppleP12.com",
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
