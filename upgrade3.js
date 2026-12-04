(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const mk = (t, c, x) => {
    const e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  };

  /* ================================================================
     1. DỮ LIỆU HƯỚNG DẪN CHI TIẾT 11 MỤC CHO TẤT CẢ 7 TRÒ CHƠI
     (Đối chiếu 100% cơ chế thực tế từ script.js, upgrade.js, upgrade2.js)
     ================================================================ */
  const GUIDES = {
    runner: {
      title: 'ĐƯỜNG CHẠY CHIẾN LƯỢC',
      subtitle: 'GAME 01 · STRATEGY RUNNER',
      icon: '🏁',
      animType: 'lanes',
      animTitle: 'Đổi làn trước khi cổng chạm vạch',
      animDesc: 'Đọc tình huống phía trên, so sánh 3 kế hoạch A / B / C và đưa mũi tên vàng ➤ vào đúng làn an toàn.',
      goal: 'Đọc đúng tình huống trực tuyến, so sánh 3 kế hoạch xử lý và đưa nhân vật vào làn có trình tự hành động an toàn nhất trước khi cổng lao tới vạch.',
      rules: [
        'Mỗi lượt có 5 cổng tình huống (thời gian tổng 80 giây, có 5 giây đầu làm quen thao tác chưa tính giờ).',
        'Mỗi cổng có 3 làn tương ứng 3 kế hoạch A, B, C. Bạn cần chọn kế hoạch đúng cả nội dung lẫn thứ tự xử lý.',
        'Khi cổng chạm vạch: đúng làn được cộng điểm và tăng combo; sai làn mất 1 mạng (tổng 3 mạng ♥♥♥).'
      ],
      steps: [
        'Tận dụng 5 giây làm quen ban đầu để thử chuyển giữa Làn 1, Làn 2 và Làn 3.',
        'Đọc kỹ khung Tình huống ở phía trên màn hình.',
        'Đọc nhanh nội dung 3 thẻ Kế hoạch A (Làn 1), B (Làn 2), C (Làn 3) đang tiến lại gần.',
        'Chuyển mũi tên vàng ➤ sang làn đúng trước khi thẻ chạm vạch bên trái.',
        'Đọc phần giải thích ngắn ở khung Kiến thức bên dưới để rút kinh nghiệm cho cổng tiếp theo.'
      ],
      keyboard: [
        { keys: ['↑', '↓'], desc: 'Di chuyển lên hoặc xuống từng làn một (đi qua được làn giữa)' },
        { keys: ['A', '←', '1'], desc: 'Chọn thẳng Làn 1 (Kế hoạch A)' },
        { keys: ['S', 'Space', '2', 'Enter'], desc: 'Chọn thẳng Làn 2 (Kế hoạch B)' },
        { keys: ['D', '→', '3'], desc: 'Chọn thẳng Làn 3 (Kế hoạch C)' },
        { keys: ['Chuột'], desc: 'Nhấp trực tiếp vào vùng Làn 1, 2 hoặc 3 trên màn chơi' }
      ],
      mobile: 'Vuốt lên hoặc vuốt xuống ngay trên màn chơi để đổi làn, hoặc chạm trực tiếp vào thẻ LÀN 1 / LÀN 2 / LÀN 3 hiển thị bên dưới.',
      legend: [
        { badge: '➤', text: 'Vị trí làn bạn đang chọn' },
        { badge: '♥', text: 'Số mạng còn lại (tối đa 3 mạng)' },
        { badge: '01:20', text: 'Đồng hồ đếm ngược 80 giây (sau 5s làm quen)' },
        { badge: 'Ⅱ / ↻', text: 'Tạm dừng hoặc chơi lại từ đầu' }
      ],
      winCondition: 'Vượt qua đủ 5 cổng với ít nhất 4/5 kế hoạch đúng, còn ít nhất 1 mạng và trước khi hết 80 giây.',
      scoring: 'Mỗi cổng đúng cộng 220 + (combo × 45) điểm. Hoàn thành chiến thắng (≥ 4/5 đúng) được thưởng thêm 550 + (số mạng còn lại × 100) điểm.',
      mistakes: [
        'Bấm theo thói quen mà không đọc kỹ thứ tự hành động (ví dụ: chuyển tiếp ảnh trước khi báo cáo là sai).',
        'Đợi cổng sát vạch mới đổi làn khiến thao tác không kịp.'
      ],
      tips: [
        'Luôn ưu tiên trình tự chuẩn: DỪNG → KHÔNG LAN TRUYỀN → LƯU → BÁO CÁO → CHIA SẺ.',
        'Dùng phím 1 / 2 / 3 hoặc A / S / D nếu muốn nhảy thẳng tới làn mục tiêu thật nhanh.'
      ],
      example: 'Tình huống: “Người mới quen đòi ảnh riêng và bắt giữ bí mật.” → Làn 2 (Kế hoạch B): “DỪNG tương tác → không gửi thêm → chia sẻ với người lớn đáng tin.” là đáp án đúng.'
    },

    detective: {
      title: 'GIẢI MÃ CUỘC TRÒ CHUYỆN',
      subtitle: 'GAME 02 · CHAT INVESTIGATION',
      icon: '🕵️',
      animType: 'chat',
      animTitle: 'Khoanh vùng 3 manh mối vượt ranh giới',
      animDesc: 'Đọc kỹ cả chuỗi 5 tin nhắn để tìm đúng 3 dấu hiệu đáng lo, sau đó chọn cách ứng phó an toàn.',
      goal: 'Phân tích 3 hồ sơ trò chuyện, nhận diện đúng các hành vi dụ dỗ, ép buộc hoặc bắt nạt trực tuyến và chọn cách xử lý an toàn.',
      rules: [
        'Mỗi hồ sơ gồm 2 bước: (1) Đánh dấu đúng 3 tin nhắn chứa dấu hiệu nguy cơ trong 5 tin nhắn; (2) Chọn 1 phương án ứng phó an toàn.',
        'Đừng chỉ nhìn tên tài khoản hay lời khen ban đầu — hãy xét yêu cầu cụ thể mà người kia đưa ra.',
        'Trò chơi không giới hạn thời gian hay số mạng.'
      ],
      steps: [
        'Đọc bối cảnh hồ sơ ở khung trên cùng.',
        'Nhấp/chạm vào từng thẻ tin nhắn có dấu hiệu vượt ranh giới để đánh dấu (✓ ĐÃ ĐÁNH DẤU).',
        'Kiểm tra Bảng manh mối bên phải đã đủ 3/3 ô chưa, rồi bấm nút vàng “KIỂM TRA HỒ SƠ”.',
        'Sau khi qua bước manh mối, đọc 3 Phương án A, B, C và chọn phương án bảo vệ an toàn nhất.',
        'Đọc bài học tổng kết rồi bấm “HỒ SƠ TIẾP THEO” để sang hồ sơ mới.'
      ],
      keyboard: [
        { keys: ['1', '2', '3', '4', '5'], desc: 'Đánh dấu / bỏ đánh dấu nhanh tin nhắn 1–5; hoặc chọn Phương án 1–3' },
        { keys: ['A', 'B', 'C'], desc: 'Chọn nhanh Phương án A / B / C ở bước ứng phó' },
        { keys: ['Enter', 'Space'], desc: 'Kiểm tra hồ sơ hoặc chuyển sang hồ sơ tiếp theo' },
        { keys: ['Esc'], desc: 'Đóng cửa sổ trò chơi' }
      ],
      mobile: 'Chạm vào từng thẻ tin nhắn để đánh dấu (chạm lại để bỏ dấu), sau đó chạm nút “KIỂM TRA MANH MỐI (x/3)” ở bên dưới.',
      legend: [
        { badge: '0/3', text: 'Số tin nhắn bạn đã đánh dấu trên tổng 3 manh mối cần tìm' },
        { badge: '✓ ĐÃ ĐÁNH DẤU', text: 'Tin nhắn đang được chọn là manh mối' },
        { badge: 'KIỂM TRA HỒ SƠ', text: 'Nút xác nhận kiểm tra manh mối đã chọn' }
      ],
      winCondition: 'Giải mã thành công cả 3/3 hồ sơ trò chuyện.',
      scoring: 'Tìm đúng đủ manh mối: +160 điểm. Chọn đúng phương án ứng phó: +120 đến +260 điểm (giảm 35 điểm mỗi lần chọn sai). Kiểm tra manh mối sai trừ 20 điểm; hoàn thành cả 3 hồ sơ thưởng +350 điểm.',
      mistakes: [
        'Đánh dấu nhầm câu chào hỏi/lời khen thông thường chưa có yêu cầu vượt ranh giới.',
        'Chọn phương án “chụp toàn bộ đoạn chat đăng lên mạng” — việc này làm lan truyền thông tin không an toàn.'
      ],
      tips: [
        'Chú ý 4 tín hiệu đỏ: đòi giữ bí mật, rủ nhắn riêng ở app khác, hỏi trường/lịch trình, ép gặp riêng hoặc rủ chuyển tiếp ảnh chế.',
        'Nếu lỡ bấm nhầm tin nhắn, chỉ cần nhấp lại lần nữa để bỏ chọn trước khi bấm Kiểm tra.'
      ],
      example: 'Trong Hồ sơ 1, tin nhắn “Bạn thích chế độ chơi nào nhất?” là câu hỏi bình thường (không chọn), còn “Đừng kể ai nhé, đây là bí mật của hai chúng ta” là manh mối cần đánh dấu.'
    },

    studio: {
      title: 'PHÒNG BIÊN TẬP 5 GIÂY',
      subtitle: 'GAME 03 · 5-SECOND PUBLISH LAB',
      icon: '📸',
      animType: 'shield',
      animTitle: 'Ẩn thông tin riêng tư · Dừng 5 giây',
      animDesc: 'Kiểm tra quyền riêng tư, sự đồng ý trước khi đăng và biết cách sửa sai có trách nhiệm.',
      goal: 'Thực hành làm người biên tập cuối cùng qua 3 tình huống: ẩn dữ liệu riêng tư trước khi đăng ảnh, từ chối đăng tin nhắn riêng và sắp xếp đúng thứ tự sửa sai.',
      rules: [
        'Tình huống 1: Ẩn các chi tiết nhận diện cá nhân/chưa có sự đồng ý, chờ đồng hồ 5 giây kiểm tra rồi quyết định đăng hoặc hủy.',
        'Tình huống 2: Phân biệt tin nhắn riêng tư — không được đăng dù đã che tên.',
        'Tình huống 3: Sắp xếp 4 bước khắc phục khi bài đăng đã gây tổn thương theo đúng trình tự.'
      ],
      steps: [
        'Ở Tình huống 1, nhấp vào các chi tiết nhạy cảm ở cột phải (Khuôn mặt chưa đồng ý, Bảng tên trường, Vị trí đang gắn) để chuyển sang “ĐÃ ẨN ✓”.',
        'Bấm “DỪNG 5 GIÂY ĐỂ KIỂM TRA” và đợi 5 giây tự vấn trước khi chọn Đăng bản đã chỉnh sửa hoặc Hủy bản nháp.',
        'Ở Tình huống 2, cân nhắc quyền riêng tư của tin nhắn riêng để chọn Hủy bản nháp.',
        'Ở Tình huống 3, lần lượt bấm 4 thao tác khắc phục theo đúng thứ tự: Dừng → Gỡ → Xin lỗi → Tìm hỗ trợ.'
      ],
      keyboard: [
        { keys: ['1', '2', '3', '4'], desc: 'Ẩn/hiện chi tiết 1–4, chọn phương án 1–2 hoặc chọn bước sửa sai' },
        { keys: ['Enter', 'Space'], desc: 'Bấm Dừng 5 giây hoặc chuyển sang tình huống tiếp theo' },
        { keys: ['Esc'], desc: 'Đóng cửa sổ trò chơi' }
      ],
      mobile: 'Chạm trực tiếp vào từng thẻ chi tiết để ẩn/hiện, sau đó chạm nút “DỪNG 5 GIÂY ĐỂ KIỂM TRA” hoặc thẻ lựa chọn bên dưới.',
      legend: [
        { badge: 'ĐÃ ẨN ✓', text: 'Chi tiết riêng tư đã được che hoặc gỡ bỏ' },
        { badge: 'CÓ THỂ GIỮ', text: 'Chi tiết không làm lộ danh tính (như ánh sáng/khung cảnh)' },
        { badge: '5 GIÂY', text: 'Khoảng dừng bắt buộc để tự kiểm tra 3 câu hỏi an toàn' }
      ],
      winCondition: 'Hoàn thành cả 3/3 tình huống biên tập và sửa sai.',
      scoring: 'Tình huống 1: +150 điểm khi dừng 5s, +220 (đăng bản sạch) hoặc +180 (hủy). Tình huống 2: +300 điểm khi hủy bản nháp (-50 nếu đăng). Tình huống 3: +90 điểm mỗi bước đúng thứ tự (-25 nếu sai) và +220 điểm khi xong cả 4 bước. Thưởng hoàn thành: +350 điểm.',
      mistakes: [
        'Ẩn nhầm chi tiết không nhạy cảm một cách máy móc hoặc bỏ sót vị trí/tên trường.',
        'Chọn “Che tên rồi đăng” cho đoạn chat riêng tư (tin riêng vẫn là riêng tư dù đã che tên).'
      ],
      tips: [
        'Luôn nhớ 3 câu hỏi 5 giây: Có lộ riêng tư không? Người trong nội dung có đồng ý không? Mình có muốn điều này về mình không?',
        'Ở Tình huống 3, bước đầu tiên luôn là DỪNG bình luận/lan truyền trước khi GỠ và XIN LỖI.'
      ],
      example: 'Ở Tình huống 3, thứ tự bấm đúng là: (1) DỪNG bình luận, chia sẻ → (2) GỠ nội dung → (3) XIN LỖI không biện minh → (4) TÌM người có trách nhiệm hỗ trợ.'
    },

    support: {
      title: 'TRẠM ĐỒNG HÀNH',
      subtitle: 'GAME 04 · SUPPORT NETWORK',
      icon: '🤝',
      animType: 'map',
      animTitle: 'Lắng nghe & nối 2 điểm tựa an toàn',
      animDesc: 'Chọn lời đáp không đổ lỗi và kết nối ít nhất 1 người lớn đáng tin hoặc Tổng đài 111.',
      goal: 'Thực hành cách lắng nghe tôn trọng khi bạn bè gặp chuyện và xây dựng mạng lưới hỗ trợ gồm 2 điểm tựa đáng tin cậy.',
      rules: [
        'Có 3 tình huống. Mỗi tình huống gồm 2 bước: Chọn lời đáp lắng nghe và Nối 2 điểm tựa hỗ trợ.',
        'Trong 2 điểm tựa được chọn, bắt buộc phải có ít nhất 1 người lớn đáng tin (Cha mẹ/Người thân, Thầy cô/Tư vấn, Người chăm sóc) hoặc Tổng đài 111.',
        'Không thể chỉ chọn một mình nhóm bạn bè để tự gánh trách nhiệm.'
      ],
      steps: [
        'Đọc tin nhắn cầu cứu của người bạn ở khung trên.',
        'Chọn 1 trong 3 Lời đáp A, B, C thể hiện sự tin tưởng, không trách móc và không hứa giữ bí mật khi bạn đang gặp nguy hiểm.',
        'Sang màn Bản đồ điểm tựa, nhấp chọn 2 thẻ điểm tựa khác nhau (nhớ có ít nhất 1 người lớn hoặc Tổng đài 111).',
        'Đọc bài học tổng kết và bấm “TÌNH HUỐNG TIẾP THEO”.'
      ],
      keyboard: [
        { keys: ['1', '2', '3', '4', '5'], desc: 'Chọn nhanh Lời đáp 1–3 hoặc nối Điểm tựa 1–5' },
        { keys: ['A', 'B', 'C'], desc: 'Chọn nhanh Lời đáp A / B / C' },
        { keys: ['Enter', 'Space'], desc: 'Chuyển sang tình huống tiếp theo' },
        { keys: ['Esc'], desc: 'Đóng cửa sổ trò chơi' }
      ],
      mobile: 'Chạm vào thẻ Lời đáp phù hợp, sau đó chạm chọn 2 thẻ Điểm tựa trên màn hình cảm ứng.',
      legend: [
        { badge: '✓ ĐÃ NỐI', text: 'Điểm tựa đã được kết nối vào mạng lưới hỗ trợ' },
        { badge: '0/2', text: 'Số điểm tựa đã chọn trong tình huống hiện tại' },
        { badge: '111', text: 'Tổng đài Quốc gia Bảo vệ Trẻ em — miễn phí 24/7' }
      ],
      winCondition: 'Hoàn thành cả 3/3 tình huống lắng nghe và kết nối mạng lưới điểm tựa.',
      scoring: 'Chọn đúng lời đáp lắng nghe: +150 điểm (chọn sai trừ 35 điểm). Kết nối đủ 2 điểm tựa hợp lệ: +220 điểm. Hoàn thành cả 3 tình huống thưởng thêm +350 điểm.',
      mistakes: [
        'Chọn lời đáp “Hứa giữ bí mật tuyệt đối dù có chuyện gì” — bí mật gây nguy hiểm cần được chia sẻ để bảo vệ bạn.',
        'Đổ lỗi cho nạn nhân (“Sao cậu lại tin người đó?”).'
      ],
      tips: [
        'Nếu người lớn đầu tiên chưa lắng nghe, đừng bỏ cuộc — hãy chọn tìm người lớn khác hoặc Tổng đài 111.',
        'Bạn bè là người đồng hành tuyệt vời, nhưng luôn cần thêm một điểm tựa người lớn hoặc chuyên môn.'
      ],
      example: 'Khi bạn nói “Tớ sợ, đừng kể ai nhé”, lời đáp đúng là: “Tớ tin cậu và sẵn sàng lắng nghe... cùng tìm một người lớn cậu tin để được hỗ trợ nhé”, rồi nối Thầy cô + Tổng đài 111.'
    },

    swipe: {
      title: 'VUỐT 0 / 1: NHANH TAY, TỈNH MẮT',
      subtitle: 'GAME 05 · SWIPE 0/1',
      icon: '⚡',
      animType: 'swipe',
      animTitle: 'Vuốt trái = 0 (Nguy cơ) · Vuốt phải = 1 (An toàn)',
      animDesc: 'Phân loại nhanh 10 thẻ tình huống trước khi thanh thời gian vàng chạy hết.',
      goal: 'Phân loại thật nhanh và chính xác 10 thẻ tin nhắn/tình huống: đâu là dấu hiệu Nguy cơ (0) và đâu là hành vi An toàn (1).',
      rules: [
        'Mỗi lượt chơi gồm 10 thẻ ngẫu nhiên. Bạn có 3 mạng (♥♥♥).',
        'Thanh thời gian ở trên cùng đếm ngược cho từng thẻ (bắt đầu từ 8 giây và nhanh dần tới tối thiểu 4,5 giây ở các thẻ sau).',
        'Phân loại sai hoặc hết giờ sẽ mất 1 mạng và bị ngắt chuỗi combo.'
      ],
      steps: [
        'Đọc nhanh câu thoại/tình huống trên thẻ trắng ở giữa màn hình.',
        'Quyết định: nếu là dấu hiệu dụ dỗ, ép buộc, lan truyền xấu → chọn Trái (0 · NGUY CƠ).',
        'Nếu là hành vi tôn trọng riêng tư, lắng nghe, tìm hỗ trợ đúng cách → chọn Phải (1 · AN TOÀN).',
        'Đọc nhanh dòng giải thích phía dưới thẻ rồi chuẩn bị cho thẻ tiếp theo.',
        'Khi kết thúc, có thể bấm “⬇ Thẻ cam kết” để tải hoặc chia sẻ ảnh cam kết cá nhân.'
      ],
      keyboard: [
        { keys: ['←'], desc: 'Chọn 0 · NGUY CƠ (bên trái)' },
        { keys: ['→'], desc: 'Chọn 1 · AN TOÀN (bên phải)' },
        { keys: ['Chuột'], desc: 'Kéo thả thẻ sang trái/phải (> 90px) hoặc bấm 2 nút màu bên dưới' },
        { keys: ['Esc'], desc: 'Đóng trò chơi' }
      ],
      mobile: 'Chạm giữ thẻ và vuốt sang trái (Nguy cơ) hoặc sang phải (An toàn), hoặc chạm trực tiếp 2 nút lớn “← 0 · NGUY CƠ” / “1 · AN TOÀN →”.',
      legend: [
        { badge: '0 · NGUY CƠ', text: 'Màu đỏ — hành vi cần tránh, dừng lại hoặc báo cáo' },
        { badge: '1 · AN TOÀN', text: 'Màu xanh ngọc — hành vi tôn trọng, bảo vệ và hỗ trợ' },
        { badge: 'COMBO ×N', text: 'Chuỗi trả lời đúng liên tiếp giúp tăng điểm thưởng' },
        { badge: '? Hướng dẫn', text: 'Tạm dừng đồng hồ để xem lại hướng dẫn bất cứ lúc nào' }
      ],
      winCondition: 'Hoàn thành hết 10 thẻ khi vẫn còn mạng (đạt từ 80% đúng trở lên nhận danh hiệu “Chiến binh kết nối!”).',
      scoring: 'Mỗi thẻ đúng cộng: 100 + (thời gian còn lại × 10) + (combo × 20) điểm. Kỷ lục cao nhất được lưu tự động trên thiết bị.',
      mistakes: [
        'Thấy câu “Đăng lại ảnh để cảnh báo mọi người” và tưởng là an toàn — thực chất vẫn là phát tán gây tổn thương!',
        'Do dự quá lâu ở các thẻ cuối khi thời gian rút xuống còn 4,5–5 giây.'
      ],
      tips: [
        'Thấy các từ khóa “giữ bí mật”, “ảnh riêng”, “đừng gọi bố mẹ”, “chuyển tiếp” → gần như chắc chắn là 0 · NGUY CƠ.',
        'Giữ nhịp vuốt đều tay để duy trì COMBO ×2, ×3 sẽ giúp điểm tăng rất nhanh.'
      ],
      example: 'Thẻ: “Trước khi đăng ảnh nhóm, tớ hỏi xem ai đồng ý nhé.” → Hành vi tôn trọng sự đồng ý → Vuốt phải (1 · AN TOÀN).'
    },

    '3d': {
      title: 'LỐI VỀ ĐIỂM TỰA (2.5D)',
      subtitle: 'GAME 06 · 2.5D RUNNER',
      icon: '🏃',
      animType: 'lanes',
      animTitle: 'Chạy 3 làn · Nhặt ✓ · Né ✕',
      animDesc: 'Di chuyển qua lại giữa 3 làn đường phối cảnh trong 40 giây để về tới điểm tựa an toàn.',
      goal: 'Điều khiển nhân vật chạy suốt 40 giây trên đường phối cảnh 3 làn, thu thập các hành động an toàn (✓) và tránh các hành vi gây tổn thương (✕).',
      rules: [
        'Tổng thời gian đường chạy là 40 giây. Bạn có 3 mạng (♥♥♥).',
        'Tốc độ vật phẩm tăng dần từ đầu đến cuối chặng.',
        'Chạm thẻ xanh (✓ DỪNG, LƯU, BÁO CÁO, CHIA SẺ, GỌI 111) để ghi điểm; chạm thẻ đỏ (✕ CHUYỂN TIẾP, GỬI ẢNH RIÊNG, GIỮ BÍ MẬT...) sẽ mất 1 mạng.'
      ],
      steps: [
        'Ở màn hình chờ “LỐI VỀ ĐIỂM TỰA”, chạm màn hình hoặc nhấn Space/Enter để bắt đầu chạy.',
        'Quan sát thẻ chữ đang lao tới ở 3 làn (trái, giữa, phải).',
        'Di chuyển nhân vật sang làn có thẻ xanh (✓) hoặc làn trống để né thẻ đỏ (✕).',
        'Giữ ít nhất 1 mạng cho đến khi thanh tiến độ vàng trên cùng đầy 100% (40 giây).'
      ],
      keyboard: [
        { keys: ['Space', 'Enter'], desc: 'Bắt đầu chạy từ màn hình chờ' },
        { keys: ['←', 'A'], desc: 'Chuyển sang làn bên trái' },
        { keys: ['→', 'D'], desc: 'Chuyển sang làn bên phải' },
        { keys: ['Chuột'], desc: 'Nhấp nửa trái màn hình để sang trái, nửa phải để sang phải' },
        { keys: ['Esc'], desc: 'Đóng trò chơi' }
      ],
      mobile: 'Chạm màn hình để bắt đầu; vuốt trái / vuốt phải để đổi làn, hoặc chạm vào bên trái / bên phải màn hình.',
      legend: [
        { badge: '✓ XANH', text: 'Hành động đúng: Dừng, Lưu, Báo cáo, Chia sẻ, Gọi 111' },
        { badge: '✕ ĐỎ', text: 'Hành vi nguy cơ: Chuyển tiếp, Gửi ảnh riêng, Giữ bí mật, Hùa theo' },
        { badge: '♥♥♥', text: 'Số mạng còn lại' },
        { badge: '? Hướng dẫn', text: 'Tạm dừng đường chạy để xem lại hướng dẫn' }
      ],
      winCondition: 'Chạy hết 40 giây mà vẫn còn ít nhất 1 mạng (lives > 0).',
      scoring: 'Mỗi thẻ xanh nhặt đúng: +100 + (combo × 15) điểm. Về đích thành công thưởng thêm 300 + (số mạng còn lại × 100) điểm.',
      mistakes: [
        'Chỉ đứng yên ở làn giữa suốt lượt chơi nên dễ va phải thẻ đỏ xuất hiện ở giữa.',
        'Nhầm lẫn giữa các thẻ màu đỏ và xanh khi tốc độ tăng cao ở 10 giây cuối.'
      ],
      tips: [
        'Ưu tiên né thẻ đỏ (✕) trước, rồi mới tranh thủ nhặt thẻ xanh (✓) để giữ trọn 3 mạng lấy điểm thưởng cuối chặng.',
        'Nhìn xa về phía đường chân trời để chuẩn bị chuyển làn sớm.'
      ],
      example: 'Thẻ xanh “✓ GỌI 111” xuất hiện ở làn phải, thẻ đỏ “✕ CHUYỂN TIẾP” ở làn giữa → Nhấn → hoặc vuốt phải để vừa né thẻ đỏ vừa ăn điểm thẻ xanh.'
    }
  };

  /* ================================================================
     2. GIAO DIỆN HƯỚNG DẪN (#kommGuideOverlay)
     ================================================================ */
  let guideOverlay, guideState = { key: null, activeTab: 0, inGame: false, onStart: null, onClose: null };

  function buildAnimHtml(type) {
    if (type === 'lanes') {
      return `<div class="kg-anim-lanes"><i></i><i class="is-target"></i><i></i></div><div class="kg-anim-dot"></div>`;
    }
    if (type === 'chat') {
      return `<div class="kg-anim-chat"><span></span><span class="is-clue"></span><span class="is-clue"></span></div>`;
    }
    if (type === 'shield') {
      return `<div class="kg-anim-shield"><b>5s</b><span>DỪNG &amp; ẨN</span></div>`;
    }
    if (type === 'swipe') {
      return `<div class="kg-anim-swipe">0 / 1</div>`;
    }
    return `<div class="kg-anim-map"><i></i><i></i><i></i></div>`;
  }

  function ensureGuideDom() {
    if (guideOverlay) return;
    guideOverlay = mk('div', 'kg-overlay');
    guideOverlay.id = 'kommGuideOverlay';
    guideOverlay.hidden = true;
    guideOverlay.setAttribute('role', 'dialog');
    guideOverlay.setAttribute('aria-modal', 'true');
    guideOverlay.setAttribute('aria-labelledby', 'kgTitle');

    guideOverlay.innerHTML = `
      <div class="kg-backdrop" data-kg-close></div>
      <section class="kg-dialog">
        <header class="kg-head">
          <div class="kg-head-title">
            <span class="kg-head-icon" id="kgIcon">✦</span>
            <div>
              <small id="kgSubtitle">HƯỚNG DẪN TRÒ CHƠI</small>
              <strong id="kgTitle">Tên trò chơi</strong>
            </div>
          </div>
          <button class="kg-close" type="button" data-kg-close aria-label="Đóng hướng dẫn">×</button>
        </header>
        <div class="kg-visual">
          <div class="kg-visual-stage" id="kgVisualStage"></div>
          <div class="kg-visual-caption">
            <strong id="kgAnimTitle">Cách chơi nhanh</strong>
            <p id="kgAnimDesc"></p>
          </div>
        </div>
        <div class="kg-tabs" role="tablist" aria-label="Các mục hướng dẫn">
          <button type="button" class="kg-tab is-active" data-kg-tab="0" role="tab" aria-selected="true">1. Mục tiêu &amp; Luật</button>
          <button type="button" class="kg-tab" data-kg-tab="1" role="tab" aria-selected="false">2. Điều khiển &amp; Nút</button>
          <button type="button" class="kg-tab" data-kg-tab="2" role="tab" aria-selected="false">3. Thắng &amp; Tính điểm</button>
          <button type="button" class="kg-tab" data-kg-tab="3" role="tab" aria-selected="false">4. Lỗi, Mẹo &amp; Ví dụ</button>
        </div>
        <div class="kg-body" id="kgBody"></div>
        <footer class="kg-foot">
          <button type="button" class="kg-btn-sec" id="kgRereadBtn">↺ Đọc lại hướng dẫn</button>
          <button type="button" class="kg-btn-pri" id="kgStartBtn">Bắt đầu chơi ↗</button>
        </footer>
      </section>
    `;
    document.body.append(guideOverlay);

    guideOverlay.querySelectorAll('[data-kg-close]').forEach((el) => {
      el.addEventListener('click', () => closeGuideModal(false));
    });
    guideOverlay.querySelectorAll('[data-kg-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        guideState.activeTab = Number(btn.dataset.kgTab || 0);
        renderGuideTab();
      });
    });
    $('#kgRereadBtn', guideOverlay).addEventListener('click', () => {
      guideState.activeTab = 0;
      renderGuideTab();
      $('#kgBody', guideOverlay).scrollTop = 0;
    });
    $('#kgStartBtn', guideOverlay).addEventListener('click', () => closeGuideModal(true));

    document.addEventListener('keydown', (e) => {
      if (!guideOverlay || guideOverlay.hidden) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeGuideModal(false);
      }
    }, true);
  }

  function renderGuideTab() {
    const g = GUIDES[guideState.key];
    if (!g) return;
    const tabs = guideOverlay.querySelectorAll('.kg-tab');
    tabs.forEach((t, idx) => {
      const active = idx === guideState.activeTab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const body = $('#kgBody', guideOverlay);
    body.replaceChildren();
    body.scrollTop = 0;

    if (guideState.activeTab === 0) {
      const c1 = mk('div', 'kg-card');
      c1.innerHTML = `<h4>🎯 1. Mục tiêu trò chơi</h4><p></p>`;
      c1.querySelector('p').textContent = g.goal;

      const c2 = mk('div', 'kg-card');
      c2.innerHTML = `<h4>📜 2. Luật chơi đơn giản</h4><ul class="kg-list"></ul>`;
      const ul = c2.querySelector('ul');
      g.rules.forEach((r) => ul.append(mk('li', '', r)));

      const c3 = mk('div', 'kg-card');
      c3.innerHTML = `<h4>👣 3. Hướng dẫn từng bước cho người mới</h4><ol class="kg-steps"></ol>`;
      const ol = c3.querySelector('ol');
      g.steps.forEach((st, idx) => {
        const li = mk('li');
        li.append(mk('b', '', String(idx + 1)), mk('span', '', st));
        ol.append(li);
      });

      body.append(c1, c2, c3);
    } else if (guideState.activeTab === 1) {
      const c4 = mk('div', 'kg-card');
      c4.innerHTML = `<h4>⌨️ 4. Điều khiển bằng bàn phím máy tính</h4><div class="kg-keys"></div>`;
      const kWrap = c4.querySelector('.kg-keys');
      g.keyboard.forEach((item) => {
        const row = mk('div', 'kg-key-row');
        item.keys.forEach((k) => row.append(mk('span', 'kg-key', k)));
        row.append(mk('span', '', item.desc));
        kWrap.append(row);
      });

      const c5 = mk('div', 'kg-card');
      c5.innerHTML = `<h4>📱 5. Thao tác trên điện thoại</h4><p></p>`;
      c5.querySelector('p').textContent = g.mobile;

      const c6 = mk('div', 'kg-card');
      c6.innerHTML = `<h4>🔘 6. Ý nghĩa biểu tượng &amp; nút bấm</h4><div class="kg-legend"></div>`;
      const leg = c6.querySelector('.kg-legend');
      g.legend.forEach((it) => {
        const box = mk('div', 'kg-legend-item');
        box.append(mk('b', '', it.badge), mk('span', '', it.text));
        leg.append(box);
      });

      body.append(c4, c5, c6);
    } else if (guideState.activeTab === 2) {
      const c7 = mk('div', 'kg-card');
      c7.innerHTML = `<h4>🏆 7. Điều kiện chiến thắng / hoàn thành</h4><p></p>`;
      c7.querySelector('p').textContent = g.winCondition;

      const c8 = mk('div', 'kg-card');
      c8.innerHTML = `<h4>⭐ 8. Cách tính điểm</h4><p></p>`;
      c8.querySelector('p').textContent = g.scoring;

      body.append(c7, c8);
    } else {
      const c9 = mk('div', 'kg-card kg-warn');
      c9.innerHTML = `<h4>⚠️ 9. Lỗi người chơi thường gặp</h4><ul class="kg-list"></ul>`;
      const ul9 = c9.querySelector('ul');
      g.mistakes.forEach((m) => ul9.append(mk('li', '', m)));

      const c10 = mk('div', 'kg-card');
      c10.innerHTML = `<h4>💡 10. Mẹo để chơi tốt hơn</h4><ul class="kg-list"></ul>`;
      const ul10 = c10.querySelector('ul');
      g.tips.forEach((t) => ul10.append(mk('li', '', t)));

      const c11 = mk('div', 'kg-card kg-example');
      c11.innerHTML = `<h4>✨ 11. Ví dụ minh họa ngắn</h4><p></p>`;
      c11.querySelector('p').textContent = g.example;

      body.append(c9, c10, c11);
    }
  }

  function showGuideModal(key, opts = {}) {
    const g = GUIDES[key];
    if (!g) return;
    ensureGuideDom();
    guideState = {
      key,
      activeTab: 0,
      inGame: !!opts.inGame,
      onStart: typeof opts.onStart === 'function' ? opts.onStart : null,
      onClose: typeof opts.onClose === 'function' ? opts.onClose : null
    };

    $('#kgIcon', guideOverlay).textContent = g.icon;
    $('#kgSubtitle', guideOverlay).textContent = g.subtitle;
    $('#kgTitle', guideOverlay).textContent = g.title;
    $('#kgVisualStage', guideOverlay).innerHTML = buildAnimHtml(g.animType);
    $('#kgAnimTitle', guideOverlay).textContent = g.animTitle;
    $('#kgAnimDesc', guideOverlay).textContent = g.animDesc;
    $('#kgStartBtn', guideOverlay).textContent = guideState.inGame ? 'Tiếp tục chơi ▶' : 'Bắt đầu chơi ↗';

    renderGuideTab();
    guideOverlay.hidden = false;
    document.body.dataset.guideOpen = '1';
    $('#kgStartBtn', guideOverlay).focus();
  }

  function closeGuideModal(runStart) {
    if (!guideOverlay || guideOverlay.hidden) return;
    guideOverlay.hidden = true;
    delete document.body.dataset.guideOpen;
    const { onStart, onClose } = guideState;
    if (runStart && onStart) {
      onStart();
    } else if (onClose) {
      onClose();
    }
  }

  window.kommShowGuideModal = showGuideModal;
  window.kommOpenWithGuide = (key, launchFn) => {
    if (!GUIDES[key]) {
      if (typeof launchFn === 'function') launchFn();
      return;
    }
    showGuideModal(key, {
      inGame: false,
      onStart: () => {
        if (typeof launchFn === 'function') launchFn();
        // Nếu là 4 game trong #gameModal, bắt đầu ngay sau khi bấm "Bắt đầu chơi"
        if (window.kommArcadeControl && ['runner', 'detective', 'studio', 'support'].includes(key)) {
          window.kommArcadeControl.startSelectedGame();
        }
      }
    });
  };

  /* ================================================================
     3. GẮN NÚT ? HƯỚNG DẪN & ĐỌC LẠI HƯỚNG DẪN CHO #gameModal
     ================================================================ */
  function wireCoreGameGuideButtons() {
    const guideBtn = $('#guideGameBtn');
    const rereadBtn = $('#rereadGuideBtn');
    if (guideBtn) {
      guideBtn.addEventListener('click', () => {
        const ctrl = window.kommArcadeControl;
        if (!ctrl) return;
        const key = ctrl.getSelectedGame();
        if (!key) return;
        const wasPaused = ctrl.isPaused();
        if (ctrl.isRunning() && !wasPaused) ctrl.setPaused(true);
        showGuideModal(key, {
          inGame: true,
          onStart: () => {
            if (ctrl.isRunning() && !wasPaused) ctrl.setPaused(false);
          },
          onClose: () => {
            if (ctrl.isRunning() && !wasPaused) ctrl.setPaused(false);
          }
        });
      });
    }
    if (rereadBtn) {
      rereadBtn.addEventListener('click', () => {
        const ctrl = window.kommArcadeControl;
        const key = ctrl ? ctrl.getSelectedGame() : null;
        if (!key) return;
        showGuideModal(key, { inGame: false, onStart: () => ctrl.startSelectedGame() });
      });
    }
  }

  function init() {
    wireCoreGameGuideButtons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
