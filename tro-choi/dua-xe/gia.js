// Đua xe: xe càng khoẻ càng đắt, tính theo mô-men xoắn. Bốn xe phổ thông cho sẵn. Màn sự nghiệp bắt đi xe khác thì cho mượn.
KhoDo.khai("dua-xe", {
  xe: Object.fromEntries(Object.entries(XE).filter(([k]) => !["wave", "sirius", "future", "vision"].includes(k)).map(([k, x]) => [k, Math.max(300, Math.round((x.mo * 45) / 50) * 50)])),
});
