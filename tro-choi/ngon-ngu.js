(() => {
  "use strict";
  const KEY = "webshare-lang";
  const ALLOWED = new Set(["vi", "en"]);
  const DICT = {
    // Common
    "← Trang chủ": "← Home",
    "Trang gốc": "Source",
    "Toàn màn hình": "Fullscreen",
    "Không tìm thấy game": "Game not found",
    // ban/index.html
    "Chơi với máy": "Play vs AI",
    "Tạo phòng mời bạn": "Create Room",
    "Vào phòng": "Join Room",
    "Bật mic": "Turn mic on",
    "Tắt mic": "Turn mic off",
    "Bật mic nói với đồng đội": "Turn mic on to talk to your team",
    "Đã tắt mic": "Mic off",
    "Mic đang bật, đồng đội nghe được bạn": "Mic is on, your team can hear you",
    "Mic đang bật. Chưa có đồng đội trong phòng": "Mic is on. No teammates in the room yet",
    "Rời bàn": "Leave",
    "Luật chơi": "Rules",
    "Cờ thế": "Puzzles",
    "Bạn đi trước. Chiếu bí trong đúng số nước ghi trên thế, máy sẽ chống đỡ hết sức.": "You move first. Checkmate within the given number of moves; the AI defends as well as it can.",
    "Chiếu bí trong 1 nước": "Mate in 1",
    "Chiếu bí trong 2 nước": "Mate in 2",
    "Chiếu bí trong 3 nước": "Mate in 3",
    "Giải đúng!": "Solved!",
    "Thế sau": "Next puzzle",
    "Thử lại": "Try again",
    "Hai người · Chơi theo lượt": "2 players · Turn-based",
    "2–4 người · Chơi theo lượt": "2–4 players · Turn-based",
    "2 người": "2 players",
    "3 người": "3 players",
    "4 người": "4 players",
    "Dễ": "Easy",
    "Khó": "Hard",
    "Siêu khó": "Super Hard",
    "Chọn ván mới": "New Game",
    "Sao chép mã": "Copy Code",
    "Đấu với máy": "vs AI",
    "Lượt của bạn": "Your turn",
    "Máy đang nghĩ…": "AI is thinking…",
    "Bạn thắng!": "You win!",
    "Bạn thua": "You lose",
    "Hòa ván này": "Draw",
    // sảnh Bàn chơi
    "Cờ vua": "Chess",
    "Cờ tướng": "Chinese Chess",
    "Cờ úp": "Blind Chinese Chess",
    "Tiến lên miền Nam": "Southern Tien Len",
    "Tiến lên": "Tien Len",
    "Đánh bài": "Card Games",
    "Cờ cá ngựa": "Horse Race Ludo",
    "Cờ tỉ phú": "Property Tycoon",
    "Cờ thú": "Jungle Chess",
    "Cờ caro": "Caro (Five in a Row)",
    "Ô ăn quan": "O An Quan",
    "Chiếu hết vua đối thủ. Máy đấu được từ Elo 600 tới 2200.": "Checkmate the enemy king. The AI plays from Elo 600 to 2200.",
    "Xe, pháo, mã qua sông vây tướng. Chữ Hán hoặc chữ Việt tuỳ chọn.": "Cross the river and trap the general. Chinese or Vietnamese piece labels.",
    "Mười ba lá trên tay, ai hết bài trước thì thắng.": "Thirteen cards each. First to empty their hand wins.",
    "Tung xúc xắc, đưa đủ bốn ngựa về chuồng.": "Roll the dice and bring all four horses home.",
    "Mua đất, xây nhà, thu tiền thuê cho tới khi đối thủ cạn túi.": "Buy land, build houses and collect rent until rivals go broke.",
    "Tám con thú vượt sông, vào hang đối thủ là thắng.": "Eight animals cross the river. Enter the enemy den to win.",
    "Nối đủ quân liền nhau trước. Có cả bàn 3×3.": "Be first to line up your pieces. Includes a 3×3 board.",
    "Rải sỏi, ăn dân, ăn quan như hồi nhỏ.": "Sow the pebbles and capture, the classic childhood game.",
    "Chơi cùng bạn": "Play with friends",
    "Số người chơi": "Players",
    "Sức máy (Elo)": "AI strength (Elo)",
    "Độ khó máy": "AI difficulty",
    "Tạo phòng rồi gửi mã 8 số cho bạn bè, hoặc nhập mã bạn bè đưa.": "Create a room and share the 8-digit code, or enter a friend's code.",
    // co-chien/index.html
    "Dân tộc": "People",
    "Cây công nghệ": "Tech tree",
    "Tên của bạn": "Your name",
    "Bạn bè đã có phòng?": "Joining a friend?",
    "+ Thêm máy": "+ Add AI",
    "Chọn lại": "Back",
    "Bắt đầu": "Start",
    "Bản đồ": "Map",
    "Kiểu chơi": "Mode",
    "Bắt đầu từ": "Starting age",
    "Cách chơi": "How to play",
    "Cài đặt": "Settings",
    "Tạm dừng": "Pause",
    "Lưu": "Save",
    "Đầu hàng": "Resign",
    "Dừng": "Stop",
    " chỉ đội": " team only",
    // dua-xe/index.html
    "Phòng đua": "Race Room",
    "Tay đua": "Rider",
    "Đang dựng phố…": "Loading street…",
  };
  const REVERSE = Object.fromEntries(Object.entries(DICT).map(([k, v]) => [v, k]));

  let current = "vi";
  try {
    const saved = localStorage.getItem(KEY);
    if (ALLOWED.has(saved)) current = saved;
  } catch {}

  function translateText(lang) {
    document.documentElement.lang = lang;
    const map = lang === "en" ? DICT : REVERSE;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent || parent.tagName === "SCRIPT" || parent.tagName === "STYLE" || parent.id === "lang-switch") continue;
      const raw = node.nodeValue;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      if (Object.hasOwn(map, trimmed)) {
        node.nodeValue = raw.replace(trimmed, map[trimmed]);
      } else if (Object.hasOwn(map, raw)) {
        node.nodeValue = map[raw];
      }
    }
  }

  function setLang(lang) {
    if (!ALLOWED.has(lang)) lang = "vi";
    current = lang;
    try { localStorage.setItem(KEY, lang); } catch {}
    translateText(lang);
    const sel = document.getElementById("lang-switch");
    if (sel && sel.value !== lang) sel.value = lang;
  }

  function mount() {
    if (document.getElementById("lang-switch")) return;
    const sel = document.createElement("select");
    sel.id = "lang-switch";
    sel.setAttribute("aria-label", "Ngôn ngữ / Language");
    sel.style.cssText =
      "font:inherit;font-size:13px;padding:4px 6px;border-radius:6px;border:1px solid rgba(255,255,255,.25);background:rgba(15,23,42,.85);color:#fff;cursor:pointer;";
    sel.add(new Option("Tiếng Việt", "vi"));
    sel.add(new Option("English", "en"));
    sel.value = current;
    sel.onchange = () => setLang(sel.value);

    const header = document.querySelector("header");
    if (header) {
      header.append(sel);
    } else {
      sel.style.position = "fixed";
      sel.style.top = "8px";
      sel.style.right = "8px";
      sel.style.zIndex = "9999";
      document.body.append(sel);
    }
    if (current === "en") translateText("en");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
  window.WEBSHARE_LANG = { get: () => current, set: setLang };
})();
