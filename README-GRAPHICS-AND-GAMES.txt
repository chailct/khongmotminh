KHÔNG MỘT MÌNH — V5 VISUAL + GAME MERGE

Nguồn: file khongmotminh-v5.zip do người dùng tải lên trong cuộc trò chuyện.
Bản đóng gói này giữ cấu trúc và nội dung thực tế của nguồn v5, đồng thời gia cố vòng đời của mini-game vuốt.

NHỮNG THÀNH PHẦN ĐƯỢC GIỮ / CHẮT LỌC TỪ V5

A. HỆ THỐNG ĐỒ HỌA
- Bộ nhận diện arcade với typography Be Vietnam Pro, màu neon tím/xanh/hồng/đỏ/vàng.
- Artwork CSS riêng cho bốn thẻ game: runner, maze, circuit và support.
- Thẻ game có chỉ số, nhãn thể loại, mô tả, lời nhắc điều khiển và hiệu ứng reveal.
- Modal trò chơi với palette riêng theo từng game.
- Giao diện mobile navigation và các điều khiển cảm ứng.
- HUD điểm, cấp độ, thời gian, trạng thái và thanh tiến trình.

B. BỐN GAME CHÍNH CÓ SẴN
01 Đường chạy chiến lược: chọn kế hoạch xử lý theo đúng trình tự.
02 Giải mã cuộc trò chuyện: phân tích hồ sơ chat và nhận diện hành vi vượt ranh giới.
03 Phòng biên tập 5 giây: ẩn dữ liệu riêng tư, kiểm tra sự đồng ý và sửa sai.
04 Trạm đồng hành: luyện cách lắng nghe và kết nối người hỗ trợ.

C. HAI CHẾ ĐỘ GAME BỔ SUNG ĐƯỢC TÍCH HỢP TỪ V5
05 Vuốt 0/1: phân loại tình huống nguy cơ/an toàn bằng thao tác vuốt hoặc nút, có combo, mạng, đồng hồ và giải thích sau lựa chọn.
06 Lối về điểm tựa (2.5D): chạy trên đường phối cảnh ba làn, thu thập hành động an toàn, né hành động gây tổn thương, điều khiển bằng phím hoặc vuốt.

D. NỘI DUNG CHIẾN DỊCH ĐƯỢC GIỮ
- Bộ 5 bước: Dừng, Không lan truyền, Lưu bằng chứng, Báo cáo, Chia sẻ.
- Kiểm tra 5 giây trước khi đăng: quyền riêng tư, sự đồng ý và cân nhắc tác động.
- Tập trung nhận diện hành vi thay vì phán đoán danh tính.
- Lắng nghe không đổ lỗi; tìm người lớn đáng tin khi cần.
- Bức tường lời nhắn ẩn danh và Firebase được giữ nguyên theo source v5.

SỬA KỸ THUẬT NHỎ
- Quản lý timeout của mini-game Vuốt 0/1 khi đóng hoặc khởi động lại, tránh callback cũ tự chạy sau khi đóng.
- Không thay đổi Firebase config hoặc Firestore Rules.

CÁCH CHẠY
1. Giải nén ZIP.
2. Mở thư mục khongmotminh-main bằng VS Code.
3. Chạy index.html bằng Live Server.
4. Mở mục Arcade. Bốn game chính và hai chế độ bổ sung sẽ xuất hiện.

KIỂM TRA
- Đã chạy `node --check` trên script.js, upgrade.js và upgrade2.js.
- Kiểm tra cú pháp không thay thế cho kiểm thử gameplay trên nhiều trình duyệt/thiết bị.
- Game Lối về điểm tựa là Canvas 2D phối cảnh giả lập chiều sâu (2.5D), không phải WebGL 3D.
- Cần kiểm tra lại Firebase Auth/Firestore trên domain triển khai thực tế trước khi phát hành.
