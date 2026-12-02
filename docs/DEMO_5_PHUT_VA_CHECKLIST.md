# KỊCH BẢN DEMO 5 PHÚT & CHECKLIST BẢO VỆ SPENDWISE
*(Đã cập nhật khớp 100% giao diện **Neo-Banking Editorial — Emerald Vault & Obsidian** hiện tại)*

> **Thể thức bảo vệ (TS. Lê Văn Quốc Anh):** Không làm slide thuyết trình — **Tối đa 5 phút (300 giây) Demo sản phẩm trực tiếp + 10 phút Hỏi đáp**.
> **Đạo diễn & Thao tác Demo:** Leader **Phan Thanh Tùng** (độc diễn mượt mà trên 1 máy xuyên suốt 5 phút; 10 phút Q&A cả 4 thành viên Tùng – Vân – Văn – Quốc cùng phối hợp trả lời).

---

## 1. NGUYÊN TẮC SỐNG CÒN ĐỂ KHÔNG CHÁY GIỜ 5 PHÚT

1. **Đăng nhập trong đúng 2 giây:** Mở sẵn trang `/login` để khoe cụm Auth hiện đại (Email/Mật khẩu + Google OAuth PKCE), rồi bấm thẳng nút **`Đăng nhập 1-Click tài khoản Demo`** (`demo@spendwise.vn`) — **KHÔNG** gõ tay đăng ký tài khoản mới từ đầu.
2. **Đánh phủ đầu "Bộ 3 Vũ Khí Hạt Nhân" (00:35 – 02:35):** Khoe ngay **Emerald Vault Safe-to-Spend Hero + Gauge**, **Quick Entry Command Deck + Preview UC19**, và **Trợ lý AI Gemini (Context-Stuffing + Express Gateway)** trong nửa đầu bài demo.
3. **Tận dụng điểm cộng giao diện mới:** Chủ động bật mở sẵn nhóm **`Tiện ích mở rộng`** trên Sidebar trước giờ G; khoe khéo 1 click chuyển **Light / Dark Mode**, thanh **`Nhập nhanh (Ctrl K)`** thông minh chỉ xuất hiện ở trang con, **Chuông thông báo**, và nút **`Hướng dẫn thiết lập (3 bước)`** cho người dùng mới.
4. **Miệng chốt kỹ thuật, tay bấm giao diện:** Mỗi thao tác gắn 1 từ khóa kỹ thuật đắt giá (Supabase RLS 100% + `TO authenticated`, Atomic RPC `transfer_funds` / `deposit_to_goal`, `GEMINI_API_KEY` bảo mật phía Express port 5000 + Rate Limit theo User & IP, trigger `note_unaccent`).

---

## 2. TIMELINE DEMO 5 PHÚT CHI TIẾT TỪNG GIÂY (300 GIÂY)

### Chặng 1 (00:00 – 00:35 | 35 giây): Đăng nhập 1-Click & Ấn tượng Neo-Banking Editorial
- **Màn hình bắt đầu:** `/login`.
- **Thao tác:**
  1. Chỉ nhanh nút **Đăng nhập bằng Google (OAuth PKCE)** trên `/login`, sau đó bấm nút **`Đăng nhập 1-Click tài khoản Demo`** (`demo@spendwise.vn`) để vào thẳng **`Tổng quan`** (`/`).
  2. Quét mắt chỉ **Collapsible Sidebar Rail** bên trái gồm 2 tầng (`Dùng hằng ngày` & `Tiện ích mở rộng`), chấm xanh **`Đã kết nối dữ liệu`** ở chân Sidebar, và bấm thử **1 click nút Mặt trăng/Mặt trời** góc phải Top Bar để cho thầy thấy chuyển đổi **Light Mode (Warm Ivory) ↔ Dark Mode (Deep Obsidian)** siêu mượt *(chọn lại Light Mode nếu phòng học sáng đèn để máy chiếu dễ nhìn nhất)*.
- **Lời thoại mẫu:**
  > *"Em chào thầy ạ. Nhóm em trình bày sản phẩm **SpendWise – Hệ thống quản lý chi tiêu cá nhân thông minh**, xây dựng theo kiến trúc 3 tầng: React 19 PWA, Express API Gateway và Supabase PostgreSQL bật Row Level Security trên 100% 8 bảng dữ liệu. Hệ thống hỗ trợ cả đăng nhập Email/Mật khẩu lẫn **Google OAuth PKCE**; để tiết kiệm thời gian em dùng nút **Đăng nhập 1-Click tài khoản Demo** đã có sẵn dữ liệu thực tế. Giao diện thiết kế theo phong cách Neo-Banking Editorial, hỗ trợ chuyển đổi mượt Light/Dark Mode và điều hướng 2 tầng rõ ràng."*

---

### Chặng 2 (00:35 – 01:40 | 65 giây): Vũ khí #1 & #2 — Safe-to-Spend Emerald Vault Hero + Quick Entry UC18/UC19
- **Màn hình:** Đang ở **`Tổng quan`** (`/`) — **Asymmetric Bento Grid** hàng đầu tiên.
- **Thao tác:**
  1. **Bên trái (Emerald Vault Hero Card — `Hôm nay được tiêu · Safe-to-spend`):**
     - Chỉ số tiền lớn + đồng hồ vòng cung **SVG Semi-Arc Health Gauge** (`Còn lại tháng`) + 3 chỉ số đáy (`Ngân sách còn lại`, `Định kỳ sắp tới`, `Số ngày còn lại`).
     - Bấm nút **`Cách tính?`** góc trên phải thẻ → hiện Modal công thức tính chi tiết → đóng (`Esc` hoặc `X`).
  2. **Bên phải (Quick Entry Command Deck — `Nhập nhanh câu tự nhiên`):**
     - Gõ vào ô trống: `cafe 55k hôm nay momo` *(hoặc bấm 1 chip gợi ý ở dòng **"Bấm thử mẫu theo ví của bạn"** nếu muốn khỏi gõ!)*.
     - Chỉ ngay dãy **Live Parsed Badges** tự bật sáng bên dưới (`55.000 ₫` | `Chi tiêu` | Ngày hôm nay | `Ăn uống` | `Ví MoMo`).
     - Bấm nút **`Xem trước & Sửa`** → mở **Modal Preview (UC19)** (nhấn mạnh: nếu thiếu ví/danh mục/ngày sai, ô đó sẽ tô viền vàng cảnh báo chứ tuyệt đối không tự đoán bừa) → bấm **`Xác nhận lưu`**.
     - Chỉ ngay vào thẻ **Safe-to-Spend**, **SVG Gauge** và **5 giao dịch gần nhất** tự cập nhật live!
- **Lời thoại mẫu:**
  > *"Trọng tâm của Dashboard là thẻ **Hôm nay được tiêu (Safe-to-Spend)** với đồng hồ sức khỏe ngân sách. Thay vì chỉ hiện số dư ví, hệ thống lấy Ngân sách còn lại trừ các khoản định kỳ sắp đến hạn rồi chia cho số ngày còn lại trong tháng để trả lời câu hỏi 'hôm nay tiêu tối đa bao nhiêu thì an toàn'.*
  > *Ngay bên cạnh là **Nhập nhanh câu tự nhiên**. Em gõ `cafe 55k hôm nay momo`, bộ phân tích Rule-based tự tách số tiền, ví, ngày, danh mục và hiện nhãn xem trước ngay lập tức. Khi bấm **Xem trước & Sửa**, người dùng kiểm tra lại qua Modal Preview UC19 rồi mới bấm **Xác nhận lưu** — số dư ví MoMo và chỉ số Safe-to-Spend cập nhật ngay theo thời gian thực."*

---

### Chặng 3 (01:40 – 02:35 | 55 giây): Vũ khí #3 — Trợ lý AI Gemini (Context-Stuffing & Bảo mật API Key)
- **Màn hình:** Vẫn tại `/` (hoặc bất kỳ trang nào).
- **Thao tác:**
  1. Bấm nút **`Trợ lý AI`** (màu Emerald đậm + icon sao vàng) ở góc phải Top Command Bar → mở khung chat `AiChatWidget`.
  2. Bấm **Quick Reply Chip #3**: **`"Ngân sách danh mục nào đang sắp vượt hạn mức?"`**
     - *(AI sẽ trả lời chính xác theo dữ liệu thật trong DB: Mua sắm đã vượt 112%, Hóa đơn & Tiện ích đạt 87%.)*
  3. *(Nếu phản hồi nhanh, còn dư ~12s)* Bấm thêm **Chip #1**: **`"Hôm nay tôi có thể tiêu bao nhiêu tiền an toàn?"`** để thấy AI đọc đúng con số Safe-to-Spend vừa thay đổi sau ly cafe 55k!
  4. Đóng khung chat AI (`X` hoặc `Esc`).
- **Lời thoại mẫu:**
  > *"Tiếp theo là **Trợ lý AI Gemini**. Toàn bộ `GEMINI_API_KEY` được bảo vệ tuyệt đối phía Express API Gateway ở port 5000 kèm middleware xác thực Supabase JWT, kiểm tra trạng thái tài khoản active và Rate Limit theo cả User lẫn IP. Khi bấm chip gợi ý, hệ thống dùng kỹ thuật **Context-Stuffing** đóng gói gọn số dư ví, ngân sách và giao dịch tháng hiện tại gửi qua `@google/genai` — thầy thấy AI trả lời chính xác từng danh mục đang vượt và sắp vượt theo đúng dữ liệu thật."*

---

### Chặng 4 (02:35 – 03:35 | 60 giây): Dữ liệu lõi (Ví, Giao dịch) & Kiểm soát Ngân sách – Thông báo – Báo cáo
- **Màn hình:** Điều hướng dứt khoát trên **Sidebar** (mỗi màn hình 12–15 giây).
- **Thao tác:**
  1. Bấm **`Ví tiền`** (`/wallets` — nhóm `Dùng hằng ngày`):
     - Chỉ 3 ví (`Tiền mặt`, `Vietcombank`, `Ví MoMo` vừa trừ 55k) và nút **Chuyển tiền nội bộ**.
     - *Tiện tay chỉ nhẹ lên giữa Top Command Bar:* thanh **`Nhập nhanh chi tiêu... Ctrl K`** chỉ tự hiện ở các trang con để không lặp với Dashboard!
  2. Bấm **`Giao dịch`** (`/transactions`):
     - Gõ tìm kiếm **không dấu** `ca phe` (hoặc `pho bo`) → lọc ra ngay giao dịch có dấu tiếng Việt (chứng minh trigger `note_unaccent` trong PostgreSQL) + chỉ nhanh nút **Xuất CSV** (đã chống Formula Injection).
  3. Bấm **`Ngân sách`** (`/budgets`):
     - Chỉ trực quan **3 ngưỡng màu chuẩn**: Xanh (`Ăn uống`, `Di chuyển` <80%), Vàng (`Hóa đơn` 87%), Đỏ (`Mua sắm` 112%).
     - Bấm nhẹ vào **Chuông Thông báo** (`NotificationBell`) góc phải Top Bar (2 giây) → hiện danh sách cảnh báo ngân sách & hóa đơn sắp đến hạn đồng bộ từ RPC `sync_finance_notifications` → đóng dropdown.
  4. Bấm **`Báo cáo`** (`/reports` — nhóm `Tiện ích mở rộng`):
     - Cho thấy biểu đồ cột **so sánh kỳ liền kề (tháng trước vs tháng hiện tại)** và biểu đồ tròn cơ cấu chi tiêu bằng Chart.js.
- **Lời thoại mẫu:**
  > *"Sang nhóm quản lý lõi: ở **Ví tiền**, chuyển tiền giữa 2 ví dùng **Atomic RPC `transfer_funds`** trong PostgreSQL để không bao giờ lệch số dư và không tính nhầm vào tổng Thu/Chi; trên thanh công cụ các trang con còn có phím tắt `Ctrl K` quay về nhập nhanh. Ở **Giao dịch**, người dùng tìm kiếm không dấu nhờ trigger `unaccent` và xuất CSV an toàn. Sang **Ngân sách**, tiến độ cảnh báo 3 mức Xanh – Vàng – Đỏ đồng bộ trực tiếp với **Chuông thông báo** ở góc trên; còn **Báo cáo** dùng Chart.js so sánh dòng tiền với tháng liền trước."*

---

### Chặng 5 (03:35 – 04:35 | 60 giây): Cú nổ Confetti Tiết kiệm + Định kỳ + Chia tiền QR
- **Màn hình:** Đi lần lượt 3 mục cuối trong nhóm **`Tiện ích mở rộng`** trên Sidebar.
- **Thao tác:**
  1. Bấm **`Tiết kiệm`** (`/goals`):
     - Thấy **`Quỹ du lịch Đà Lạt sau bảo vệ`** đang ở **95% (`9.500.000 / 10.000.000 ₫`)** → bấm **`Nạp tiền`** → chọn ví `Vietcombank` → nhập `500000` *(ô nhập tự phân tách dấu chấm `500.000`)* → bấm Xác nhận → **PHÁO GIẤY CONFETTI BẮN RỰC RỠ + TRẠNG THÁI HOÀN THÀNH 100%!** 🎉
  2. Bấm lướt **`Định kỳ`** (`/recurring` — 7 giây):
     - Chỉ 2 khoản sắp tới hạn (`Tiền mạng Internet FPT 260k`, `Gói Spotify & Cloud 59k`) — đây là nguồn trừ thẳng vào chỉ số `Định kỳ sắp tới` trên thẻ Safe-to-Spend.
  3. Bấm **`Chia tiền QR`** (`/bill-split`):
     - Màn hình tự lấy sẵn Ngân hàng & STK từ Hồ sơ (`Vietcombank – 1028688899`) + chia sẵn `360.000 ₫ / 4 người = 90.000 ₫/người` → **mã VietQR Napas247 sống hiển thị ngay lập tức** (đổi thử số người `4 → 3` để thấy QR và số tiền cập nhật tức thì!).
- **Lời thoại mẫu:**
  > *"Ở **Tiết kiệm**, quỹ du lịch Đà Lạt đang đạt 95%. Em nạp nốt 500 nghìn từ Vietcombank thông qua **Atomic RPC `deposit_to_goal`** — ví trừ tiền và mục tiêu chạm mốc 100% hoàn thành ngay lập tức. Trang **Định kỳ** quản lý hóa đơn lặp lại để trừ vào dự báo Safe-to-Spend. Cuối cùng là tiện ích **Chia tiền QR**: nhập tổng hóa đơn và số người, hệ thống tự sinh mã **VietQR chuẩn Napas247** kèm sẵn số tiền và nội dung chuyển khoản theo STK lưu trong Hồ sơ."*

---

### Chặng 6 (04:35 – 05:00 | 25 giây): Onboarding 3 bước, Responsive Mobile PWA & Chốt hạ
- **Màn hình:** Đang ở `/bill-split` (hoặc bấm về **`Tổng quan`** `/`).
- **Thao tác:**
  1. Chỉ nhanh nút **`Hướng dẫn thiết lập · 3 bước`** ở chân Sidebar (nói ngắn 1 câu: *"Với người dùng mới chưa có ví, hệ thống tự mở Wizard 3 bước và Checklist bắt đầu nhanh, hoặc có thể mở lại từ đây"*).
  2. Bấm `F12` → bật chế độ Mobile (`Toggle Device Toolbar` – iPhone 14 Pro) trong 6 giây:
     - Khoe **Floating Bottom Dock** dưới đáy (`Tổng quan`, `Giao dịch`, nút nổi **`Nhập nhanh`**, `Ngân sách`, `Ví tiền`) và bấm nhẹ nút Menu mở Drawer **`Kế hoạch & Tiện ích`**.
  3. Tắt DevTools, mỉm cười chốt bài!
- **Lời thoại chốt:**
  > *"Với người dùng mới, SpendWise còn tích hợp **Hướng dẫn thiết lập 3 bước** và giao diện **Mobile-First PWA** với Floating Bottom Dock tiện thao tác bằng một tay. Nhóm em đã hoàn thiện đủ 26 Use Cases, bộ kiểm thử tự động Vitest & Supertest phủ toàn bộ 13 Service, Backend API và E2E cùng pipeline CI xanh trên GitHub Actions. Em xin kết thúc phần demo và mời thầy đặt câu hỏi cho cả 4 thành viên ạ!"*

---

### Bảng tóm tắt nhịp 300 giây (In / để cạnh laptop lúc demo)

| Mốc giờ | Thời lượng | Đường đi trên UI mới | Điểm "WOW" cần chốt |
| :---: | :---: | :--- | :--- |
| `00:00 – 00:35` | 35s | `/login` → **`Đăng nhập 1-Click Demo`** → `/` | Google OAuth PKCE, Sidebar 2 tầng, `Đã kết nối dữ liệu`, 1-click Dark/Light Mode |
| `00:35 – 01:40` | 65s | `Tổng quan`: **Vault Hero** + **Nhập nhanh** | Bấm `Cách tính?` + SVG Gauge → Gõ `cafe 55k hôm nay momo` → `Xem trước & Sửa` → Lưu live |
| `01:40 – 02:35` | 55s | Top Bar → nút **`Trợ lý AI`** | Bấm Chip #3 (ngân sách vượt) → Khẳng định API Key giấu ở Express port 5000 + Rate Limit |
| `02:35 – 03:35` | 60s | Sidebar: `Ví tiền` → `Giao dịch` → `Ngân sách` → `Báo cáo` | `Ctrl K` bar, RPC chuyển ví, tìm không dấu, 3 màu + **Chuông thông báo**, Chart.js so sánh kỳ |
| `03:35 – 04:35` | 60s | `Tiện ích mở rộng`: `Tiết kiệm` → `Định kỳ` → **`Chia tiền QR`** | **Nạp `500.000` nổ Confetti 100%**, định kỳ Safe-to-Spend, mã VietQR Napas247 live |
| `04:35 – 05:00` | 25s | Chân Sidebar + `F12` Mobile View | Nút `Hướng dẫn thiết lập 3 bước`, Floating Bottom Dock + Drawer, mời thầy hỏi đáp |

---

## 3. CHECKLIST CHUẨN BỊ 15 PHÚT TRƯỚC GIỜ G

### A. Hạ tầng & Server (Chạy đủ 2 terminal!)
- [ ] **Kiểm tra `.env` (Client):** Có `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL=http://localhost:5000` (**tuyệt đối KHÔNG có** `VITE_GEMINI_API_KEY`).
- [ ] **Kiểm tra `server/.env` (Backend):** Có `PORT=5000`, `CLIENT_ORIGIN=http://localhost:5173` (hoặc `CORS_ORIGIN`), `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`.
- [ ] **Terminal 1 (Backend Express Gateway):**
  ```bash
  npm run server
  ```
  *Check nhanh:* `http://localhost:5000/api/finance/health` trả JSON OK.
- [ ] **Terminal 2 (Frontend Vite):**
  ```bash
  npm run dev
  ```
  *Check nhanh:* Mở `http://localhost:5173`, chân Sidebar hiện chấm xanh **`Đã kết nối dữ liệu`**.

### B. Reset Dữ liệu Mẫu & Chuẩn bị UI Trước Khi Lên Bục (1 phút)
- [ ] Đảm bảo tài khoản `demo@spendwise.vn` (mật khẩu `123456`) đã tạo trên Supabase Auth để nút **`Đăng nhập 1-Click tài khoản Demo`** chạy phát ăn ngay.
- [ ] Mở **Supabase → SQL Editor** → dán chạy [`supabase/seed_demo_data.sql`](../supabase/seed_demo_data.sql) (đã để sẵn `target_email := 'demo@spendwise.vn'`) → xác nhận thông báo `✅ RESET & NẠP DỮ LIỆU DEMO THÀNH CÔNG`.
- [ ] Đăng nhập 1 lần để **bấm mở sẵn mục `Tiện ích mở rộng`** trên Sidebar (trạng thái này tự lưu vào `localStorage`, giúp lúc demo không mất thời gian bấm mở nhóm!).
- [ ] **Warm-up Trợ lý AI 1 lần:** Bấm nút **`Trợ lý AI`** → thử 1 chip để đảm bảo Gemini trả lời trong 2–4 giây → đóng chat.
- [ ] Xác minh nhanh 4 điểm sau khi Seed:
  1. Thẻ **Hôm nay được tiêu** hiện số tiền > `0 ₫` và **SVG Semi-Arc Gauge** hiển thị màu đẹp.
  2. **Chuông Thông báo** có badge đỏ (3 thông báo chưa đọc); trang **`Ngân sách`** có đủ 3 màu Xanh / Vàng (`87%`) / Đỏ (`112%`).
  3. **`Tiết kiệm`** có `Quỹ du lịch Đà Lạt sau bảo vệ` ở đúng **95%** (`9.500.000 / 10.000.000 ₫`).
  4. Đăng xuất về `/login` (để mở đầu Chặng 1 bằng nút **`Đăng nhập 1-Click tài khoản Demo`**) và để sẵn **Light Mode** cho sáng rõ trên máy chiếu.

### C. Môi trường Trình chiếu & Tab Q&A Dự phòng
- [ ] Tắt thông báo Windows (`Do Not Disturb`), zoom trình duyệt **100%** (hoặc **110%** nếu chữ nhỏ).
- [ ] Bật sẵn 4G Hotspot điện thoại dự phòng Wi-Fi trường.
- [ ] Mở sẵn 2 tab ngầm cho **10 phút Q&A**: (1) **GitHub Actions CI xanh** & (2) **Supabase SQL / RLS Policies** (hoặc mở sẵn `/settings/security` nếu thầy hỏi về bảo mật/OAuth).

---

## 4. PHƯƠNG ÁN CHỐNG CHÁY ("DEMO EFFECT" FALLBACK)

| Sự cố bất ngờ lúc Demo | Cách xử lý bình tĩnh trong 5 giây |
| :--- | :--- |
| **Nút `Đăng nhập 1-Click` báo sai tài khoản hoặc chậm** | Kiểm tra lại đã tạo user `demo@spendwise.vn` / `123456` trước giờ G chưa; nếu không muốn rủi ro lúc lên bục, cứ **đăng nhập sẵn tại `/`** trước khi lên và chỉ giới thiệu miệng phần Google OAuth PKCE (bỏ qua 5 giây ở `/login`). |
| **Trợ lý AI quay lâu > 6 giây hoặc dính 429 rate-limit** | Bình tĩnh giải thích luôn: *"Hiện free-tier Google AI Studio bị giới hạn băng thông từ mạng trường — đây cũng là lý do nhóm em bọc Gemini qua Express Gateway port 5000 kèm timeout 6 giây, fallback model và thông báo lỗi thân thiện thay vì treo UI."* |
| **Quên bật Backend Express (`port 5000`)** | Nhảy qua Terminal 1 gõ `npm run server` (lên trong 1 giây) → bấm gửi lại chip AI. Lưu ý: riêng **Safe-to-Spend** vẫn tự động fallback tính cục bộ ở Client nên Dashboard **không bao giờ bị `0 ₫`**! |
| **Nhóm `Tiện ích mở rộng` trên Sidebar bị thu gọn** | Bấm 1 click vào chữ **`Tiện ích mở rộng`** trên Sidebar để bung 5 mục (`Danh mục`, `Báo cáo`, `Tiết kiệm`, `Định kỳ`, `Chia tiền QR`). |
| **Chạy nháp trước giờ G làm nổ mất Confetti 95%** | Sang tab Supabase SQL Editor → bấm **Run** lại [`seed_demo_data.sql`](../supabase/seed_demo_data.sql) → F5 trang web trong 3 giây là reset sạch 100%! |
| **Bị lố giờ (tới phút `03:30` mà mới ở `Ngân sách`)** | Cắt gọn `Báo cáo` và `Định kỳ` (lướt qua 3s), nhảy thẳng vào **`Tiết kiệm` (nạp 500k nổ Confetti)** + **`Chia tiền QR`** + **`F12` Mobile Dock** để chốt đúng `05:00` cực đẹp! |
