# Bắc Nam Truyền Kỳ

Mọi thứ riêng của trò này nằm trong thư mục này.

## Muốn sửa gì thì mở tệp nào

| Tệp | Có gì |
|---|---|
| `gioi-thieu.js` | Tên, mô tả, cách chơi, ảnh trên trang chủ |
| `bia/` | Ảnh bìa và ảnh chụp của trò |
| `du-lieu/chieu.js` | Ngũ hành, trạng thái và mọi chiêu (cả chiêu thú cưng) |
| `du-lieu/mon-phai.js` | 11 môn phái, tiềm năng, chiêu bị động, trận pháp |
| `du-lieu/trang-bi.js` | 18 ô trang bị, 9 bộ, phẩm chất, ngọc, dòng chỉ số, phù ma, ép chiêu, y phục và màu nhuộm |
| `du-lieu/thu-cung.js` | Thú cưng, thú cưỡi, tư chất |
| `du-lieu/quai.js` | Quái và trùm |
| `du-lieu/phu-ban.js` | Phụ bản và phước lành |
| `du-lieu/bang-hoi.js` | Tâm pháp, mười thành, việc bang, cờ bang |
| `du-lieu/quoc-chien.js` | Hai nước, chín cứ điểm, quân hàm |
| `du-lieu/ky-ngo.js` | 20 chuyện kỳ ngộ, ba đức tính, danh hiệu |
| `du-lieu/che-do.js` | Quân lệnh, thế vận công của từng trùm, bậc Võ Đài, mốc Vạn Yêu Lục |
| `luat.js` | Luật chơi: cách tính, máy đánh. Không vẽ gì |
| `vat-pham.js` | Hình từng món trang bị |
| `vung.js` | Các vùng đất, người, chuỗi nhiệm vụ |
| `canh-vat.js` | Đồ vật dựng thêm ở từng vùng: đèn đá, trúc, bia mộ, san hô… |
| `tuyet-ky.js` | Màn diễn riêng của 11 tuyệt kỹ và 7 đòn vận công của trùm. Đồ nghề dùng chung với Linh Thú ở `tro-choi/man-dien.js`: sửa ở đó thì mở thử cả hai trò |
| `tran-ve.js` | Diễn trận đấu, đồ mặc trên người, hiệu ứng |
| `man-hinh/chung.js` | Biến dùng chung cho mọi tệp trong thư mục man-hinh, và bản lưu. Phải nạp đầu tiên |
| `man-hinh/the-gioi.js` | Thế giới |
| `man-hinh/nhiem-vu.js` | Nhiệm vụ |
| `man-hinh/tran-dau.js` | Trận đấu |
| `man-hinh/bang-hoi.js` | Bang hội, dựng trận cấp 100 chung cho công thành và quốc chiến |
| `man-hinh/quoc-chien.js` | Quốc chiến |
| `man-hinh/choi-chung.js` | Chơi chung |
| `man-hinh/noi-chuyen.js` | Nói chuyện, vào nhà |
| `man-hinh/to-doi.js` | Đội hình |
| `man-hinh/trang-bi.js` | Trang bị |
| `man-hinh/thu-thach.js` | Thử thách |
| `man-hinh/ky-ngo.js` | Gặp kỳ ngộ, sổ kỳ ngộ, danh hiệu trên đầu |
| `man-hinh/che-do.js` | Ngũ Hành Trận, Võ Đài, Vạn Yêu Lục |
| `man-hinh/tap-choi.js` | Tập chơi trận đầu |
| `man-hinh/nut-phim.js` | Nút, phím |
| `man-hinh/vong-lap.js` | Vòng lặp |
| `man-hinh/mo-dau.js` | Mở đầu |
| `style.css`, `index.html` | Kiểu dáng, khung trang |
| `*.test.cjs` | Bài kiểm tra, chạy `node --test tro-choi/ky-hiep/*.test.cjs` |

Các tệp trong `man-hinh` dùng chung biến với nhau: tên khai ở ngoài cùng của tệp này thì tệp kia gọi được, nên đừng đặt trùng tên. Thêm tệp mới vào `du-lieu` hoặc `man-hinh` thì ghi thêm một dòng `<script>` trong `index.html`; tệp dữ liệu thì ghi cả vào `du-lieu/tat-ca.js`.

## Đã làm

Tên tệp ghi ở cột Commit là tên lúc làm việc đó.

| Việc | Commit | Bằng chứng |
|---|---|---|
| Máy khôn hơn: `nghiSau` trong `luat.js` đánh thử 5 nước tốt nhất rồi mới chọn (`gioi` = 2: phe mình, Võ Đài, các chế độ khó nhất). Menu MIS: mục Tự đánh, dùng được ở phòng | commit có `tuDanh` trong `tro-choi/ky-hiep` | đấu 128 trận đội hình ngang nhau, thắng máy cũ khoảng 63%; mỗi lượt nghĩ trung bình 12 ms; hai trình duyệt tỷ thí, hai máy cùng kết quả |
| Phái thứ 11 Cầm Sư (6 chiêu, cổ cầm, màn diễn riêng). Mỗi trùm vận công ra một chiêu riêng, phá được thì cả đội +12 nộ. Quân lệnh cho đồng đội (Tuỳ ý, Dồn đòn, Giữ đội). Sát thương dự kiến dưới thanh máu, đếm đòn, quay chậm lúc hạ kẻ cuối, bảng kể công cuối trận. Ngũ Hành Trận (5 cửa tự chọn thứ tự, Ma Tôn đổi hành mỗi hiệp), Võ Đài 8 bậc, Vạn Yêu Lục 45 con. Tập chơi 6 bước. Sửa lỗi chơi chung: bạn ra lệnh xong trước khi máy chủ trận diễn xong thì lệnh bị bỏ, cả hai đứng chờ khoảng 30 giây mỗi hiệp | commit có `doMaTon` trong `luat.js` | `ky-hiep.test.cjs`. Máy đánh máy 1.500 trận: 11 phái thắng 45–55%. Ác mộng 43–100% (trước đó 43–100%). Ngũ Hành Trận ở cấp 100: đúng thế khắc khoảng 87%, sai thế khoảng 60%. Võ Đài: bậc đầu 95%, bậc cuối khoảng 30% khi để máy đánh. Trình duyệt giả lập ở 844×390, 640×360, 1366×768; hai trình duyệt chung phòng ở phụ bản và tỷ thí ra cùng số máu |
| Đổi đồ hoạ giữa ván, cả trong trận đánh (`MucHinh.khiDoi` trong `tro-choi/the-gioi.js`) | commit có `doiMuc` trong `tro-choi/do-hoa.js` | trình duyệt giả lập, đổi qua lại các mức giữa trận: không tải lại trang, không lỗi |
| Đồ phải tự kiếm: hạ quái có lúc rơi đá nâng món kém nhất, trùm chắc chắn rơi (`nhatDo`); giá xu ở `gia.js`. Mô phỏng: hết truyện chính khoảng 144 trận | commit có `tro-choi/kho-do.js` | `kho-do.test.cjs` |
| Mười tuyệt kỹ mỗi chiêu một màn diễn 3D, sàn tối lại, dải chân dung; chín bộ đồ mỗi bộ một dáng vũ khí, vòng hoa văn dưới chân và ba ấn bay quanh người khi mặc đủ 12 món. Chỉ đổi hình, không đổi luật | commit có `tro-choi/ky-hiep/tuyet-ky.js` | `ky-hiep.test.cjs`; trình duyệt diễn đủ 11 màn, diễn xong không còn vật thừa, đèn về như cũ; 390×844, 740×360, 900×500 |
| Kỳ ngộ: 20 chuyện tự nghĩ ở mười vùng, mỗi chuyện ba cách giải quyết (một cách phải đánh), cộng Nghĩa, Trí, Dũng, 9 danh hiệu hiện trên đầu và máy khác thấy. Trùm vận công ở hiệp 3, 7, 11… phải phá thế hoặc Phòng thủ. Liên kích theo tương sinh, hai bên đều dùng được | commit có `phaThe` trong `tro-choi/ky-hiep/luat.js` | `ky-hiep.test.cjs`. Máy đánh máy 30 trận mỗi phụ bản: Thường và Khó 97–100%, Ác mộng 47–100% (trước đó 57–100%), 10 phái thắng 46–57%. Trình duyệt ở 360×640, 390×844, 740×360, 1366×768 và hai máy chung phòng |
| Quốc chiến: chọn Bắc Quốc hay Nam Quốc, giành chín cứ điểm trong 12 lượt; đánh, giữ nơi địch nhắm tới, hoặc dưỡng quân; sáu quân hàm; rủ cả phòng cùng đánh. Không tìm được tài liệu công khai về luật quốc chiến của bản gốc, nên luật này tự dựng | commit có `qcQua` trong `tro-choi/ky-hiep/luat.js` | `ky-hiep.test.cjs` in tỷ lệ thắng; trình duyệt ở 390×844, 740×360; hai trình duyệt cùng một trận |
| Mười một vùng có đồ vật riêng (đèn đá, sạp hàng, bù nhìn, trúc, cổng gỗ, cột đá, xe quặng, người tuyết, bia mộ, dung nham, san hô, đá bay). Ô Thời trang chọn 23 dáng y phục, 10 màu nhuộm, người chơi khác nhìn thấy | commit có `KHCanh` trong `tro-choi/ky-hiep/canh-vat.js` | `ky-hiep.test.cjs`; trình duyệt: cả 11 vùng đi tới được mọi người, trùm, cổng; tỷ thí hai máy đúng; 390×844, 844×390 |
| Bắc Nam Truyền Kỳ: người chơi chỉ cầm một nhân vật và một thú cưng; bốn người kia là tổ đội có tên, mặc bộ riêng, ngọc và phù riêng. Mỗi món có ba dòng chỉ số (chọn hoặc tẩy luyện), thêm 8 loại phù ma, vũ khí toả sáng theo màu phù | commit có `PHU_MA` trong `tro-choi/ky-hiep/du-lieu.js` | `ky-hiep.test.cjs`. Khoảng 13.000 trận: phù thắng nhau 43–56%, dòng chỉ số 44–55%. Hai trình duyệt tỷ thí ra cùng số máu; 390×844, 740×360, 1366×768 |
| Bắc Nam Truyền Kỳ: đồ hoạ và vật phẩm (người dùng chê chưa giống Phong Vân 2). Mỗi món đồ một hình vẽ theo ô, bộ, phẩm; bảng Trang bị có nhân vật mặc đồ ở giữa; giáp vai, miện, ba kiểu cánh, vũ khí +10 phát sáng; khung sơn mài viền vàng; Thiên Phong Thành lát đá, hoa đào, mái ngói ống, cổng tam quan ở mọi lối sang vùng | commit có `vat-pham.js` trong `tro-choi/ky-hiep` | `ky-hiep.test.cjs`; trình duyệt ở 360×640, 390×700, 640×360, 1366×768 |
| Bắc Nam Truyền Kỳ: bang hội. Lập cờ, chọn 3/10 tâm pháp, công mười thành (mỗi thành một luật áp cho cả hai bên), mỗi ngày một thành bị vây và ba việc bang; rủ cả phòng cùng đánh | commit có `doThanh` trong `tro-choi/ky-hiep/luat.js` | `ky-hiep.test.cjs`. Thành đầu thắng gần 40/40, thành cuối khoảng 18–29/40 (đội máy đánh). Hai trình duyệt chung phòng ra cùng số máu; thử chạm ở 360×640, 640×360, 844×390 |
| Bắc Nam Truyền Kỳ: khảm 32 viên ngọc (6 loại), ép chiêu vào 5 món đồ, thú cưng học 3/11 chiêu và có 5 tư chất | commit có `O_EP` trong `tro-choi/ky-hiep/du-lieu.js` | `ky-hiep.test.cjs`. Các loại ngọc thắng nhau 44–56%, tư chất 46–52%, chiêu thú 48–56%; khảm đủ thắng đội không khảm khoảng 60–65% |
| Bắc Nam Truyền Kỳ: đổi lối chơi theo Phong Vân Truyền Kỳ 2 (người dùng chê bản cũ chưa giống). Đánh theo hiệp (tối đa 30), cầm một nhân vật và một thú cưng, bốn trợ thủ máy đánh; địch cột trái, ta cột phải; tiềm năng, cấp chiêu, 10 chiêu bị động, chiêu tự động ba hiệp đầu; Auto treo máy; cả đoàn đi theo ngoài bản đồ | commit có `function hiep` trong `tro-choi/ky-hiep/luat.js` | `ky-hiep.test.cjs`. Tỷ thí kéo dài khoảng 7 hiệp, 10 phái thắng 45–56%; phụ bản Thường 12/12, Khó 11–12/12, Ác mộng 5–12/12; trùm vùng 18–20/20 ở giữa cấp vùng. Hai trình duyệt chung phòng ở phụ bản và tỷ thí ra cùng số máu |
| Đổi tên thành Bắc Nam Truyền Kỳ. Thêm phái Thương Khách, 2 vùng và 2 chương truyện, 4 phụ bản, 9 quái và trùm | commit có `giaoX` trong `tro-choi/ky-hiep/du-lieu.js` | `ky-hiep.test.cjs`. Phụ bản mới: Thường và Khó 10/10, Ác mộng 2–10/10 |
| Bắc Nam Truyền Kỳ: 9 trận pháp, Săn trùm ngày (60 lượt, tính điểm, thách bạn bằng link) | commit có `trumNgay` trong `tro-choi/ky-hiep/luat.js` | `ky-hiep.test.cjs`. Trận pháp thắng Tự Do 49–62% |
| Trò mới Đông Tây Kỳ Hiệp, nay là Bắc Nam Truyền Kỳ (đánh theo lượt 3D, đội 5 người): 9 phái, 54 chiêu, 18 món đồ, 9 vùng, truyện 34 bước, 10 phụ bản ba mức, Tháp, Hầm Mộ, tỷ thí; chơi chung phụ bản và tỷ thí trong phòng | `46eb890` | `tro-choi/ky-hiep/ky-hiep.test.cjs`. Phụ bản Thường 12/12, Ác mộng 4–12/12; 9 phái thắng 44–54% |

## Bẫy đã gặp

- Cảnh thật nằm ở `tro-choi/canh-that.js`, chung cho Linh Thú và Bắc Nam, chỉ chạy ở mức Trung và Cao. Nó tải ảnh trong `tro-choi/do-hoa`; tải hỏng thì trả `null` và cảnh tự về cây khối. Thêm loài cây hay loại đất thì sửa bảng `LOAI` và `NEN` trong đó. Thêm ảnh thì khai ở `data-them`.
- Người ở mức Trung, Cao được kéo tỉ lệ trong `dang()` của `tro-choi/nhan-vat.js`. Đồ mặc vẫn dựng theo số đo cũ, đừng tự nhân tỉ lệ thêm lần nữa.
- Thêm tuyệt kỹ thì viết một hàm trùng mã chiêu trong `NHIP` của `tuyet-ky.js`; thiếu thì trận dùng hiệu ứng chung theo hệ. Vật trong màn diễn phải tạo qua `v.ve`, `v.dac`, hình tạo riêng thì bọc `v.rieng`, để `xoa` dọn được khi bỏ trận giữa chừng.
- Thêm bộ đồ thì thêm dáng ở `DANG_BO` (`tran-ve.js`) và hoa văn ở `HOA` (`vat-pham.js`).
- `canh-vat.js` biến ô đất trống thành vật cản sau khi `luoi` tính xong, nên test trong Node không thấy. Sửa nó thì mở từng vùng và gọi `tg.L.toi` để soát lối đi.
- Hình y phục nằm ở `AO` trong `../nhan-vat.js` (dùng chung với Linh Thú). Đang mặc thời trang thì giáp vai và miện của bộ được ẩn.

- Bắc Nam Truyền Kỳ: `KH.hiep(s, lệnh)` tính cả hiệp rồi trả về danh sách sự kiện, `tran-ve.js` diễn lại, chủ trận gửi chính danh sách đó cho bạn. `s.cho` là đang chờ ra lệnh; sang đợt quái mới thì `s.hiep` đếm lại, `s.lan` thì không. Sửa luật thì đo lại bằng test, đừng chỉ nhìn.
- Bắc Nam Truyền Kỳ: thú cưng phải đứng ngay sau chủ trong danh sách `phe0`, `phe1` (`them` lấy người liền trước làm chủ), và chủ phải có `coThu`. Thú có `tc`, quái có `q`, người có `p`: đếm người (số sao, cỡ đội) thì lọc theo `p`.
- Hình món đồ: `KHVP.hinh(ô, món, vũ khí)` trong `vat-pham.js`. Thêm bộ mới thì thêm hoa văn ở `HOA` và kiểu cánh ở `KIEU_CANH` (`tran-ve.js`).
- Bắc Nam Truyền Kỳ: thắng ở chế độ nào cũng gọi `viecXong(loại)` để tính việc bang. Tâm pháp chỉ cộng trong `doiTran` và công thành, không cộng ở tỷ thí hay săn trùm ngày (điểm phải so được với nhau). Khách thua trận công thành thì không mất gì.
- Bắc Nam Truyền Kỳ: `G.do` là đồ của người chơi. Đồng đội mặc `KH.doBan(người, G.do)`: cùng phẩm và cường hoá, bộ theo `bo` của họ. Trong trận chỉ đồng đội có `u.bo`, tìm đồ của ai thì gọi `macU`. Món đồ có `n` (ngọc), `k` (chiêu ép), `pm` (phù ma), `l` (ba dòng chỉ số, `null` là theo bộ); thú cưng có `ch`, `tc`. Tạo món mới thì chép lại các trường này, đừng chỉ ghi `{ b, p, c }`.
- `PHUBAN`, `CHUYEN` của Bắc Nam Truyền Kỳ và `CHANG` của Pháo Mây: chỉ nối thêm vào cuối, vì bản lưu ghi theo số thứ tự.
- Máy quay cố định: nhìn chéo từ trên xuống, góc 45 độ, như bản gốc. Người chơi không xoay được, đây là yêu cầu của người dùng. Góc nằm ở `khoa` trong `man-hinh/chung.js`.
- Quốc chiến: `t.nham` là nơi địch sẽ đánh cuối lượt, chọn trước để người chơi thấy mà giữ. Địch mạnh dần theo số chiến dịch đã thắng (`t.kho`). Đổi `CU_DIEM` thì đường nối phải ghi ở cả hai đầu.
- `KY_NGO` chỉ nối thêm vào cuối: `G.kn[i]` ghi lựa chọn (1–3) theo số thứ tự. Danh hiệu tính lại từ `G.kn`, không lưu riêng cái nào đã có.
- Trùm vận công: `u.van` là phần thế còn lại, `u.the` là lúc đầu, `u.vo` là vừa bị phá nên mất lượt. Sửa `VAN` hay sức của chiêu `vanCong` thì đo lại Ác mộng.
- Mã phái phải trùng tên một dáng y phục trong `AO` của `../nhan-vat.js` (Cầm Sư dùng `tien`). Vũ khí mới thì thêm ở `vuKhi`, `NGU` (`tran-ve.js`) và `VK` (`vat-pham.js`).
- Chiêu vận công của trùm phải có mã bắt đầu bằng `van`, có `don: 1`, và có màn diễn cùng tên trong `tuyet-ky.js`. Trùm không ghi ở `VAN_TRUM` thì dùng Thiên Địa Chấn.
- `s.ql` là quân lệnh, chỉ đặt khi đánh một mình. Chơi chung thì để `null` và ẩn nút, vì đội là của mọi người.
- Ấn khắc của Ngũ Hành Trận phải nhân vào chỉ số cuối (`themAn`). Cộng qua `congDo` thì gần như không thấy gì, vì đồ xịn đã cộng tới vài trăm phần trăm.
- Lệnh của bạn trong phòng có thể tới lúc máy chủ trận còn đang diễn: `nhanLenh` giữ lại ở `tran.som` để dùng cho hiệp kế. Đừng bỏ.
- `ketMan` chờ người chơi bấm Tiếp tục, đang Auto thì tự qua sau 5 giây trận. Script thử phải bấm `#k-ket .chinh`.
- Mốc Vạn Yêu Lục thưởng đúng lúc số đếm bằng mốc. Đổi số ở `MOC_YEU` thì người đã qua mốc cũ không được thưởng bù.
- Giao dịch giữa người chơi không làm: bản lưu nằm trên từng máy, ai cũng tự sửa được nên đổi đồ không công bằng.
