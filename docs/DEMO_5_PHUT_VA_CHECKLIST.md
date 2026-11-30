# KỊCH BẢN DEMO 5 PHÚT & CHECKLIST BẢO VỆ SPENDWISE

> **Thể thức bảo vệ mới (TS. Lê Văn Quốc Anh):** Không làm slide thuyết trình — **Tối đa 5 phút (300 giây) Demo sản phẩm trực tiếp + 10 phút Hỏi đáp**.
> **Đạo diễn & Thao tác Demo:** Leader **Phan Thanh Tùng** (độc diễn mượt mà trên 1 máy xuyên suốt 5 phút; 10 phút Q&A cả 4 thành viên Tùng – Vân – Văn – Quốc cùng phối hợp trả lời).

---

## 1. NGUYÊN TẮC SỐNG CÒN ĐỂ KHÔNG CHÁY GIỜ 5 PHÚT

1. **KHÔNG đăng ký tài khoản mới từ đầu lúc Demo:** Đăng nhập sẵn (hoặc đăng nhập 1 lần trong 10 giây đầu) bằng tài khoản demo đã chạy [`supabase/seed_demo_data.sql`](../supabase/seed_demo_data.sql) để dữ liệu **đẹp từng con số ngay giây thứ 15**.
2. **Đánh thẳng vào "Bộ 3 Vũ Khí Hạt Nhân" trước (phút 0:30 – 2:30):** Nếu hết giờ đột ngột, giảng viên đã kịp thấy hết 3 điểm ăn điểm lớn nhất của đồ án (`Quick Entry`, `Safe-to-Spend`, `AI Gemini Context-Stuffing`).
3. **Không gõ tay dài dòng:** Dùng câu mẫu Quick Entry siêu ngắn (`cafe 55k hôm nay momo`), dùng **Quick Reply Chips** của Gemini AI, dùng số tiền chẵn (`500000`) cho nạp mục tiêu & chuyển tiền ví.
4. **Miệng nói kỹ thuật, tay bấm giao diện:** Mỗi cú click lồng ghép 1 câu khẳng định chất lượng kỹ thuật (RLS 100%, Atomic RPC, API Gateway bảo vệ `GEMINI_API_KEY`, Net Delta, tìm kiếm không dấu `unaccent`).

---

## 2. TIMELINE DEMO 5 PHÚT CHI TIẾT TỪNG GIÂY (300 GIÂY)

### Chặng 1 (00:00 – 00:30 | 30 giây): Mở bài & Ấn tượng Dashboard Tổng quan
- **Màn hình:** Đang ở `/login` (hoặc đã vào sẵn `/` nếu muốn tiết kiệm thêm 10s). Khuyến nghị mở sẵn `/` hoặc đăng nhập nhanh trong 5s bằng tài khoản đã lưu autofill.
- **Thao tác:**
  1. Chỉ vào badge xanh **`Supabase Connected`** trên Navbar và 3 thẻ số liệu tổng quan + Biểu đồ tròn danh mục + 5 giao dịch gần nhất.
- **Lời thoại mẫu:**
  > *"Em chào thầy ạ. Nhóm em trình bày sản phẩm **SpendWise – Hệ thống quản lý chi tiêu cá nhân thông minh**, xây dựng theo kiến trúc 3 tầng: React 19 PWA, Express API Gateway và Supabase PostgreSQL với Row Level Security bật trên 100% 8 bảng dữ liệu. Hiện tại em đang đăng nhập bằng tài khoản demo với đầy đủ dữ liệu thu chi thực tế của tháng hiện tại và tháng trước."*

---

### Chặng 2 (00:30 – 01:35 | 65 giây): Vũ khí #1 & #2 — Quick Entry Tự Nhiên + Safe-to-Spend Live
- **Màn hình:** Giữ nguyên tại **`Tổng quan`** (`/`).
- **Thao tác:**
  1. Chỉ vào **Thẻ Safe-to-Spend hôm nay** → bấm nút mở **Modal công thức tính** → cho thầy thấy 3 biến: `Ngân sách còn lại`, `Khoản định kỳ sắp tới hạn (319.000đ)`, và `Số ngày còn lại trong tháng` → đóng modal.
  2. Di chuyển sang ô **Nhập nhanh bằng câu tự nhiên (Quick Entry)** → gõ:
     `cafe 55k hôm nay momo`
  3. Chỉ vào khung **Preview xác nhận** ngay bên dưới: hệ thống tự bóc tách chính xác `55.000đ` | `Chi tiêu` | Danh mục `Ăn uống` (match từ khóa `cafe`) | Ví `Ví MoMo` | Ngày hôm nay.
  4. Bấm **Xác nhận lưu** → chỉ ngay vào **Safe-to-Spend** và **5 giao dịch gần nhất** cập nhật trực tiếp theo thời gian thực!
- **Lời thoại mẫu:**
  > *"Điểm khác biệt đầu tiên của SpendWise là chỉ số **Safe-to-Spend hôm nay**: thay vì chỉ hiện số dư ví, hệ thống lấy Ngân sách còn lại trừ đi các hóa đơn định kỳ sắp đến hạn rồi chia cho số ngày còn lại trong tháng để trả lời câu hỏi 'hôm nay tiêu tối đa bao nhiêu thì không cháy túi'.*
  > *Để ghi chép nhanh trong 3 giây, em gõ câu tự nhiên `cafe 55k hôm nay momo`. Bộ phân tích Rule-based tự tách số tiền, ví, ngày và danh mục, **luôn hiện Preview cho người dùng xác nhận** chứ không tự đoán bừa. Khi bấm lưu, số dư ví MoMo, tổng chi và chỉ số Safe-to-Spend đều cập nhật ngay lập tức."*

---

### Chặng 3 (01:35 – 02:35 | 60 giây): Vũ khí #3 — Trợ lý AI Gemini (Context-Stuffing & Bảo mật API Key)
- **Màn hình:** Đang ở `/` (hoặc bất kỳ trang nào).
- **Thao tác:**
  1. Bấm nút **`Gemini AI`** màu đen góc phải Navbar → mở `AiChatWidget`.
  2. Bấm 1 trong 4 **Quick Reply Chips** (khuyến nghị bấm chip #3 hoặc chip #1):
     - Chip khuyến nghị: **`"Ngân sách danh mục nào đang sắp vượt hạn mức?"`** *(AI sẽ đọc đúng dữ liệu thật từ DB: Mua sắm đã vượt 112%, Hóa đơn đạt 87%!)*
  3. *(Tùy tốc độ trả lời, nếu còn dư 10s)* Bấm thêm chip **`"Hôm nay tôi có thể tiêu bao nhiêu tiền an toàn?"`** để thấy AI đọc đúng con số Safe-to-Spend vừa cập nhật sau ly cafe 55k!
  4. Đóng khung chat AI (`X` hoặc `Esc`).
- **Lời thoại mẫu:**
  > *"Thứ hai là **Trợ lý AI Gemini**. Toàn bộ `GEMINI_API_KEY` được giấu tuyệt đối phía Express Backend ở port 5000 kèm xác thực Supabase JWT và Rate Limiter, hoàn toàn không lộ trên trình duyệt. Khi bấm chip gợi ý, hệ thống áp dụng **Context-Stuffing** đóng gói số dư ví, ngân sách và giao dịch tháng hiện tại gửi cho Gemini. Thầy thấy AI trả lời chính xác danh mục Mua sắm đang vượt 112% và Hóa đơn sắp vượt 87% theo đúng dữ liệu thật trong DB."*

---

### Chặng 4 (02:35 – 03:35 | 60 giây): Dữ liệu lõi (Ví, Giao dịch) & Kiểm soát Ngân sách – Báo cáo
- **Màn hình:** Chuyển lần lượt qua 4 tab trên Navbar (mỗi tab 12–15 giây, dứt khoát, không lan man).
- **Thao tác:**
  1. Bấm tab **`Ví tiền`** (`/wallets`): Cho thấy 3 ví (`Tiền mặt`, `Vietcombank`, `Ví MoMo` vừa trừ 55k) → bấm **Chuyển tiền nội bộ** chuyển thử `500.000đ` từ `Vietcombank` → `Ví MoMo` (hoặc chỉ vào nút Chuyển tiền + giải thích Atomic RPC `transfer_funds` không tính vào tổng Thu/Chi).
  2. Bấm tab **`Giao dịch`** (`/transactions`): Gõ tìm kiếm **không dấu** `ca phe` hoặc `pho bo` (chứng minh trigger `note_unaccent` của PostgreSQL) + chỉ nhanh nút **Xuất CSV** (đã chống Formula Injection).
  3. Bấm tab **`Ngân sách`** (`/budgets`): Cho thấy trực quan **3 ngưỡng màu chuẩn**: Xanh (`Ăn uống`, `Di chuyển` <80%), Vàng (`Hóa đơn` 87%), Đỏ (`Mua sắm` 112%).
  4. Bấm tab **`Báo cáo`** (`/reports`): Cho thấy biểu đồ cột Thu/Chi **so sánh kỳ liền kề (tháng trước vs tháng hiện tại)** và biểu đồ tròn phân bổ danh mục bằng Chart.js.
- **Lời thoại mẫu:**
  > *"Về quản lý lõi: ở **Ví tiền**, mọi thao tác chuyển tiền giữa 2 ví dùng **Atomic RPC `transfer_funds`** trong PostgreSQL để không bao giờ lệch tiền và không bị tính nhầm vào tổng Thu/Chi. Ở **Giao dịch**, người dùng tìm kiếm không dấu nhờ trigger `unaccent` và xuất CSV an toàn. Sang **Ngân sách**, thanh tiến độ cảnh báo 3 mức Xanh – Vàng – Đỏ khớp với chuông thông báo hệ thống; còn trang **Báo cáo** dùng Chart.js so sánh trực quan dòng tiền với tháng trước."*

---

### Chặng 5 (03:35 – 04:35 | 60 giây): Mục tiêu Tiết kiệm (Cú nổ Confetti!) + Định kỳ + Chia hóa đơn VietQR
- **Màn hình:** Chuyển nhanh qua **`Tiết kiệm`** → **`Định kỳ`** → **`VietQR`**.
- **Thao tác:**
  1. Bấm tab **`Tiết kiệm`** (`/goals`): Thấy mục tiêu **`Quỹ du lịch Đà Lạt sau bảo vệ`** đang ở **95% (9.500.000 / 10.000.000đ)** → bấm **`Nạp tiền`** → chọn ví `Vietcombank` → nhập `500000` → Xác nhận → **PHÁO GIẤY CONFETTI BẮN RỰC RỠ + TRẠNG THÁI HOÀN THÀNH 100%!** 🎉
  2. Bấm lướt tab **`Định kỳ`** (`/recurring`) trong 8 giây: Chỉ 2 khoản định kỳ sắp đến hạn (`Internet FPT 260k`, `Spotify 59k`) — giải thích đây chính là nguồn dữ liệu trừ thẳng vào công thức Safe-to-Spend.
  3. Bấm tab **`VietQR`** (`/bill-split`): Màn hình tự động nạp sẵn STK ngân hàng từ Profile + chia hóa đơn mặc định `360.000đ / 4 người = 90.000đ/người` → **hiển thị ngay mã VietQR Napas247 sống** (nếu thích đổi nhanh số người từ `4` sang `3` để thấy QR sinh lại ngay lập tức!).
- **Lời thoại mẫu:**
  > *"Ở **Mục tiêu tiết kiệm**, quỹ du lịch Đà Lạt đang đạt 95%. Em nạp nốt 500 nghìn từ Vietcombank qua RPC nguyên tử `deposit_to_goal` — tiền ví trừ ngay, mục tiêu chạm mốc 100% hoàn thành. Bên cạnh đó, trang **Định kỳ** quản lý các hóa đơn lặp lại để hệ thống dự báo Safe-to-Spend. Cuối cùng là tiện ích **Chia hóa đơn VietQR**: nhập tổng bill và số người, hệ thống tự tính tiền mỗi người và sinh mã QR chuẩn Napas247 theo đúng STK đã cấu hình trong Hồ sơ — bạn bè giơ app ngân hàng lên quét chuyển khoản được luôn."*

---

### Chặng 6 (04:35 – 05:00 | 25 giây): Chốt hạ Responsive PWA & Mời Giảng Viên Hỏi Đáp
- **Màn hình:** Giữ tại `/bill-split` hoặc quay về `/` (`Tổng quan`).
- **Thao tác:**
  1. Nhấn `F12` → bật nhanh chế độ Mobile (`Toggle Device Toolbar` – iPhone 14 Pro) trong 5 giây để thầy thấy **Mobile-First Floating Bottom Dock** siêu gọn, rồi tắt DevTools.
- **Lời thoại chốt:**
  > *"Toàn bộ giao diện SpendWise tuân thủ thiết kế Mobile-First Responsive và hỗ trợ cài đặt PWA. Nhóm em đã hoàn thiện đầy đủ 26 Use Cases, 68 unit & integration test pass 100% cùng pipeline CI trên GitHub Actions. Em xin kết thúc phần demo và mời thầy đặt câu hỏi cho cả 4 thành viên ạ!"*

---

### Bảng tóm tắt nhịp thời gian (Dán cạnh laptop khi demo)

| Mốc giờ | Thời lượng | Màn hình / Tính năng | Điểm "WOW" cần chốt |
| :---: | :---: | :--- | :--- |
| `00:00 – 00:30` | 30s | `Tổng quan` (`/`) | Kiến trúc 3 tầng, badge `Supabase Connected` |
| `00:30 – 01:35` | 65s | `Safe-to-Spend` + `Quick Entry` | Mở modal công thức → Gõ `cafe 55k hôm nay momo` → Lưu cập nhật live |
| `01:35 – 02:35` | 60s | Nút `Gemini AI` (Widget) | Bấm Chip #3 (ngân sách vượt) → Khẳng định API Key nằm ở Express port 5000 |
| `02:35 – 03:35` | 60s | `Ví` → `Giao dịch` → `Ngân sách` → `Báo cáo` | RPC chuyển ví, tìm không dấu, 3 màu ngân sách, biểu đồ so sánh kỳ |
| `03:35 – 04:35` | 60s | `Tiết kiệm` → `Định kỳ` → `VietQR` | **Nạp 500k nổ Confetti 100%**, sinh mã QR Napas247 live |
| `04:35 – 05:00` | 25s | Responsive Mobile (`F12`) & Chốt | Bottom Dock mobile, 26 UC, 68 tests pass, mời thầy hỏi đáp |

---

## 3. CHECKLIST CHUẨN BỊ 15 PHÚT TRƯỚC GIỜ G

### A. Hạ tầng & Server (Bắt buộc chạy cả 2 terminal!)
- [ ] **Kiểm tra `.env` (Client):** Có `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL=http://localhost:5000` (KHÔNG có `VITE_GEMINI_API_KEY`).
- [ ] **Kiểm tra `server/.env` (Backend):** Có `PORT=5000`, `CORS_ORIGIN=http://localhost:5173`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`.
- [ ] **Mở Terminal 1 (Backend API Gateway):**
  ```bash
  npm run server
  ```
  *Xác minh nhanh:* Mở `http://localhost:5000/api/finance/health` → trả JSON `status: "ok"`.
- [ ] **Mở Terminal 2 (Frontend Vite):**
  ```bash
  npm run dev
  ```
  *Xác minh nhanh:* Mở `http://localhost:5173`, badge trên Navbar hiện màu xanh **`Supabase Connected`**.

### B. Reset Dữ liệu Mẫu Sạch Đẹp (30 giây trước khi lên bục)
- [ ] Đảm bảo tài khoản demo (VD: `demo@spendwise.vn`) đã tồn tại trong Supabase Auth.
- [ ] Mở **Supabase Dashboard → SQL Editor** → dán toàn bộ file [`supabase/seed_demo_data.sql`](../supabase/seed_demo_data.sql) (đã điền đúng `target_email`) → bấm **Run**.
- [ ] Xác nhận thông báo: `✅ RESET & NẠP DỮ LIỆU DEMO THÀNH CÔNG`.
- [ ] Refresh trang `http://localhost:5173` kiểm tra nhanh 4 điểm:
  1. Safe-to-Spend > 0đ (không bị 0đ).
  2. Ngân sách có đủ 3 màu: Xanh (`Ăn uống 41%`), Vàng (`Hóa đơn 87%`), Đỏ (`Mua sắm 112%`).
  3. Mục tiêu `Quỹ du lịch Đà Lạt sau bảo vệ` đang ở **95%** (`9.500.000 / 10.000.000đ`).
  4. Báo cáo có đủ 2 cột **Tháng trước vs Tháng hiện tại**.

### C. Warm-up & Môi trường Trình chiếu
- [ ] **Warm-up Gemini AI 1 lần trước khi lên bảng:** Bấm thử 1 chip chat để chắc chắn API Key còn quota và phản hồi trong 2–4 giây; xong tắt/reload để khung chat sạch lại.
- [ ] **Bật sẵn 4G/Hotspot điện thoại** làm mạng dự phòng nếu Wi-Fi giảng đường chặn cổng hoặc lag.
- [ ] **Tắt thông báo máy tính** (Windows Focus Assist / Do Not Disturb), đóng tab rác, đặt zoom trình duyệt **100%** (hoặc **110%** nếu máy chiếu chữ nhỏ).
- [ ] Mở sẵn 1 tab dự phòng: **GitHub Repo / Actions (CI xanh)** hoặc **Supabase RLS Dashboard** để phòng thầy hỏi sâu lúc 10 phút Q&A thì bật ra chứng minh ngay trong 2 giây!

---

## 4. PHƯƠNG ÁN CHỐNG CHÁY ("DEMO EFFECT" FALLBACK)

| Sự cố bất ngờ lúc Demo | Cách xử lý bình tĩnh trong 5 giây (không hoảng!) |
| :--- | :--- |
| **Gemini AI quay lâu > 6 giây hoặc báo 429 hết quota** | Nói thẳng và cực tự tin: *"Hiện API miễn phí của Google AI Studio đang giới hạn tốc độ từ mạng phòng học — đây cũng là lý do bọn em thiết kế cơ chế bắt lỗi rõ ràng và nút thử lại, đồng thời tách Backend Express để kiểm soát Rate Limit."* → Mở nhanh file `server/app.js` / `src/services/aiAssistantService.js` chỉ cấu trúc Context-Stuffing (nếu thầy muốn xem). |
| **Quên bật Backend Express (Port 5000)** | Bấm chuyển sang cửa sổ Terminal 1, chạy `npm run server` (khởi động mất đúng 1 giây) → bấm gửi lại chip AI. Mọi tính năng khác (Dashboard, Ví, Giao dịch, Ngân sách, Mục tiêu, VietQR) vẫn chạy 100% qua Supabase không bị ảnh hưởng! |
| **Ảnh VietQR (`img.vietqr.io`) load chậm do Wi-Fi trường** | Chuyển ngay sang Hotspot 4G đã kết nối sẵn, hoặc chỉ cho thầy thấy URL chuẩn Napas247 (`https://img.vietqr.io/image/970436-...`) cùng phần tính toán chia bill (`360.000đ / 4 = 90.000đ/người`) hoạt động ngay lập tức ở client. |
| **Lỡ chạy thử trước giờ G làm mất trạng thái 95% của Mục tiêu / lệch số liệu** | Mở tab Supabase SQL Editor đã để sẵn → bấm **Run** file `seed_demo_data.sql` → F5 trang web trong 3 giây là mọi số liệu reset về trạng thái hoàn hảo ban đầu! |
| **Còn dư/thiếu thời gian đột ngột** | Nếu đến phút `03:30` mà mới tới `Ngân sách`: **bỏ qua** bước gõ tìm kiếm ở Giao dịch và lướt qua Định kỳ, nhảy thẳng tới **Mục tiêu tiết kiệm (nổ Confetti)** + **VietQR** để kết bài thật ấn tượng đúng `05:00`! |
