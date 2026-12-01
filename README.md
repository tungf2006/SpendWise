# SpendWise – Hệ Thống Quản Lý Chi Tiêu Cá Nhân Thông Minh

> **Đồ án thực tế Công nghệ phần mềm** — Trường Đại học Giao thông vận tải Thành phố Hồ Chí Minh (**UTH**)  
> **Giảng viên hướng dẫn:** TS. Lê Văn Quốc Anh  
> **Nền tảng:** Web App Responsive (Mobile-First) & Progressive Web App (PWA) · **100% Tiếng Việt**

---

## Tổng Quan & Điểm Nổi Bật

SpendWise là nền tảng quản lý tài chính cá nhân gồm **12 nhóm chức năng / 26 Use Cases (`UC01`–`UC26`)**, xây dựng theo kiến trúc 3 tầng (**React 19 + Express 5 REST API + Supabase PostgreSQL/RLS**):

1. **Chỉ số Safe-to-Spend hôm nay (`UC20`):** Tự động tính hạn mức chi tiêu an toàn trong ngày dựa trên ngân sách tháng còn lại, các khoản định kỳ sắp đến hạn và số ngày còn lại trong tháng, hiển thị trực quan bằng **SVG Semi-Arc Health Gauge** (kèm cơ chế fallback cục bộ khi Backend offline).
2. **Nhập nhanh bằng câu tự nhiên — Quick Entry (`UC18`–`UC19`):** Hỗ trợ phím tắt `Ctrl+K`, bóc tách số tiền (cả `35.5k`, `1tr25`, `1tr25k`), ngày tương đối/cụ thể (`hôm qua`, `hôm kia`, `dd/mm/yy`), ví và danh mục; tự mở **Modal Preview UC19** đánh dấu viền vàng cho trường thiếu/không hợp lệ trước khi lưu.
3. **Trợ lý AI Gemini (`UC21`):** Đóng gói ngữ cảnh tài chính thực tế (số dư ví, Safe-to-Spend, ngân sách, giao dịch) gửi qua Backend Express 5 sử dụng SDK chính chủ `@google/genai` (kèm fallback model tự động và 4 **Quick Reply Chips**).
4. **Giao diện Neo-Banking Editorial & Bảo mật toàn diện:** Bảng màu **Emerald Vault & Deep Obsidian** (Light/Dark Mode đạt chuẩn tương phản WCAG `4.5:1`), **Collapsible Sidebar Rail** trên Desktop, **Floating Bottom Dock** trên Mobile, auto-format dấu chấm hàng nghìn (`500.000`) thống nhất mọi ô nhập tiền, cùng **Supabase PKCE + Google OAuth + Identity Linking (`/settings/security`) + Row Level Security (RLS)** trên 100% bảng dữ liệu.

---

## Thông Tin Nhóm & Phân Công Chính Thức

| Vai trò | Họ và tên | MSSV | Phụ trách chính |
| :--- | :--- | :---: | :--- |
| **Leader / Tech Lead** | **Phan Thanh Tùng** | `066206004656` | Kiến trúc hệ thống, Bảo mật Auth/RLS & Backend Express 5, Supabase DB, Trợ lý AI Gemini (`UC21`), CI/CD, Đồng tiếp quản Dữ liệu lõi (`UC06`–`UC13`) |
| **TV1 (BA/QA Lead & Full-stack)** | **Trương Bích Vân** | `068303009740` | Sơ đồ Use Case (1 tổng + 4 phân rã), Test Plan & 50 Test Cases, Xác thực (`UC01`–`UC05`), Mục tiêu tiết kiệm (`UC22`–`UC23`), Chia hóa đơn VietQR (`UC26`) |
| **TV2 (Frontend Lead & UI/PWA)** | **Hồ Nguyên Văn** | `054206009901` | Thiết kế UI/Wireframe, Layout & Dark/Light Theme, PWA, Ngân sách tháng (`UC14`–`UC15`), Dashboard (`UC16`), Báo cáo Chart.js (`UC17`) |
| **TV3 (Full-stack — Smart & Core Data)** | **Lê Hoài Quốc** | `079205009219` | Class Diagram, Nhập nhanh câu tự nhiên (`UC18`–`UC19`), Safe-to-Spend (`UC20`), Giao dịch định kỳ & Thông báo (`UC24`–`UC25`), Đồng tiếp quản Dữ liệu lõi (`UC06`–`UC13`) |

---

## Công Nghệ Sử Dụng (Tech Stack)

- **Frontend:** React 19, Vite 8, Tailwind CSS 3, Motion v14, React Router 7, Chart.js (`react-chartjs-2`), Lucide Icons, PWA (`manifest.json`, `sw.js`).
- **Backend REST API:** Node.js + Express 5, Helmet, CORS whitelist, `express-rate-limit` (theo IP & User), xác thực JWT `requireAuth` fail-closed.
- **Database & Auth:** Supabase (PostgreSQL 17, Auth PKCE Email/Password + Google OAuth, Row Level Security 100% bảng, Atomic RPC Transactions).
- **Trí tuệ nhân tạo:** Google Gemini API qua SDK chính chủ `@google/genai` (chỉ chạy ở Backend, không lộ key ở Client).
- **Tiện ích & Kiểm thử:** Chuẩn VietQR API (`img.vietqr.io`), Vitest 5, Supertest, jsdom, Oxlint, GitHub Actions CI.

---

## Hướng Dẫn Cài Đặt & Chạy Nhanh

### 1. Clone & Cài đặt thư viện
```bash
git clone https://github.com/tungf2006/SpendWise.git
cd SpendWise
npm install
```

### 2. Cấu hình biến môi trường
Tạo file `.env` (Frontend) từ `.env.example` và `server/.env` (Backend) từ `server/.env.example`:
```bash
cp .env.example .env
cp server/.env.example server/.env
```
- **`.env` (Frontend):** Cấu hình `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_BASE_URL=http://localhost:5000`. *(Tuyệt đối không khai báo `VITE_GEMINI_API_KEY` hay `service_role` ở Frontend.)*
- **`server/.env` (Backend):** Cấu hình `PORT=5000`, `CORS_ORIGIN=http://localhost:5173`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-2.5-flash`, `GEMINI_FALLBACK_MODEL=gemini-3.8-flash`.

### 3. Khởi chạy Full-Stack (Local)
Mở 2 terminal riêng biệt:
```bash
# Terminal 1 — Backend Express 5 REST API (http://localhost:5000)
npm run server

# Terminal 2 — Frontend React 19 + Vite (http://localhost:5173)
npm run dev
```

### 4. Trải nghiệm nhanh dành cho Giảng viên (1-Click Demo)
- Truy cập `http://localhost:5173/login`.
- Nhấn nút **Đăng nhập 1-Click tài khoản Demo** (sử dụng sẵn tài khoản mẫu `demo@spendwise.vn`) để trải nghiệm ngay đầy đủ Dashboard, Safe-to-Spend, Quick Entry, Trợ lý AI Gemini, Ngân sách, Báo cáo, Mục tiêu tiết kiệm, Định kỳ và Chia tiền VietQR.

---

## Kiểm Thử Tự Động & CI/CD

Dự án tích hợp bộ kiểm thử tự động toàn diện (**24 test files / 359 test cases**) phủ đủ 13 Service Modules, Components, Backend Express API và 5 tầng E2E (`tests/e2e/`), tự động chạy qua GitHub Actions (`.github/workflows/ci.yml`):

```bash
# Kiểm tra tĩnh toàn bộ codebase (0 warnings, 0 errors)
npm run lint

# Chạy toàn bộ 359 bài test tự động (Unit + Integration + API + E2E Tier 1–5)
npm test

# Kiểm tra production build & code-splitting
npm run build
```

---

## Cấu Trúc Mã Nguồn

```text
SpendWise/
├── .github/workflows/ci.yml # Pipeline CI tự động (Secret Check, Lint, Vitest, Build)
├── docs/                    # Tài liệu đồ án: Use Cases, Diagrams, Architecture, Sprints & QA
│   ├── qa/                  # Test Plan, 50 Test Cases (.xlsx/.md) & ảnh minh chứng
│   ├── use-cases/           # Bảng tra cứu & đặc tả 26 Use Cases
│   ├── architecture/        # Kiến trúc 3 tầng & ERD cơ sở dữ liệu
│   └── git/                 # Quy trình nhánh Git & Review PR
├── public/                  # Tài nguyên tĩnh & cấu hình PWA (manifest.json, sw.js, icons)
├── server/                  # Backend REST API (Express 5 — cổng 5000)
│   ├── lib/                 # env.js, supabaseClient.js, supabaseAdmin.js
│   ├── middleware/          # authMiddleware.js (JWT + profile check), rateLimiter.js
│   ├── routes/              # aiRoutes.js, quickEntryRoutes.js, financeRoutes.js
│   └── __tests__/           # Kiểm thử Supertest cho Express API
├── supabase/                # init_schema.sql, seed_demo_data.sql & thư mục migrations/
├── tests/e2e/               # Bộ E2E 5 tầng (Tier 1–5: Feature, Boundaries, Cross-Feature, Scenarios, DOM & Adversarial)
└── src/
    ├── components/          # ai/, auth/, common/, layout/ (Sidebar, Navbar, BottomNav), notifications/, ui/
    ├── context/             # AuthContext.jsx, ThemeContext.jsx
    ├── lib/                 # supabaseClient.js, geminiClient.js
    ├── pages/               # 17 màn hình/routes (Auth, Dashboard, Transactions, Wallets, Budgets, Reports, Goals, Recurring, Categories, BillSplitVietQR, Profile, SecuritySettings, 404)
    ├── services/            # 13 Service Modules xử lý nghiệp vụ độc lập + unit tests
    └── utils/               # formatCurrency.js (formatMoneyInput/parseMoneyInput), date.js, unaccent.js, authErrors.js, motionTokens.js
```

---

## Tài Liệu Quan Trọng Trong Kho Mã Nguồn

- **[HUONG_DAN_LAM_VIEC.md](HUONG_DAN_LAM_VIEC.md)** – Cẩm nang phối hợp nhóm & quy chuẩn nhánh Git
- **[server/README.md](server/README.md)** – Đặc tả phân hệ Backend REST API & danh sách endpoints
- **[docs/qa/TEST_PLAN_AND_TEST_CASES.md](docs/qa/TEST_PLAN_AND_TEST_CASES.md)** – Kế hoạch kiểm thử & 50 Test Cases (kèm file Excel tại `docs/qa/`)
- **[docs/use-cases/UC_INDEX_AND_ASSIGNMENT.md](docs/use-cases/UC_INDEX_AND_ASSIGNMENT.md)** – Bảng tra cứu 26 Use Cases chi tiết
- **[docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)** – Thuyết minh kiến trúc 3 tầng & mô hình ERD
- **[docs/PROJECT_SPEC.md](docs/PROJECT_SPEC.md)** – Đặc tả kỹ thuật 12 nhóm chức năng

---

## Checklist Cấu Hình Xác Thực (Supabase Dashboard & Google Cloud Console)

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
  - Bật **Leaked Password Protection** nếu gói Supabase hiện tại hỗ trợ.
- [ ] **Rate Limits (Auth → Rate Limits)**: Cấu hình giới hạn gửi email xác thực/khôi phục mật khẩu, số lần đăng nhập sai và xác thực token/OTP phù hợp lưu lượng thực tế.
- [ ] **CAPTCHA Protection (Auth → Bot and Abuse Protection)**: Cân nhắc bật **Cloudflare Turnstile** hoặc **hCaptcha** cho luồng `/register`, `/login` và `/forgot-password`.
- [ ] **Chính sách Identity Linking (Account Linking)**:
  - Bật **Enable manual linking** (trong Auth → Settings) để tính năng liên kết/hủy liên kết Google trong `/settings/security` hoạt động.
  - Chính sách mặc định của Supabase Auth: tài khoản Email/Mật khẩu và tài khoản Google có cùng địa chỉ email đã xác thực sẽ tự động gộp về cùng một `auth.users` (Automatic Identity Linking).

### 4. Cấu hình Google OAuth (Google Cloud Console + Supabase)
1. Truy cập **Google Cloud Console → APIs & Services → OAuth consent screen**:
   - Chọn **External**, điền tên ứng dụng (`SpendWise`), email hỗ trợ, Authorized domains.
   - Thêm scopes: `openid`, `.../auth/userinfo.email`, `.../auth/userinfo.profile`.
2. Vào **Credentials → Create Credentials → OAuth client ID** (loại **Web application**):
   - **Authorized JavaScript origins**: `http://localhost:5173`, `https://your-production-domain.com`.
   - **Authorized redirect URIs**: `https://<project-ref>.supabase.co/auth/v1/callback`.
3. Sao chép **Client ID** và **Client Secret** dán vào **Supabase Dashboard → Authentication → Providers → Google** và bật **Enable Sign in with Google**.

### 5. Tùy biến Email Templates tiếng Việt (Auth → Email Templates)
> Link trong template trỏ về đúng route frontend (`/auth/callback` hoặc `/reset-password`) qua biến `{{ .SiteURL }}` hoặc `{{ .RedirectTo }}` với `token_hash` (tương thích PKCE).

- **Confirm signup:** Subject `[SpendWise] Xác nhận địa chỉ email của bạn` · Link `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup`
- **Reset password:** Subject `[SpendWise] Yêu cầu đặt lại mật khẩu` · Link `{{ .SiteURL }}/reset-password?token_hash={{ .TokenHash }}&type=recovery`
- **Change Email Address:** Subject `[SpendWise] Xác nhận thay đổi địa chỉ email` · Link `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email_change`

> **Lưu ý Production về Email:** Dịch vụ gửi email built-in của Supabase có giới hạn rất thấp (chỉ phù hợp để dev/test). Trước khi đưa lên production, cấu hình Custom SMTP (Resend, Postmark, SendGrid, AWS SES...) trong **Supabase Dashboard → Authentication → SMTP Settings**.
