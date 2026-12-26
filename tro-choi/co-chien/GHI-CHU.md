# Cổ Chiến

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `ai.js` | Computer player |
| `art.js` | All graphics are drawn by code, so the game ships no image files |
| `cay-cong-nghe.js` | Bách khoa dùng chính luật Cổ Chiến, không có bản sao thông số |
| `local.js` | A match against computers without a server: the rooms run in this page and saves go to the browser's database |
| `rooms.js` | Lobbies and matches |
| `rules.js` | Game data used by both the server simulation and the browser |
| `sim.js` | One match |
| `tao-ban-offline.mjs` | Bundler deliberately limited to Cổ Chiến's own JS modules |

## Đã làm

| Việc | Commit | Bằng chứng |
|---|---|---|
| Máy mức Ác mộng biết điều quân: dồn đòn vào con sắp chết, gặp quân đông hơn hẳn thì rút về gom thêm | commit có `mind.lui` trong `tro-choi/co-chien/ai.js` | 62 ván máy đấu máy trên đất liền, thắng máy cũ khoảng 68% (tính cả nửa điểm hoà). Luyện nhiều dân hơn, đánh muộn hơn hay chọn lính khắc hệ đều không khá hơn |
| Menu MIS: mục Tự đánh, gửi lệnh `tuDanh` để `sim.js` cho máy nghĩ hộ, nên phòng online cũng dùng được | commit có `tuDanh` trong `tro-choi/co-chien` | `offline.test.mjs`; hai trình duyệt một phòng |
| Có tiền riêng là đồng cổ: 17 dân tộc phải mở, La Mã, Đại Việt, Ai Cập cho sẵn, giá ở `gia.js`. Khoá chỉ nằm ở sảnh, máy chủ phòng không kiểm tra | commit có `tro-choi/co-chien/gia.js` | `kho-do.test.cjs`; trình duyệt mua thử ở 1366×768 |
| Cổ Chiến: máy từ mức Khó biết Báo động; nhà có dân nấp bắn mạnh hơn (+2) và tính tầm từ mép nhà | commit có `giac` trong `tro-choi/co-chien/ai.js` | Bên bị ép trụ lâu hơn 3–18%, hạ nhiều hơn 10–80% (mỗi phép đo 4–9 cặp trận). Tỉ lệ thắng giữa hai máy không đổi |
| Cổ Chiến: Báo động (dân nấp vào nhà chính, chòi canh và bắn ra), Luyện lặp, ruộng hết tự gieo lại, ngựa tự do thám | commit có `raNgoai` trong `tro-choi/co-chien/sim.js` | 5 bài cuối `may-chu-co-chien/tactics.test.mjs` |
| Cổ Chiến: mức máy cách nhau rõ hơn. Khó thắng Dễ 17–3, Siêu khó thắng Khó 27–5, Ác mộng chỉ hơn Siêu khó một chút (23–17) | `90b4ba7` | `tro-choi/co-chien/ai.js` |
| Cổ Chiến: máy biết đổ bộ ở Quần đảo; lên xuống thuyền được dù bờ kín cây | `e04bad7` | `ferry`, `cuts` trong `tro-choi/co-chien/ai.js`; `pier` trong `tro-choi/co-chien/sim.js`; `may-chu-co-chien/tactics.test.mjs` |
| Cổ Chiến online: ra hiệu, nhắn tin, giữ ghế khi rớt mạng | `4ca4884` | `tro-choi/co-chien/client.js`, `tro-choi/co-chien/rooms.js` |

## Bẫy đã gặp

- Sửa máy Cổ Chiến thì cho máy mới đấu máy cũ, đổi bên từng ván, trên đủ 4 loại bản đồ. Trận kẹt thường do dân số đầy 50 (quân nằm mãi trong hàng chờ) hoặc nhà tự xây bịt lối đi.
- Cổ Chiến: dân đang nấp nằm trong `cargo` của nhà, không có trong `g.units`. Thêm chỗ nào xoá nhà hay đổi chủ nhà thì gọi `raNgoai`. Máy cũng rung chuông: đếm dân phải tính cả dân đang nấp (`folks` trong `ai.js`), nếu không nó luyện thừa. Đừng đặt hạn giờ nấp: hết giờ mà giặc còn đứng ngoài là dân chạy ra chết hết.
- Thủ thành không chơi được trên Quần đảo (giặc đi bộ), `rooms.js` từ chối. Chỗ nào tự bốc bản đồ và chế độ thì phải tránh cặp này: Trận hôm nay từng bốc trúng, bấm vào không vào được trận (sửa 26/12/2026).
