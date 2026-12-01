# 💰 SpendWise – Hệ Thống Quản Lý Chi Tiêu Cá Nhân Thông Minh

> Dự án đồ án phát triển ứng dụng Web Responsive (Mobile-First) và Progressive Web App (PWA) hỗ trợ người dùng kiểm soát tài chính cá nhân chủ động.

---

## 🌟 Tính Năng Nổi Bật (3 Điểm Khác Biệt Cốt Lõi)
1. **Chỉ số Safe-to-spend hôm nay:** Tự động tính toán số tiền an toàn có thể chi tiêu trong ngày dựa trên hạn mức ngân sách còn lại, các khoản định kỳ sắp tới và số ngày còn lại trong tháng.
2. **Nhập nhanh bằng câu tự nhiên (Quick Entry):** Gõ câu tự nhiên như `"cafe 35k hôm qua momo"`, hệ thống tự tách số tiền, ngày, ví và danh mục với form xem trước an toàn.
3. **Trợ lý AI Gemini:** Hỏi đáp tra cứu lịch sử chi tiêu và nhận lời khuyên phân bổ tài chính thông minh qua Google Gemini API.

---

## 👥 Thành Viên Nhóm & Phân Công Chính Thức

> 📌 **DÀNH CHO THÀNH VIÊN NHẬN VIỆC:** Mọi thành viên bắt buộc đọc hướng dẫn chi tiết tại **[HUONG_DAN_LAM_VIEC.md](HUONG_DAN_LAM_VIEC.md)** để biết nhánh Git cần tạo, danh sách file code và mẫu viết Use Case.

| Vai trò | Thành viên | Phụ trách chính | Nhánh Git quy chuẩn |
| :--- | :--- | :--- | :--- |
| **Leader / Tech Lead** | **Phan Thanh Tùng** | Kiến trúc hệ thống, Bảo mật & Backend API, Supabase DB, Trợ lý AI Gemini (`UC21`), CI/CD, Đồng tiếp quản Dữ liệu lõi (`UC06-13`) | `feature/security-infra-lead`, `feature/ai-assistant-lead`, `feature/core-data-lead` |
| **TV1 (BA/QA Lead & Full-stack)** | **Trương Bích Vân** | Vẽ Use Case (1 tổng + 4 phân rã), Test Plan, Xác thực (`UC01-05`), Tiết kiệm (`UC22-23`), VietQR (`UC26`) | `feature/auth-goal-tv1`, `feature/vietqr-tv1` |
| **TV2 (Frontend Lead & UI/PWA)** | **Hồ Nguyên Văn** | Wireframe UI, PWA, Ngân sách tháng (`UC14-15`), Dashboard (`UC16`), Báo cáo Chart.js (`UC17`) | `feature/dashboard-reports-tv2`, `feature/budget-tv2` |
| **TV3 (Full-stack - Smart & Core Data)** | **Lê Hoài Quốc** | Vẽ Class Diagram, Nhập nhanh câu tự nhiên (`UC18-19`), Safe-to-spend (`UC20`), Định kỳ & Chuông (`UC24-25`), Đồng tiếp quản Dữ liệu lõi (`UC06-13`) | `feature/smart-features-tv3`, `feature/recurring-tv3`, `feature/core-data-lead` |

---

## 🛠️ Công Nghệ Sử Dụng (Tech Stack)
* **Frontend:** Vite + React 19 + Tailwind CSS + Lucide Icons + Chart.js
* **Backend & Database:** Supabase (PostgreSQL 15 + Row Level Security)
* **Trí tuệ nhân tạo:** Google Gemini API (`@google/generative-ai`)
* **Tiện ích:** Chuẩn VietQR API (`img.vietqr.io`)

---

## 🚀 Hướng Dẫn Cài Đặt & Chạy Dành Cho Thành Viên

### 1. Clone & Cài đặt thư viện
```bash
# Clone dự án về máy
git clone <URL_REPO_CUA_NHOM>
cd SpendWise

# Cài đặt toàn bộ dependencies
npm install
```

### 2. Cấu hình biến môi trường
Sao chép file `.env.example` thành `.env`:
```bash
cp .env.example .env
```
Mở file `.env` và điền cấu hình Supabase + địa chỉ Backend do Leader cung cấp (tuyệt đối **không** đặt `VITE_GEMINI_API_KEY` ở `.env` phía Frontend; khóa `GEMINI_API_KEY` được cấu hình riêng ở `server/.env`):
```env
VITE_SUPABASE_URL=https://ndeohlqneywsducsyqsb.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
VITE_API_BASE_URL=http://localhost:5000
```

### 3. Chạy ứng dụng ở môi trường phát triển
```bash
# Khởi chạy giao diện Frontend (React 19) - http://localhost:5173
npm run dev

# Khởi chạy Backend REST API (Node.js/Express) - http://localhost:5000
npm run server
```

### 4. Quy trình phối hợp nhánh Git chuẩn
- **Mô hình luồng nhánh:** Tách nhánh `feature/*` từ `develop` -> Mở Pull Request vào `develop` -> Kiểm thử nghiệm thu hoàn tất -> Leader merge `develop` vào `main`.
- **Nguyên tắc bảo vệ:** Tuyệt đối không push trực tiếp lên `main` và `develop` (Branch Protection được kích hoạt).
- Chi tiết xem tại **[docs/git/WORKFLOW.md](docs/git/WORKFLOW.md)** và **[HUONG_DAN_LAM_VIEC.md](HUONG_DAN_LAM_VIEC.md)**.

---

## 📁 Cấu Trúc Mã Nguồn Chuẩn

```text
SpendWise/
├── docs/                    # Tài liệu thuyết minh & báo cáo
│   ├── use-cases/           # Mẫu đặc tả Use Case & bảng tra cứu 26 UC
│   ├── diagrams/            # Nơi lưu trữ file vẽ sơ đồ draw.io & ảnh xuất
│   ├── sprints/             # Kế hoạch chi tiết 2 Sprint & phân công (file Excel .xlsx)
│   ├── git/                 # Quy trình nhánh Git & Review PR
│   ├── architecture/        # Sơ đồ kiến trúc 3 tầng & ERD 8 bảng
│   ├── AI_RULES.md          # Quy tắc viết code & glossary cho AI và nhóm
│   ├── PROJECT_SPEC.md      # Đặc tả kỹ thuật 12 nhóm chức năng
│   └── TASKS.md             # Bảng theo dõi tiến độ chi tiết (Backlog)
├── public/                  # Tài nguyên tĩnh & cấu hình PWA (manifest.json, sw.js)
├── server/                  # Phân hệ Backend REST API (Node.js/Express - port 5000)
│   ├── routes/              # Các router API (Finance, AI Assistant)
│   └── server.js            # Khởi chạy Express server bảo mật Gemini API
├── supabase/                # Script khởi tạo DB (init_schema.sql) & Dữ liệu mẫu (seed_demo_data.sql)
├── src/
│   ├── assets/              # Hình ảnh minh họa & icon tĩnh
│   ├── components/          # Giao diện dùng chung (common/, layout/, ai/)
│   ├── context/             # Quản lý phiên đăng nhập (AuthContext.jsx)
│   ├── hooks/               # Custom hooks mở rộng
│   ├── lib/                 # Kết nối Supabase & Gemini API
│   ├── pages/               # 13 màn hình giao diện chính
│   ├── services/            # Tầng xử lý nghiệp vụ độc lập (13 services)
│   └── utils/               # Tiện ích format tiền VNĐ, bỏ dấu tiếng Việt
├── .env.example             # Mẫu cấu hình biến môi trường
└── HUONG_DAN_LAM_VIEC.md    # Hướng dẫn nhận việc & phối hợp nhóm (BẮT BUỘC ĐỌC)
```

---

## 📜 Tài Liệu Quan Trọng Cần Đọc
* **[HUONG_DAN_LAM_VIEC.md](HUONG_DAN_LAM_VIEC.md)** – Cẩm nang bắt đầu và phối hợp làm việc nhóm
* **[server/README.md](server/README.md)** – Hướng dẫn phân hệ Backend REST API & danh sách endpoint
* **[docs/sprints/README.md](docs/sprints/README.md)** – Kế hoạch chi tiết 2 Sprint & bảng phân công công việc (file Excel)
* **[docs/TASKS.md](docs/TASKS.md)** – Backlog phân công công việc chi tiết
* **[docs/use-cases/TEMPLATE_USE_CASE.md](docs/use-cases/TEMPLATE_USE_CASE.md)** – Mẫu viết đặc tả Use Case
* **[docs/use-cases/UC_INDEX_AND_ASSIGNMENT.md](docs/use-cases/UC_INDEX_AND_ASSIGNMENT.md)** – Bảng tra cứu 26 Use Cases chi tiết
* **[docs/git/WORKFLOW.md](docs/git/WORKFLOW.md)** – Quy định nhánh Git và review Pull Request
* **[docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)** – Thuyết minh kiến trúc 3 tầng và mô hình ERD
* **[docs/AI_RULES.md](docs/AI_RULES.md)** – Quy tắc viết code & bảng thuật ngữ chuẩn
* **[docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md)** – Đặc tả kỹ thuật 12 nhóm chức năng

---

## 🔐 Checklist Cấu Hình Xác Thực (Supabase Dashboard & Google Cloud Console)

### 1. Chạy Migration cơ sở dữ liệu
1. Mở **Supabase Dashboard → SQL Editor**.
2. Chạy lần lượt các file migration trong `supabase/migrations/` (nếu mới khởi tạo từ đầu, chạy `supabase/init_schema.sql` trước rồi chạy tiếp các file migration):
   - `supabase/migrations/20261115_p0_rpc_and_schema_fixes.sql`
   - `supabase/migrations/20261126_p1_atomic_txns_and_notification_fix.sql`
   - `supabase/migrations/20261201_auth_profiles.sql`
3. Chạy các câu lệnh SQL kiểm tra ở cuối file `supabase/migrations/20261201_auth_profiles.sql` để xác nhận: `tables_without_rls = 0`, toàn bộ policy dùng `TO authenticated` và `(SELECT auth.uid())`, cột `role` / `status` không thể bị sửa từ phía client.

### 2. URL Configuration (Supabase Auth → URL Configuration)
- **Site URL:**
  - Môi trường dev: `http://localhost:5173`
  - Môi trường production: `https://your-production-domain.com`
- **Redirect URLs (Allow List — KHÔNG dùng wildcard rộng `*` ở production):**
  - Dev:
    - `http://localhost:5173/auth/callback`
    - `http://localhost:5173/reset-password`
    - `http://127.0.0.1:5173/auth/callback`
    - `http://127.0.0.1:5173/reset-password`
  - Production:
    - `https://your-production-domain.com/auth/callback`
    - `https://your-production-domain.com/reset-password`

### 3. Sign In / Providers & Chính sách bảo mật (Auth → Providers / Sign In & Security)
- [ ] **Bật "Confirm email"**: Yêu cầu xác thực email trước khi đăng nhập bằng Email/Mật khẩu.
- [ ] **Thời gian hết hạn Email OTP / Link**: Đặt `Email OTP Expiration` khoảng `3600` giây (1 giờ) hoặc `900`–`1800` giây cho bảo mật cao hơn.
- [ ] **Chính sách mật khẩu (Password Requirements)**:
  - Độ dài tối thiểu: `>= 8` ký tự.
  - Yêu cầu: Chữ hoa (`A-Z`), chữ thường (`a-z`), chữ số (`0-9`).
  - Bật **Leaked Password Protection (Prevent use of leaked passwords)** nếu gói Supabase hiện tại hỗ trợ.
- [ ] **Rate Limits (Auth → Rate Limits)**:
  - Cấu hình giới hạn gửi email xác thực/khôi phục mật khẩu, số lần đăng nhập sai và xác thực token/OTP phù hợp lưu lượng thực tế.
- [ ] **CAPTCHA Protection (Auth → Bot and Abuse Protection)**:
  - Cân nhắc bật **Cloudflare Turnstile** hoặc **hCaptcha** cho luồng đăng ký (`/register`), đăng nhập (`/login`) và quên mật khẩu (`/forgot-password`) để chống spam/brute-force.
- [ ] **Chính sách Identity Linking (Account Linking)**:
  - Bật **Enable manual linking** (trong Auth → Settings) để tính năng liên kết/hủy liên kết Google trong `/settings/security` hoạt động.
  - Chính sách mặc định của Supabase Auth: tài khoản Email/Mật khẩu và tài khoản Google có **cùng địa chỉ email đã được xác thực** sẽ tự động gộp về cùng một `auth.users` (Automatic Identity Linking), tránh tạo trùng 2 tài khoản cho 1 email.

### 4. Cấu hình Google OAuth (Google Cloud Console + Supabase)
1. Truy cập **Google Cloud Console → APIs & Services → OAuth consent screen**:
   - Chọn **External**, điền tên ứng dụng (`SpendWise`), email hỗ trợ, Authorized domains.
   - Thêm scopes: `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`.
2. Vào **Credentials → Create Credentials → OAuth client ID** (loại **Web application**):
   - **Authorized JavaScript origins**:
     - `http://localhost:5173`
     - `https://your-production-domain.com`
   - **Authorized redirect URIs**:
     - `https://<project-ref>.supabase.co/auth/v1/callback`
3. Sao chép **Client ID** và **Client Secret** dán vào **Supabase Dashboard → Authentication → Providers → Google** và bật **Enable Sign in with Google**.

### 5. Tùy biến Email Templates tiếng Việt (Auth → Email Templates)
> Chú ý: Link trong template trỏ về đúng route frontend (`/auth/callback` hoặc `/reset-password`) qua biến `{{ .SiteURL }}` hoặc `{{ .RedirectTo }}` với `token_hash` (tương thích PKCE).

- **Confirm signup (Xác nhận đăng ký):**
  - Subject: `[SpendWise] Xác nhận địa chỉ email của bạn`
  - Link mẫu: `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup`
- **Reset password (Đặt lại mật khẩu):**
  - Subject: `[SpendWise] Yêu cầu đặt lại mật khẩu`
  - Link mẫu: `{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery`
- **Change Email Address (Xác nhận đổi email):**
  - Subject: `[SpendWise] Xác nhận thay đổi địa chỉ email`
  - Link mẫu: `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email_change`

> ⚠️ **Lưu ý Production về Email:** Dịch vụ gửi email built-in của Supabase có giới hạn rất thấp (chỉ phù hợp để dev/test). Trước khi đưa lên production, **bắt buộc cấu hình Custom SMTP** (Resend, Postmark, SendGrid, AWS SES...) ngay trong **Supabase Dashboard → Authentication → SMTP Settings** (không cần viết code gửi mail trong Express).


