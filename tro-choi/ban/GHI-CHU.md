# Bàn chơi (cờ và bài)

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `ai-co.mjs` | AI tìm nước sâu cho cờ vua (cờ tướng ở co-tuong.mjs): alpha-beta, đào sâu dần trong giới hạn thời gian, |
| `ai-tro.mjs` | Máy cho các trò không dùng engine: caro (caro-ai.mjs), ô ăn quan, cờ thú (alpha-beta), tiến lên, sâm lốc (đánh thử nhiều ván giả định) |
| `ai-worker.mjs` | Chạy AI tìm sâu ngoài luồng giao diện để màn hình không đứng khi máy nghĩ lâu |
| `caro-ai.mjs` | Máy caro |
| `caro.mjs` | Cờ caro: bàn 15×15 hoặc 10×10 (5 quân liền hàng thắng) và 3×3 (3 quân liền hàng thắng) |
| `co-the.mjs` | Cờ thế: [số nước phải chiếu bí, thế cờ (FEN, bên dưới đi trước), nước đầu đúng] |
| `co-tuong-hoc.mjs` | Điểm của xe, mã, tượng, sĩ, tướng, pháo, tốt ở từng ô: 10 hàng (từ phía địch) × 5 cột (mép tới giữa), hai bên đối xứng |
| `co-tuong.mjs` | Máy cờ tướng viết bằng JS: dùng cho gợi ý, cờ thế, phân tích ván, và làm máy dự phòng khi trình duyệt không chạy được bộ não trong engine.mj |
| `co-up-may.mjs` | Máy cờ úp: alpha-beta đào sâu dần, có bảng nhớ thế cờ, bỏ lượt thử, rút độ sâu cho nước ít hứa hẹn (cùng cách với co-tuong.mjs) |
| `co-up.mjs` | Cờ úp: bàn cờ tướng, trừ tướng thì mọi quân úp mặt và xáo trộn |
| `engine.mjs` | Bộ não cho máy mức cao và AI VIP: Stockfish 19 (cờ vua), Fairy-Stockfish + mạng nơ-ron (cờ tướng) |
| `hieu-ung.mjs` | Âm thanh tự tổng hợp bằng WebAudio (khỏi tải file) và hiệu ứng dùng chung cho mọi trò |
| `jungle-pieces.mjs` | Emoji màu: nhìn ra con gì ngay cả trên điện thoại, khỏi phải đọc số |
| `ngua.mjs` | One-die Vietnamese variant: 1 or 6 to start, no overtaking, home slots 1–6 |
| `nha-dat.mjs` | Hộp thoại tỉ phú: quản lý nhà đất (xây, bán, cầm, chuộc) và hỏi đổi đất |
| `o-an-quan.mjs` | Ô ăn quan: 10 ô dân (mỗi ô 5 sỏi) và 2 ô quan (mỗi ô 1 quan = 10 điểm) |
| `phan-tich.mjs` | Chấm một ván cờ đã xong từ điểm của từng thế: đồ thị thế trận, nước sai và độ chính xác mỗi bên |
| `phom.mjs` | Phỏm (tá lả): 9 lá mỗi người, người đi trước 10 lá |
| `quan-co-vua.mjs` | Quân cờ vua: ảnh chụp sẵn từ mô hình 3D (anh/quan-vua.webp), 6 cột vua hậu xe tượng mã tốt, hàng trên trắng, hàng dưới đen |
| `sam.mjs` | Sâm lốc: 10 lá, không phân chất, báo sâm, tứ quý chặt heo, ai hết bài trước là xong ván |
| `sw-coi.js` | Máy từng mở Bàn chơi còn giữ file chạy nền cũ tên này |
| `ti-phu.mjs` | Cờ tỉ phú 40 ô theo luật cờ tỉ phú cổ điển, tên đất Việt Nam |
| `thap.mjs` | Leo tháp: tên mười đối thủ, sức máy và luật từng tầng của từng trò |
| `bien-ban.mjs` | Chữ ghi nước đi (cờ tướng: `P2-5`, `M8.7`, `X1/2`), tên khai cuộc, tên nước ở cờ tỉ phú |
| `gia.js` | Giá màu bàn, nền, nỉ, lưng bài, chất quân. Màu nằm ở `tuy-chinh.mjs`, kiểu CSS ở `style.css`, `khung.css`, `bai-ban.css` |
| `tien-len.mjs` | Tiến lên miền Nam đủ luật: bỏ lượt là ra khỏi vòng, đánh tới khi xếp hạng hết, tới trắng, chặt heo, thối heo, cộng điểm qua nhiều ván |
| `tuy-chinh.mjs` | Bảng cài đặt của bàn chơi: tiếng, nhạc, màu nền, màu bàn, kiểu quân, tốc độ hoạt cảnh |
| `xuc-xac.mjs` | Xúc xắc khối lập phương thật bằng CSS 3D: lăn từ mép bàn vào, nảy vài cái rồi ngửa đúng mặt |

## Đã làm

| Việc | Commit | Bằng chứng |
|---|---|---|
| Đấu máy Vô đối được đi lại (leo tháp thì không). Menu MIS: mục Tự đánh, dùng được ở phòng. Sửa `baiAI` nghĩ sai ở phòng online vì tay bài người khác chỉ là số lá | commit có `tuDanh` trong `tro-choi/ban` | cờ vua, cờ tướng, caro bấm đi lại rồi đánh tiếp; hai trình duyệt đánh cờ vua và tiến lên |
| Cờ vua, cờ tướng khó hẳn lên: 600, 1000 nhìn 1–2 nước (trước chỉ chấm một nước), từ 1400 nâng sức bộ não theo bảng `SUC`, Vô đối nghĩ 5 giây, Stockfish chạy nhiều nhân và nghĩ cả trong lượt người chơi; Gợi ý dùng bộ não thật. Caro, Đánh bài, Cá ngựa, Cờ thú: mức Vừa trở lên nhìn sâu hơn, mức Dễ giữ nguyên | commit có `nghiTruoc` trong `engine.mjs` | Máy tự đấu: 600 mới thắng 1000 cũ 20–0 ở cả hai cờ, 1400 mới thắng 1000 mới 11–0 (cờ tướng), 10–0 hoà 2 (cờ vua); caro Vừa mới thắng cũ 19–1 |
| Leo tháp (mọi trò), Kho đồ mua bằng ngọc trai, hai bên chung một máy, biên bản và tên khai cuộc, Thế hôm nay, thêm 38 cờ thế, Tiến lên đếm lá, Phỏm ù khan, cờ vua xếp quân ngẫu nhiên, gợi ý ở cá ngựa và tỉ phú | commit có `tro-choi/ban/thap.mjs` | `thap.test.mjs`, `tien-len.test.mjs`, `sam-phom.test.mjs`, `co-the.test.mjs`; trình duyệt cả 11 trò, sảnh ở 640×360, 740×360, 844×390, 390×844 |
| Cờ úp vào chung thẻ Cờ tướng, đổi kiểu bằng hàng nút `#kieu-bai` như Đánh bài. Mã trò vẫn là `tuong`, `up` | commit có `CO_TUONG` trong `ui.mjs` | trình duyệt ở 390×844, 640×360, 740×360, 844×390, 1366×768 |
| Cờ tướng: đuổi dai thì thua (theo luật châu Á của Fairy-Stockfish), lặp lần hai có lời nhắc | commit có `duoiDai` trong `tro-choi/ban/rules.mjs` | `tro-choi/ban/co-up.test.mjs`; đối chiếu 1.111 vòng lặp ngẫu nhiên với bộ não, lệch 1 |
| Cờ úp: bộ não mới (bảng nhớ, bỏ lượt thử, rút độ sâu), nhìn sâu hơn khoảng 1,5 nước; Siêu khó nghĩ 2,5 giây | commit có `tro-choi/ban/co-up-may.mjs` | `tro-choi/ban/co-up.test.mjs`. Máy mới thắng cũ 59–25, hoà 1 (cùng thời gian nghĩ); Khó thắng Vừa 60–9, Siêu khó thắng Khó 15–3 |
| Caro: bộ não mới (bảng thế, bảng nhớ, chuỗi tứ), Cờ thú: tìm nước nhanh hơn, nhìn sâu gần gấp đôi; Caro, Cờ thú, Ô ăn quan có thêm mức Vô đối | `41b7f2d` | `tro-choi/ban/ai-tro.test.mjs`. Caro mới thắng cũ 14–2, Cờ thú 16–2 (cùng thời gian nghĩ) |
| Cờ vua, cờ tướng: máy từ Elo 1400 dùng bộ não thật (Stockfish 19, Fairy-Stockfish + mạng nơ-ron 5 MB), chỉnh sức theo Elo; thêm mức Vô đối (được đi lại, không gợi ý). Trước đó "Elo 2200" chỉ nhìn 3 nước nên bị người thường thắng | `5e57aad` | `tro-choi/ban/engine.mjs`, `co-tuong.mjs` (máy JS dự phòng), `engine.test.mjs`. Vô đối thắng máy 2200 cũ 6–0 (cờ tướng), 3–0 (cờ vua) |
| Cờ vua: lặp thế 3 lần vẫn hoà sau khi lưu ván hoặc đi lại; tính nước nhanh gấp 5 lần | `c128003` | `moves`, `play` trong `tro-choi/ban/rules.mjs`, `tro-choi/ban/co-the.test.mjs` |
| Cờ tướng: lặp thế 3 lần thì hoà, chiếu dai thì thua; sửa Cờ úp xử nhầm khi bên bị chiếu đi nước lặp cuối; máy và AI VIP tránh nước chiếu dai bị xử thua | `ddd02f0` | `lapThe` trong `tro-choi/ban/co-up.mjs`, `tro-choi/ban/co-up.test.mjs` |
| Bàn chơi: thêm Cờ úp, đấu máy 4 mức và phòng online giấu mặt quân | `9c8ae5a` | `tro-choi/ban/co-up.mjs`, `tro-choi/ban/co-up.test.mjs`, `may-chu-co-chien/tables.mjs` |
| Gộp Tiến lên, Sâm lốc, Phỏm thành một thẻ "Đánh bài"; trong sảnh đổi kiểu bằng hàng nút `#kieu-bai`. Mã trò vẫn là `bai`, `sam`, `phom` để link mời và ván lưu cũ không hỏng | commit có `kieu-bai` | trình duyệt ở 1000×562, 844×390, 640×360, 390×844 |
| Sâm lốc, Phỏm và phòng online Bàn chơi | `a925dea`, `1020ab4` | `tro-choi/ban/sam-phom.test.mjs`, `may-chu-co-chien/tables.test.mjs` |

## Bẫy đã gặp

- `UCI_Elo` của bộ não không phải Elo của người: đặt 1400 thì nó cố tình đi bừa, chỉ ngang máy nhìn 1 nước. Sức từng mức nằm ở `SUC` trong `engine.mjs`. Đo sức thì cho nghĩ từ 150 ms trở lên: ở 25 ms bộ não cờ tướng gần như chưa kịp nghĩ, số ra sai.
- `nghiTruoc` chiếm bộ não tới 20 giây. Mọi lần hỏi nước phải đi qua `engineMove`, hàm này tự dừng nó.
- Leo tháp, trò đông người: số người quyết định độ khó nhiều hơn mức máy. Người chơi mức Vừa thắng khoảng 50% khi 2 người, 33% khi 3 người, 25% khi 4 người (máy tự đấu, 24/12/2026). Đừng xếp tầng 2 người lên trên tầng 4 người.
- Ván xong ngay lúc chia (tới trắng, ù khan) có `ply` bằng 0 nên `feedback` không tính thắng thua. Tháp thì chia lại.
- Hàm kết ván ghi đè `s.note` bằng kết quả: cất nước cuối vào `s.cuoi` trước, biên bản đọc ở đó.
- Cờ thế: người chơi nhớ thế đã giải theo số thứ tự trong `THE`. Thêm thế thì viết xuống cuối, đừng chèn giữa hay xoá.
- `chung` (hai bên một máy): `me` chạy theo lượt, nên chỗ nào cần biết bàn nhìn từ phía ai thì hỏi `nhin()`, đừng hỏi `me`. Bài và cờ úp không có kiểu này vì lộ bài.
- Giá trị trong `OPTIONS` đừng trùng tên hình ở `sanh.js` (`dem`, `mua`, `do`…), nút sẽ hiện hình thay vì chữ.
- Màu ở Kho đồ chỉ để đẹp. Chất quân cờ vua nhuộm bằng biến `--nhuom`: sửa `filter` của `.chess-piece` thì phải giữ `var(--nhuom,)` ở đầu.
- Trong test, gọi máy (`caroAI`, `thuAI`…) một lần rồi mới so. Đặt trong `findIndex` là máy nghĩ lại cho từng ô, máy chậm như GitHub mỗi lần ra một nước khác nên test lúc đạt lúc hỏng.
- Cờ úp: `s.that` là mặt thật của quân úp. Máy không được đọc nó, máy chủ phải gửi bàn qua `giauUp`. Không có xin đi lại online vì sẽ lộ quân.
- `tro-choi/ban/co-tuong-hoc.mjs` là bảng điểm quân học từ mạng nơ-ron, đừng sửa tay. Cờ thế gọi máy với độ sâu giới hạn (dưới 30) thì máy không được tìm tắt, nếu không chấm sai lời giải.
- Bộ não cờ tướng cần trang cross-origin isolated (`sw.js` và `_headers`). Không có thì tự lùi về máy JS.
- Cờ úp: đã thử cho máy nhìn sâu thêm 2 nước (hoà 30–30 với máy cũ) và bốc mặt ngẫu nhiên cho quân úp trong cây (thua 13–25). Cả hai không hơn nên bỏ. Máy nằm ở `co-up-may.mjs`, luật ở `co-up.mjs`; sửa máy thì đo bằng ít nhất 60 ván vì trò này nhiều may rủi.
- Máy chấp quân chỉ có khi đấu với máy: nằm ở `chapQuan`, không nằm trong `OPTIONS`, vì `OPTIONS` được gửi lên phòng online.
- Dựng thế cờ tướng, cờ úp thì đừng để hai tướng lộ mặt nhau, nước đi sẽ bị tính là sai luật.
