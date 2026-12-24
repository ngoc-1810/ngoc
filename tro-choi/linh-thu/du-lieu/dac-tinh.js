// Linh Thú: tính nết, đặc tính (mỗi con có một), và đặc tính của từng hệ.
((D) => {
  // Tính nết: [tên, chỉ số tăng 10%, chỉ số giảm 10%]. Hiền Lành thì không đổi gì.
  const NET = {
    hien: ["Hiền Lành"],
    cung: ["Cứng Rắn", "cong", "toc"],
    lieu: ["Liều Lĩnh", "cong", "thu"],
    bao: ["Táo Bạo", "thu", "cong"],
    khoan: ["Khoan Thai", "thu", "toc"],
    nhat: ["Nhút Nhát", "toc", "cong"],
    voi: ["Hấp Tấp", "toc", "thu"],
  };
  // Đặc tính: tự có tác dụng trong trận. [tên, lời tả, biểu tượng]
  const DAC = {
    don: ["Dồn Sức", "Dưới một phần ba máu thì chiêu cùng hệ mạnh thêm một nửa.", "no"],
    uy: ["Uy Hiếp", "Vừa ra sân là đối thủ bị giảm Công một bậc.", "danh"],
    bay: ["Lơ Lửng", "Chiêu Đất đá không chạm tới được.", "bay"],
    hutnuoc: ["Hút Nước", "Trúng chiêu Nước thì không đau mà hồi 25% máu.", "nuoc"],
    hutdien: ["Hút Điện", "Trúng chiêu Điện thì không đau mà hồi 25% máu.", "dien"],
    tinhdien: ["Tĩnh Điện", "Ai đánh trúng thì 25% bị tê.", "dien"],
    thanlua: ["Thân Lửa", "Ai đánh trúng thì 25% bị bỏng.", "lua"],
    dadoc: ["Da Độc", "Ai đánh trúng thì 25% bị trúng độc.", "doc"],
    nhanh: ["Tăng Tốc", "Cuối mỗi lượt Tốc độ tăng một bậc.", "giay"],
    khoe: ["Cứng Cáp", "Đang đầy máu thì không bị hạ gục bởi một đòn. Một lần mỗi trận.", "giap"],
    kythuat: ["Khéo Léo", "Chiêu có lực từ 60 trở xuống mạnh thêm một nửa.", "danh"],
    ganli: ["Gan Lì", "Đang bị bỏng, độc hay tê thì Công tăng một nửa.", "no"],
    daday: ["Da Dày", "Chiêu Lửa và Băng chỉ còn một nửa.", "giap"],
    lotxac: ["Lột Xác", "Cuối mỗi lượt có 33% tự khỏi trạng thái xấu.", "giai"],
    thichnghi: ["Thích Nghi", "Chiêu cùng hệ mạnh gấp đôi thay vì gấp rưỡi.", "ngoc"],
  };
  // Mỗi hệ hai đặc tính. Loài hai hệ thì chọn được trong cả bốn.
  const DAC_HE = {
    lua: ["don", "thanlua"],
    nuoc: ["don", "hutnuoc"],
    co: ["don", "lotxac"],
    dien: ["tinhdien", "hutdien"],
    bang: ["daday", "kythuat"],
    dat: ["khoe", "uy"],
    bay: ["uy", "nhanh"],
    doc: ["dadoc", "lotxac"],
    ma: ["bay", "nhanh"],
    rong: ["uy", "thichnghi"],
    dau: ["ganli", "kythuat"],
    thuong: ["thichnghi", "daday"],
  };
  Object.assign(D, { NET, DAC, DAC_HE });
})((globalThis.LTD ??= {}));
