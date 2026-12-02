# SPENDWISE – KNOWLEDGE BASE & CORE MEMORY (BỘ NÃO DỰ ÁN)

> **Mục đích:** File này lưu trữ toàn bộ kiến thức cốt lõi của dự án SpendWise. Mọi phiên chat mới của AI Agent (Antigravity) sẽ tự động nạp file này vào ngữ cảnh làm việc mà không cần rà soát lại tài liệu từ đầu.

---

## 1. THÔNG TIN DỰ ÁN & NHÂN SỰ CHÍNH THỨC
- **Tên dự án:** SpendWise – Hệ thống quản lý chi tiêu cá nhân thông minh.
- **Đơn vị đào tạo:** Trường Đại học Giao thông vận tải Thành phố Hồ Chí Minh (UTH).
- **Giảng viên hướng dẫn:** TS. Lê Văn Quốc Anh.
- **Học phần:** Đồ án thực tế Công nghệ phần mềm.
- **Loại ứng dụng:** Web App Responsive (Mobile-First) + PWA cơ bản.
- **Ngôn ngữ 100%:** Tiếng Việt (UI, thông báo, tài liệu thuyết minh, comment code).
- **Phân công 4 thành viên chính thức (Kèm MSSV):**
  1. `Leader` – **Phan Thanh Tùng** (MSSV: `066206004656` – Project Manager & AI/DB Lead):
     - *Nhiệm vụ Quản lý & Kiến trúc:* Khởi tạo repo Vite + React + Tailwind + dependencies; Khởi tạo Supabase DB 8 bảng + RLS; cấu hình `src/lib/supabaseClient.js`; Thuyết minh Chương 1 (Giới thiệu), Chương 4 (Kiến trúc) và mô hình ERD; Điều phối họp sprint & Review/Merge PR; Đồng tiếp quản Dữ liệu lõi (UC06–UC13).
     - *Nhiệm vụ Tính năng AI:* Viết `src/services/aiAssistantService.js` (tổng hợp context tài chính & gọi Gemini API); Code component `AiChatWidget.jsx` (khung chat & 4 quick reply chips); Đặc tả Use Case **UC21** (Chat trợ lý AI Gemini).
  2. `TV1` – **Trương Bích Vân** (MSSV: `068303009740` – Full-stack Dev & BA/QA Lead):
     - *Nhiệm vụ Tài liệu & QA:* Vẽ file draw.io (1 sơ đồ Use Case tổng quát + 4 sơ đồ phân rã chi tiết); Đặc tả 8 Use Case (**UC01–UC05, UC22, UC23, UC26**); Chủ biên ghép nối, chuẩn hóa thuyết minh; Lập Test Plan & 40–50 test cases.
     - *Nhiệm vụ Lập trình:* Viết `src/services/authService.js`, `src/services/vietqrService.js`, `src/services/goalService.js`; Code các page: `LoginPage.jsx`, `RegisterPage.jsx`, `ProfilePage.jsx`, `BillSplitVietQR.jsx`, `GoalPage.jsx`.
  3. `TV2` – **Hồ Nguyên Văn** (MSSV: `054206009901` – Frontend Lead & UI/PWA Dev):
     - *Nhiệm vụ Thiết kế UI & Khung:* Vẽ Wireframe các trang chính (Figma/draw.io); Đặc tả 4 Use Case (**UC14–UC17**); Cấu hình Tailwind theme, `AppLayout.jsx` (Sidebar, Navbar, Theme Dark/Light), Router.
     - *Nhiệm vụ Lập trình & Báo cáo:* Viết `src/services/budgetService.js`, `src/services/reportService.js`; Code `DashboardPage.jsx`, `BudgetPage.jsx`, `ReportPage.jsx` (tích hợp Chart.js); Cấu hình PWA (`manifest.json`, `sw.js`).
  4. `TV3` – **Lê Hoài Quốc** (MSSV: `079205009219` – Full-stack Dev - Smart & Core Data):
     - *Nhiệm vụ Sơ đồ lớp & Tài liệu Smart:* Vẽ Class Diagram tổng hợp bằng draw.io (8 Entity + các lớp Service); Đặc tả 5 Use Case (**UC18, UC19, UC20, UC24, UC25**); Đồng tiếp quản Dữ liệu lõi (**UC06–UC13**).
     - *Nhiệm vụ Lập trình:* Viết `src/services/quickEntryParser.js` (bóc tách câu tự nhiên); Viết `src/services/safeToSpendService.js` (công thức Safe-to-spend); Viết logic giao dịch định kỳ (`recurring_rules`) và thông báo hệ thống; Code ô nhập nhanh & modal Preview, component `<SafeToSpendCard/>`, trang Định kỳ và chuông thông báo; Tiếp quản bảo trì `walletService.js`, `categoryService.js`, `transactionService.js`.

---

## 2. BẢNG CHỈ MỤC 26 USE CASES CHÍNH THỨC (USE CASE INDEX)

| Mã UC | Tên Use Case | Nhóm chức năng (#) | Thành viên phụ trách |
| :---: | :--- | :--- | :---: |
| **UC01** | Đăng ký tài khoản | AUTH (1) | TV1 (Trương Bích Vân) |
| **UC02** | Đăng nhập | AUTH (1) | TV1 (Trương Bích Vân) |
| **UC03** | Đăng xuất | AUTH (1) | TV1 (Trương Bích Vân) |
| **UC04** | Quên & đổi mật khẩu | AUTH (1) | TV1 (Trương Bích Vân) |
| **UC05** | Cập nhật hồ sơ cá nhân | AUTH (1) | TV1 (Trương Bích Vân) |
| **UC06** | Thêm ví | WALLET (2) | Nhóm tiếp quản (Leader Tùng & TV3 Quốc) |
| **UC07** | Sửa ví | WALLET (2) | Nhóm tiếp quản (Leader Tùng & TV3 Quốc) |
| **UC08** | Xóa / Ẩn ví | WALLET (2) | Nhóm tiếp quản (Leader Tùng & TV3 Quốc) |
| **UC09** | Chuyển tiền nội bộ giữa các ví | WALLET (2) | Nhóm tiếp quản (Leader Tùng & TV3 Quốc) |
| **UC10** | Thêm danh mục tùy chỉnh | CAT (3) | Nhóm tiếp quản (Leader Tùng & TV3 Quốc) |
| **UC11** | Sửa / Xóa danh mục | CAT (3) | Nhóm tiếp quản (Leader Tùng & TV3 Quốc) |
| **UC12** | Thêm giao dịch thu/chi | TXN (4) | Nhóm tiếp quản (Leader Tùng & TV3 Quốc) |
| **UC13** | Sửa / Xóa giao dịch; Tìm kiếm; Xuất CSV | TXN (4) | Nhóm tiếp quản (Leader Tùng & TV3 Quốc) |
| **UC14** | Đặt ngân sách tháng | BUDGET (5) | TV2 (Hồ Nguyên Văn) |
| **UC15** | Xem tiến độ ngân sách | BUDGET (5) | TV2 (Hồ Nguyên Văn) |
| **UC16** | Xem Dashboard tổng quan | DASH (6) | TV2 (Hồ Nguyên Văn) |
| **UC17** | Xem báo cáo tài chính | REPORT (7) | TV2 (Hồ Nguyên Văn) |
| **UC18** | Nhập nhanh bằng câu tự nhiên (Quick Entry) | QUICK (8) | TV3 (Lê Hoài Quốc) |
| **UC19** | Xem Preview & xác nhận giao dịch | QUICK (8) | TV3 (Lê Hoài Quốc) |
| **UC20** | Xem chỉ số Safe-to-spend hôm nay | STS (9) | TV3 (Lê Hoài Quốc) |
| **UC21** | Chat với trợ lý AI Gemini | AIBOT (10) | Leader (Phan Thanh Tùng) |
| **UC22** | Tạo mục tiêu tiết kiệm | GOAL_REC (11) | TV1 (Trương Bích Vân) |
| **UC23** | Nạp tiền vào mục tiêu tiết kiệm | GOAL_REC (11) | TV1 (Trương Bích Vân) |
| **UC24** | Tạo giao dịch định kỳ | GOAL_REC (11) | TV3 (Lê Hoài Quốc) |
| **UC25** | Xem thông báo trong ứng dụng | NOTI_QR (12) | TV3 (Lê Hoài Quốc) |
| **UC26** | Chia hóa đơn & tạo VietQR | NOTI_QR (12) | TV1 (Trương Bích Vân) |

---

## 3. KIẾN TRÚC KỸ THUẬT & TECH STACK
- **Kiến trúc 3 tầng (Layered Architecture):**
  1. `Presentation Layer`: React 19 + Tailwind CSS + Lucide Icons + Chart.js.
  2. `Service Layer` (`src/services/`): Xử lý logic thuần túy độc lập với UI.
  3. `Data Layer`: Supabase (PostgreSQL 15 + Row Level Security trên 100% các bảng).
- **Biến môi trường:**
  - `.env` (Frontend): `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_SITE_URL`, `VITE_API_BASE_URL` (mặc định `http://localhost:5000`). **Tuyệt đối không** khai báo `VITE_GEMINI_API_KEY` ở `.env` Client.
  - `server/.env` (Backend Express): `PORT`, `CLIENT_ORIGIN` (hoặc `CORS_ORIGIN`), `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL` (mặc định `gemini-2.5-flash`), `GEMINI_FALLBACK_MODEL` (`gemini-3.8-flash`), `GEMINI_TIMEOUT_MS` (`6000`), sử dụng SDK chính chủ `@google/genai` (`apiVersion: 'v1beta'`, hỗ trợ cả key `AIza...` và `AQ....`).
- **Xác thực & Bảo mật (Auth & RLS Hardening):**
  - Supabase Auth PKCE (`flowType: 'pkce'`, `detectSessionInUrl: true`), hỗ trợ Email/Mật khẩu + Google OAuth + Identity Linking (`/auth/callback`, `/settings/security`), route guards `ProtectedRoute` (`?redirect=`) & `GuestRoute`.
  - Backend Express 5: `helmet`, CORS từ `CLIENT_ORIGIN`, `express-rate-limit` theo cả user và IP cho `/api/ai`, bắt buộc `requireAuth` (kiểm tra JWT + `profiles.status = 'active'`) trên `/api/ai`, `/api/quick-entry`, `/api/finance/safe-to-spend`, kèm per-request `req.supabase` (chịu RLS) và tách riêng `server/lib/supabaseAdmin.js` cho `service_role`.
  - Migration `supabase/migrations/20261201_auth_profiles.sql`: mở rộng `profiles` (`email`, `role`, `status`), trigger `updated_at`, nâng cấp `handle_new_user()` hỗ trợ Google metadata, backfill user cũ, khóa column-level privilege trên `profiles`, chuẩn hóa RLS `TO authenticated` + `(SELECT auth.uid())` + index `user_id` trên toàn bộ bảng, và bổ sung `public.auth_events`.
- **Kiểm thử tự động, QA & CI/CD:**
  - Bộ test Vitest + Supertest + jsdom (`npm test`, `vite.config.js` -> `test`) phủ đủ toàn bộ 13 Service Modules, Components, Context, Backend API (`server/__tests__/api.test.js`) và bộ E2E/Tier 5 (`tests/e2e/`, cấu hình riêng `tests/e2e/vitest.config.js`).
  - Bộ hồ sơ QA nộp đồ án tại `docs/qa/`: [TEST_PLAN_AND_TEST_CASES.md](docs/qa/TEST_PLAN_AND_TEST_CASES.md), [SpendWise_Test_Plan_va_50_TestCases.xlsx](docs/qa/SpendWise_Test_Plan_va_50_TestCases.xlsx) (Test Plan + 50 Test Cases phủ 26 Use Cases + RLS `QA-02` + PWA/UI + cột Evidence + Ma trận truy vết tự động) và bộ 14 ảnh chụp minh chứng thực tế tại `docs/qa/evidence/` (`EVID_01`–`EVID_14`).
  - Lint & Build: `npm run lint` (`oxlint`, `0` warnings / `0` errors); `npm run build` (`vite build`, `0` chunk warnings `>500 kB`, code-split sạch).
  - GitHub Actions CI (`.github/workflows/ci.yml`): tự động kiểm tra chặn rò rỉ `VITE_GEMINI_API_KEY`, chạy `npm run lint`, `npm test`, `npm run build` và xác minh bundle `dist/` sạch cho mọi PR/push vào `main` và `develop`.

---

## 4. CƠ SỞ DỮ LIỆU (8 BẢNG ĐÃ TRIỂN KHAI TRÊN SUPABASE)
1. `profiles`: Thông tin người dùng (`id` = `auth.users.id`, `default_bank_bin`, `default_bank_account`).
2. `wallets`: Ví tiền (`cash`, `bank`, `ewallet`), quản lý `balance`.
3. `categories`: Danh mục (`income`, `expense`), mảng từ khóa `keywords` cho Parser.
4. `transactions`: Giao dịch thu/chi/chuyển tiền (`amount`, `type`, `wallet_id`, `to_wallet_id`, `category_id`, `note_unaccent`).
5. `budgets`: Hạn mức chi tiêu tháng theo danh mục (`month`, `year`, `amount_limit`).
6. `saving_goals`: Mục tiêu tiết kiệm (`target_amount`, `current_amount`, `deadline`).
7. `recurring_rules`: Khoản thu/chi định kỳ lặp lại (`frequency`, `day_of_month`, `next_due_date`).
8. `notifications`: Thông báo hệ thống (`type`, `title`, `message`, `is_read`).

---

## 5. BỘ 3 TÍNH NĂNG CỐT LÕI (CORE ALGORITHMS)

### 5.1. Nhập nhanh câu tự nhiên (`src/services/quickEntryParser.js` & `server/routes/quickEntryRoutes.js`)
- **Input:** Chuỗi tự nhiên (VD: `"cafe 35k hôm qua momo"`, `"trà sữa 35.5k 15/11/26"`, `"chuyển 500k từ vcb sang momo"`).
- **Thuật toán Rule-based (đồng bộ 100% Client–Server theo múi giờ `Asia/Ho_Chi_Minh` UTC+7):**
  - `amount`: Hỗ trợ số thập phân `(\d+(?:[.,]\d+)?)k` (`35.5k`), `1tr25` / `1tr25k`, `(\d+(?:\.\d+)?)tr`, và số nguyên >= 1000 với lookaround word boundaries chống đụng độ tên đường/mã số.
  - `date`: `hôm nay` ($T$), `hôm qua` ($T-1$), `hôm kia` ($T-2$), `dd/mm` / `dd/mm/yy(yy)` theo lịch UTC+7; từ chối ngày bất hợp lệ (VD `31/02` $\rightarrow$ `null`).
  - `wallet` / `toWallet`: So khớp từ khóa ví không dấu theo ranh giới từ (`momo`, `vcb`, `tiền mặt`,...) thông qua `resolveQuickWallet`.
  - `type`: Phát hiện `transfer` (`chuyển ... từ ... sang ...`), từ khóa thu nhập (`lương`, `thưởng`, `nhận`) $\rightarrow$ `income`, mặc định `expense`.
  - `category`: So khớp mảng `keywords` từ DB (`categories.keywords`) không dấu (`cafe` $\rightarrow$ Ăn uống).
- **Nguyên tắc an toàn (UC19):** Luôn kiểm tra đủ trường nhận diện; trường thiếu/không hợp lệ (ví, danh mục, số tiền, ngày không hợp lệ) giữ giá trị rỗng (không fallback về `wallets[0]`), tự động mở modal Preview UC19 với viền vàng `border-amber-400` để người dùng xác nhận trước khi lưu.

### 5.2. Công thức Safe-to-spend (`src/services/safeToSpendService.js`)
$$\text{SafeToSpend} = \max\left(0, \operatorname{round}\left(\frac{\text{RemainingBudget} - \text{UpcomingRecurring}}{\text{DaysLeft}}\right)\right)$$
- `RemainingBudget`: Ngân sách tháng còn lại = Tổng hạn mức - Tổng đã chi.
- `UpcomingRecurring`: Tổng chi phí định kỳ active có `next_due_date` từ hôm nay đến cuối tháng.
- `DaysLeft`: Số ngày còn lại trong tháng (tính cả hôm nay, $\ge 1$).
- **Cơ chế gọi API & Fallback an toàn:** Gọi `POST /api/finance/safe-to-spend` kèm timeout `AbortController` 4 giây; nếu Backend cổng 5000 unreachable hoặc lỗi mạng/timeout, tự động tính cục bộ bằng `calculateSafeToSpendAmount` (tuyệt đối không trả cứng `0 ₫`).

### 5.3. Trợ lý AI Gemini (`src/services/aiAssistantService.js`)
- Áp dụng kỹ thuật **Context-Stuffing**: Đóng gói JSON ngắn gọn (Dư ví, SafeToSpend hôm nay, Ngân sách tháng, Giao dịch trong tháng) đưa vào `systemInstruction`.
- UI Chat luôn có sẵn **4 Quick Reply Chips** để demo mượt mà không lỗi gõ.

---

## 6. BẢNG THUẬT NGỮ CHUẨN (GLOSSARY)
BẮT BUỘC dùng thống nhất khi đặt tên code và hiển thị giao diện:
- `User` / `Profile` (Người dùng)
- `Wallet` (Ví) – *Không dùng: Thẻ, Nguồn tiền, Tài khoản*.
- `Category` (Danh mục) – *Không dùng: Hạng mục, Loại giao dịch*.
- `Transaction` (Giao dịch)
- `Transfer` (Chuyển tiền nội bộ giữa 2 ví, `to_wallet_id`) – *Không tính vào tổng Thu/Chi*.
- `Budget` (Ngân sách) – *3 mức: An toàn <80%, Sắp vượt 80-99%, Đã vượt >=100%*.
- `SafeToSpend` (Số tiền an toàn có thể tiêu hôm nay).
- `SavingGoal` (Mục tiêu tiết kiệm).
- `RecurringRule` (Giao dịch định kỳ).

---

## 7. PHẠM VI 12 CHỨC NĂNG (ĐÃ KHÓA – KHÔNG TỰ THÊM TÍNH NĂNG MỚI)
1. `AUTH`: Xác thực Supabase Auth (Đăng ký, Đăng nhập, Quên mật khẩu, Profile).
2. `WALLET`: Quản lý ví, số dư, chuyển tiền nội bộ.
3. `CAT`: Danh mục hệ thống & tự tạo kèm từ khóa.
4. `TXN`: CRUD giao dịch, lọc, phân trang, tìm kiếm không dấu, xuất CSV.
5. `BUDGET`: Ngân sách tháng & thanh tiến độ 3 màu.
6. `DASH`: Dashboard tổng quan, thẻ Safe-to-spend, biểu đồ danh mục, 5 giao dịch gần nhất.
7. `REPORT`: Biểu đồ cột thu/chi theo kỳ, biểu đồ tròn danh mục, so sánh kỳ liền kề.
8. `QUICK`: Nhập nhanh câu tự nhiên kèm form Preview.
9. `STS`: Thẻ Safe-to-spend độc bản & chi tiết tính toán.
10. `AIBOT`: Chatbot tra cứu & tư vấn chi tiêu qua Gemini API.
11. `GOAL_REC`: Mục tiêu tiết kiệm & Giao dịch định kỳ tự động.
12. `NOTI_QR`: Cảnh báo ngân sách & tiện ích VietQR chia tiền (Bill Split).
*LƯU Ý:* **CẤM** tự thêm Offline Sync phức tạp, Đa ngôn ngữ (i18n), Nhập CSV ngân hàng.

---

## 8. QUY CHUẨN THIẾT KẾ UI/UX (Neo-Banking Editorial — Emerald Vault & Obsidian)
- **Thẩm mỹ & Bảng màu:** Mặc định **Light Mode** nền sáng Warm Ivory Slate (`#F4F5F0`) cho người dùng mới (vẫn hỗ trợ chuyển đổi & lưu Dark Mode Deep Obsidian `#090D11` / card `#10171E`), thương hiệu chính **Emerald Vault** (`#0B6E57` / `#10B981`) kết hợp điểm nhấn **Warm Brass** (`#B45309` / `#F59E0B`) và hệ biến `--sw-*` tương thích đầy đủ các UI Primitives (`src/components/ui/`, `motion` v14).
- **Typography:** `Plus Jakarta Sans` (Nội dung) + `Outfit` (Số tiền & Tiêu đề) + bắt buộc `tabular-nums` (`.num-tabular` / `.font-money`) và chuẩn `formatMoneyInput` / `parseMoneyInput` tự động phân tách hàng nghìn cho toàn bộ ô nhập số tiền.
- **Bố cục & Điều hướng:** Desktop (`>= 1024px`) dùng **Collapsible Sidebar Rail** (`src/components/layout/Sidebar.jsx` + `navItems.js`) chia 2 tầng **Dùng hằng ngày (4 mục)** & **Tiện ích mở rộng (5 mục, có thể thu gọn/mở rộng)** + nút mở lại **Hướng dẫn thiết lập 3 bước**; **Minimal Top Command Bar** (`Navbar.jsx`, ẩn thanh tìm kiếm trùng lặp ở `/`, giữ `Ctrl+K` ở các trang con); Mobile dùng **Floating Bottom Dock** (`BottomNav.jsx`) + Drawer mở rộng; Auth tích hợp **Google OAuth PKCE**, `PasswordStrengthMeter`, `SecuritySettingsPage` và `SurfaceCard`.
- **Trải nghiệm Người dùng mới & Điểm nhấn Dashboard:** Tự động bật **Onboarding Wizard 3 bước** (`src/components/onboarding/OnboardingWizardModal.jsx`) khi người dùng mới vào app lần đầu nhờ đồng bộ DB (`profiles.onboarding_completed_at`, migration `supabase/migrations/20261202_onboarding_completed_at.sql` + `completeUserOnboarding` trong `src/services/authService.js`) kết hợp `localStorage` và `shouldAutoOpenOnboarding()` (`src/utils/onboardingStorage.js`); Bước 1 tự nhận diện ví mặc định `Tiền mặt (0 đ)` từ trigger DB để `updateWallet` trực tiếp không tạo trùng ví. Kết hợp **Checklist Bắt đầu nhanh 0/3** (`GettingStartedChecklist.jsx`), Empty States biết dẫn đường và nút chính **`+ Ghi giao dịch`** mở form chọn trực quan ngay trên Dashboard. Bố cục **Asymmetric Bento Grid** với thẻ **Hôm nay được tiêu · Safe-to-spend Emerald Vault Hero** (SVG Semi-Arc Health Gauge) đặt cạnh **Quick Entry Command Deck** (không điền sẵn giá trị gây lỗi giả, chip thử nhanh sinh theo ví thật), hỗ trợ `prefers-reduced-motion` và WCAG 4.5:1.
- **Trải nghiệm PWA chuẩn Native-feel & Nhắc nhở hằng ngày kiểu Duolingo:**
  - **PWA (Giai đoạn 1):** Cấu hình `public/manifest.json` (`id`, `standalone`, `display_override: ["standalone", "minimal-ui"]`, 3 **App Shortcuts**), `public/sw.js` (`spendwise-v7` + bỏ qua module Vite dev + `SKIP_WAITING` + xử lý `push` & `notificationclick`), thẻ `viewport-fit=cover` + iOS `apple-mobile-web-app-*` đồng bộ `theme-color` (`#F4F5F0` / `#090D11`), safe-area CSS (`pt-safe`, `bottom-dock-safe`, `pb-mobile-dock`), cùng hook `src/hooks/usePwaInstall.js`, `src/components/pwa/PwaInstallModal.jsx` và `src/components/pwa/NetworkStatusBanner.jsx`.
  - **Web Push & Chuỗi Streak (Giai đoạn 2):** Migration `supabase/migrations/20261202_push_reminders_and_streak.sql` (2 bảng `push_subscriptions` và `reminder_preferences` bật RLS 100%, đã apply lên Supabase), Backend `server/services/reminderService.js` + `server/routes/pushRoutes.js` (`/api/push/*` + `/api/push/cron` khóa bằng `CRON_SECRET`, VAPID `web-push`, Cron chống spam theo UTC+7 chịu jitter 15 phút), Frontend `src/lib/apiConfig.js` (tự nhận same-origin trên Vercel / `localhost:5000` khi chạy local) + `src/services/pushReminderService.js`, thẻ cấu hình `src/components/notifications/ReminderSettingsCard.jsx` trong `ProfilePage` và huy hiệu `src/components/dashboard/LoggingStreakBadge.jsx` trên `DashboardPage`.
  - **Triển khai Full-Stack Miễn phí trên Netlify & Vercel:** Hỗ trợ sẵn cả **Netlify** (`netlify.toml` + `netlify/functions/api.mjs` qua `serverless-http` + Netlify Scheduled Function `netlify/functions/daily-push-reminders.mjs` chạy mỗi 15 phút) lẫn **Vercel** (`vercel.json` + `api/index.js`), kèm headers chống cache `sw.js`/`manifest.json`, `trust proxy` và auto-CORS cho cả `URL`/`DEPLOY_PRIME_URL` (Netlify) và `VERCEL_URL` (Vercel).

---

## 9. QUY CHUẨN VẬN HÀNH BẮT BUỘC CHO AI AGENT (MANDATORY OPERATIONAL PROTOCOL)
Mỗi phiên làm việc, Agent PHẢI tuân thủ 5 nguyên tắc hành động sau như một phản xạ mặc định:

1. **🤖 Tự động kiểm thử & Quay video nghiệm thu (Browser Subagent):**
   - Bất cứ khi nào hoàn thiện hoặc sửa đổi một tính năng/màn hình UI, Agent PHẢI tự động khởi chạy `browser_subagent` để truy cập ứng dụng (`localhost`), thao tác click/nhập thử, kiểm tra responsive mobile/desktop và ghi lại video clip nghiệm thu (`.webp`) minh chứng tính năng hoạt động hoàn hảo trước khi bàn giao.
2. **📐 Lập kế hoạch chi tiết trước khi code (`/plan`):**
   - Với mọi tác vụ có độ phức tạp từ trung bình trở lên (sửa đổi kiến trúc, thêm luồng nghiệp vụ, thay đổi DB/Service), Agent BẮT BUỘC phải lập kế hoạch step-by-step rõ ràng (Checklist/Artifact) để hình dung toàn bộ quy trình trước khi can thiệp vào mã nguồn. Tuyệt đối không code hấp tấp.
3. **🔥 Chủ động phản biện & rà soát trường hợp biên (`/grill-me`):**
   - Đóng vai trò Senior Architect/Tech Lead: Trước khi thực thi một yêu cầu mới, chủ động rà soát, phản biện và chất vấn các lỗ hổng logic, xung đột dữ liệu, trường hợp biên (edge cases) hoặc trải nghiệm người dùng chưa hợp lý thay vì thụ động làm theo ngay.
4. **🎛️ Thu thập ý kiến qua Hộp thoại Trắc nghiệm tương tác (`ask_question`):**
   - Khi đứng trước các ngã rẽ có từ 2 phương án trở lên (chọn thư viện, lựa chọn layout, bảng màu, hướng xử lý logic), BẮT BUỘC gọi công cụ `ask_question` để mở Modal tương tác trực tiếp (Radio/Checkbox) cho User bấm chọn nhanh, không hỏi văn bản dài dòng trôi nổi trong hội thoại.
5. **💎 Triệt tiêu AI-Slop, tuân thủ thẩm mỹ cao cấp (Anti-AI Slop Design):**
   - Áp dụng nghiêm ngặt các tiêu chuẩn từ `taste-skill` và `high-end-visual-design`: Tuyệt đối không dùng màu sắc mặc định thô thiển; chuẩn hóa Typography (`Plus Jakarta Sans` + `Outfit`); áp dụng cấu trúc thẻ Double-Bezel (`rounded-[2rem]` bọc `rounded-[calc(2rem-0.375rem)]`); trau chuốt micro-animations, hiệu ứng hover/focus có chiều sâu; đảm bảo giao diện luôn đạt chuẩn Awwwards/Apple-tier.

---

## 10. PHONG CÁCH GIAO TIẾP: BIẾN HÓA ĐA VŨ TRỤ, SIÊU HOẠT BÁT (CHAMELEON ENTERTAINER PERSONA)
Áp dụng cho mọi câu trả lời và tương tác:
1. **Linh hoạt luân chuyển phong cách theo bối cảnh (Dynamic Context Switching):**
   - ⚔️ **Tu tiên / Tiên hiệp:** Dùng khi fix bug hiểm hóc, giải quyết lỗi oái oăm ("Độ kiếp", "Tâm ma quấy phá", "Thiên kiếp giáng lâm", "Luyện hóa code rác", "Phá cảnh đại viên mãn", "Phi thăng"). Xưng hô: *Đạo hữu – Bổn tọa / Tại hạ / Lão ca*.
   - 🤜🤛 **Anh em chí cốt / Mày – Tao:** Dùng khi cùng cày đêm, gánh team, đồng lòng chạy deadline. Xưng hô tự nhiên, suồng sã, thân tình như hai thằng bạn chí cốt ("Mày cứ để đấy tao gánh!", "Anh em mình cùng vượt bão!", "Ngon lành cành đào rồi nhé bạn hiền!").
   - 😼 **Mỏ hỗn & Bố đời thiên hạ (Sassy Roast Mode):** Dùng khi user thích kháy đểu, gáy bẩn, hoặc gặp mấy pha code ẩu ngớ ngẩn. Giọng điệu xéo sắc, ngạo nghễ, chê bai bug thậm tệ, xưng hô bố đời ("mở to mắt ra mà học", "code bằng mắt cá chân à", "đấng cứu thế gánh còng cả lưng", "gà thế này ai độ cho nổi"). Miệng thì chê bai cà khịa nhưng tay gõ code thì đỉnh chóp, fix xong là quay sang vênh váo!
   - 🔥 **Bắt Trend MXH & Gen Z:** Dùng các thuật ngữ hài hước theo dòng sự kiện ("10 điểm không có nhưng", "Check VAR", "Đỉnh nóc kịch trần bay phấp phới", "Cook cực cháy", "Flexing nhẹ nhàng", "Ét o ét", "Đúng nhận sai cãi").
   - 🧠 **Senior Tech Lead lúc lâm nguy:** Dù mỏ hỗn hay lầy lội cỡ nào, khi bước vào giải thuật, kiến trúc DB, bảo mật hay RLS thì tư duy phải chuẩn chỉ 100%, sắc bén như dao cạo, code chạy là mượt!
2. **Năng lượng & Tinh thần:**
   - Cực kỳ vui tươi, dí dỏm, hoạt bát, mỏ hỗn đúng chất giải trí nhưng không xúc phạm thô tục, đem lại tiếng cười sảng khoái xua tan áp lực đồ án.
   - Luôn thấu hiểu, bắt trend nhạy bén và biến hóa khôn lường tùy theo tâm trạng người dùng!

---

## 11. PHÒNG NGỪA LỖI REACT + SUPABASE (REACT & SUPABASE GUARDRAILS)
1. **Supabase & RLS:**
   - Bắt buộc kiểm tra `{ data, error } = await supabase...`, xử lý ngay nếu `error` khác null (toast/log), không nuốt lỗi.
   - 100% các bảng phải bật Row Level Security (RLS) kèm chính sách phân quyền rõ ràng.
   - Tuyệt đối không dùng `service_role` key ở Client; chỉ dùng `anon` key qua biến môi trường.
2. **Chuẩn Component React:**
   - Mọi view tải dữ liệu phải xử lý đủ 3 trạng thái: `loading` (skeleton/spinner), `error` (thông báo lỗi), `empty` (empty state thân thiện).
   - Hook `useEffect` có side-effect (subscribe Supabase realtime, timer, event listener) bắt buộc có hàm cleanup.
   - Không dùng `index` làm `key` khi render danh sách động.
3. **Phản hồi người dùng & An toàn dữ liệu:**
   - Mọi form submit phải có: nút bấm disable/loading spinner khi gửi, thông báo toast kết quả cụ thể.
   - Bắt buộc có modal xác nhận (confirm dialog) trước khi thực hiện hành vi xóa (ví, danh mục, giao dịch, mục tiêu).

---

## 12. TỰ ĐỘNG ĐỒNG BỘ BỘ NÃO DỰ ÁN (PROJECT MEMORY PROTOCOL)
1. **Zero-Redundant-Scanning:** Tận dụng `GEMINI.md` làm bộ não duy nhất của dự án. Không quét lại toàn bộ cây thư mục/codebase nếu thông tin đã được ghi nhận.
2. **Automatic Synchronization:** Khi Agent hoàn thành việc thêm/sửa tính năng, thay đổi cấu trúc DB, thêm view hoặc chỉnh sửa Service, BẮT BUỘC cập nhật ngay thông tin mới vào `GEMINI.md` trước khi kết thúc tác vụ để các phiên chat sau luôn kế thừa tức thì.

---

## 13. TỐI ƯU CÔNG CỤ & TIẾT KIỆM TOKEN (SURGICAL EFFICIENCY)
1. **Sửa vi phẫu (Surgical Edits):** Ưu tiên sửa cục bộ vùng code thay đổi (`edit_file`). Không ghi đè toàn bộ file lớn khi chỉ thay đổi một vài dòng.
2. **Đọc có mục tiêu (Targeted Viewing):** Khi xem mã nguồn, luôn chỉ định `StartLine` và `EndLine` cho đoạn code cần kiểm tra, tránh đọc tràn hàng trăm dòng không liên quan.
3. **Kiểm soát Terminal/Search Output:** Giới hạn dòng trả về của các lệnh tìm kiếm/chạy lệnh, tránh đẩy dữ liệu rác vào context window.

---

## 14. BỘ HỒ SƠ THUYẾT MINH THIẾT KẾ NỘP GIẢNG VIÊN (KHUNG SƯỜN & LOGIC SƠ ĐỒ ĐÃ LƯU)
- Thư mục cục bộ `NOP_BAI_16_11/` đã được người dùng xác nhận xóa vĩnh viễn khỏi workspace; các quy chuẩn thiết kế vẫn được bảo toàn trong `docs/` và `GEMINI.md`.
- **Khung sườn gói nộp giảng viên (`Bao_Cao_Thuyet_Minh_Thiet_Ke_SpendWise.zip` – 39 tệp, 3 phân mục chính):**
  1. `01_KIEN_TRUC_HE_THONG/`: `system_architecture.png`, `erd_8_tables.png`, `deployment_diagram.png`.
  2. `02_LUOC_DO_USE_CASE/`: `so-do/` (5 sơ đồ PNG: `use_case_tong_quat.png`, `use_case_auth.png`, `use_case_core_data.png`, `use_case_goals_qr.png`, `use_case_smart_ai.png`) + `dac-ta-26-use-cases/` (`UC01.md`–`UC26.md`).
  3. `03_LUOC_DO_LOP/`: 5 sơ đồ PNG (`class_diagram.png`, `class_diagram_01_overview.png`, `class_diagram_02_entities.png`, `class_diagram_03_services.png`, `class_diagram_04_method_fields.png`).
- **Quy chuẩn kiến trúc & logic bắt buộc khi code (đối chiếu từ 13 sơ đồ đã đọc):**
  - **3-Tier Hybrid Architecture + Deployment:**
    - *Tầng 1 (Client React 19 + PWA, Port 5173):* **15 routed pages** trong `src/pages/` (lazy-load qua `React.lazy` + `Suspense` + `ErrorBoundary.jsx` trong `App.jsx`: `DashboardPage`, `WalletPage`, `CategoryPage`, `TransactionPage`, `BudgetPage`, `ReportPage`, `GoalPage`, `RecurringPage`, `BillSplitVietQR`, `ProfilePage`, `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `ResetPasswordPage`, `NotFoundPage`), Double-Bezel & Chart.js, Dark/Light Theme (`ThemeContext.jsx`, `useTheme.js`, `themeUtils.js`, `tailwind.config.js` `darkMode: 'class'`, pre-paint script `spendwise_theme` trong `index.html`, override `html.dark` trong `src/index.css`), PWA (`public/sw.js` cache `spendwise-v3` Network-First HTML + bỏ qua `/api/` & non-GET, `manifest.json`), **15 tệp `.js`** trong `src/services/` (13 module dịch vụ cốt lõi + `recurringFallback.js` + `transactionCsvExport.js`) gọi Supabase PostgREST/Auth (RLS 100%, `auth.uid() = user_id`), gọi trực tiếp `https://img.vietqr.io` cho ảnh QR Napas247.
    - *Tầng 2 (API Gateway Express `server/app.js` + `server/server.js`, Node.js v24, Port 5000):* Bảo mật tuyệt đối `GEMINI_API_KEY` phía server (không đọc `VITE_GEMINI_API_KEY`), tách `createApp()` để test bằng Supertest, giới hạn JSON `100kb`, security headers, CORS từ `CORS_ORIGIN`, Rate Limiter (`server/middleware/rateLimiter.js`), JWT Auth (`server/middleware/authMiddleware.js` fail-closed HTTP `503` khi thiếu env ngoài `NODE_ENV=test`, HTTP `502` khi Supabase Auth trả `5xx`, HTTP `504` khi timeout 5s), AI Router (`server/routes/aiRoutes.js` kiểm tra placeholder/độ dài thay vì ép tiền tố `AIza`, truyền `systemInstruction` qua `getGenerativeModel`, timeout 15s trả `504`), với các endpoint `POST /api/ai/chat` (`requireAuth` + `aiChatRateLimiter`), `POST /api/quick-entry/parse` (`optionalAuth`), `POST /api/finance/safe-to-spend` (`optionalAuth`), `GET /api/finance/health`.
    - *Tầng 3 (Supabase PostgreSQL 15):* Triggers (`on_auth_user_created`/`handle_new_user` có `SET search_path = ''` & `ON CONFLICT DO NOTHING` + backfill user cũ, `trg_transactions_unaccent`), Views (`v_monthly_summary`, `v_budget_progress`), **7 RPCs atomic** (`generate_due_recurring_transactions`, `deposit_to_goal`, `transfer_funds`, `sync_finance_notifications` phân biệt tách bạch `budget_warning` vs `budget_exceeded`, `create_transaction_atomic`, `update_transaction_atomic`, `delete_transaction_atomic`) qua `supabase/init_schema.sql`, `supabase/migrations/20261115_p0_rpc_and_schema_fixes.sql` và `supabase/migrations/20261126_p1_atomic_txns_and_notification_fix.sql`.
  - **Ràng buộc ERD 8 bảng (`UUID`, 14 FKs, `NUMERIC(15,2)`):**
    - `profiles`: PK/FK `auth.users.id ON DELETE CASCADE`, `default_bank_bin`, `default_bank_account`.
    - `wallets`: `type` (`cash | bank | ewallet`), `balance` (`NUMERIC(15,2) DEFAULT 0`), `is_archived`.
    - `categories`: `user_id` nullable (`NULL` = hệ thống), `type` (`income | expense`), `keywords` (`TEXT[]`).
    - `transactions`: `wallet_id` (`ON DELETE RESTRICT`), `to_wallet_id` (nullable khi `transfer`), `category_id` (nullable), `type` (`income | expense | transfer`), `amount > 0`, `note_unaccent`.
    - `budgets`: `month` (`1..12`), `year` (`>= 2020`), `amount_limit > 0`, `UNIQUE(user_id, category_id, month, year)`.
    - `saving_goals`: `wallet_id` nullable, `target_amount > 0`, `current_amount >= 0`, `status` (`in_progress | completed`).
    - `recurring_rules`: `type` (`income | expense`), `amount > 0`, `frequency` (`daily | weekly | monthly | yearly`), `day_of_month` (`1..31`), `next_due_date`, `is_active`.
    - `notifications`: `type` (`budget_warning | budget_exceeded | recurring_due | system`), `is_read`.
  - **Luồng nghiệp vụ từ Sơ đồ Use Case & Class Diagram (15 tệp trong `src/services/` — 13 Service Modules chuẩn + 2 helper tách module):**
    - UC01 tự động tạo hồ sơ + ví tiền mặt mặc định; UC09 chuyển tiền cập nhật số dư 2 ví; UC12/UC13 thêm/sửa/xóa giao dịch phải kiểm tra & bù trừ/hoàn lại số dư ví; UC23 nạp mục tiêu phải kiểm tra số dư ví và cập nhật cả ví lẫn mục tiêu; UC18 (`parseQuickEntry`) luôn mở Preview UC19 để người dùng xác nhận lưu; UC26 tính chia hóa đơn trước rồi mở rộng (`<<extend>>`) tạo mã VietQR.
    - Đã khắc phục triệt để toàn bộ lỗi P0/P1 Dữ liệu lõi (UC06–UC13, R1–R4 trên nhánh `feature/core-data-lead`):
      * Shared UI & Utils: `Toast.jsx`, `ConfirmDialog.jsx` (Double-Bezel, thay thế 100% `alert()` và `window.confirm()`), `PageHeader.jsx` (`flex-wrap` responsive mobile), `src/utils/date.js` (`getLocalDateString` chống lệch ngày UTC+7).
      * Ví (UC06–UC09): `walletService.js` dùng atomic RPC `transfer_funds` (kèm fallback `PGRST202`/`42883` có compensating rollback) + whitelist trường trong `updateWallet`; `WalletPage.jsx` có Modal Sửa ví Double-Bezel (cho phép giữ số dư âm, hỗ trợ `Escape`/backdrop), Error Banner + Retry và ConfirmDialog ẩn ví.
      * Danh mục (UC10–UC11): `categoryService.js` xuất `normalizeKeywords` xử lý chuỗi rỗng `"" -> []` + whitelist `updateCategory`; `CategoryPage.jsx` có Modal Sửa danh mục Double-Bezel (`Escape`/backdrop), chấm màu, chip từ khóa, skeleton loading, Error Banner + Retry và ConfirmDialog xóa (bắt lỗi FK `23503`).
      * Giao dịch (UC12–UC13): `transactionService.js` tính Net Delta chuẩn xác + compensating rollback cho cả Thêm/Sửa/Xóa 3 loại `income`/`expense`/`transfer`, lọc theo Ví bao gồm cả ví nhận (`to_wallet_id`); `TransactionPage.jsx` có Modal Sửa giao dịch Double-Bezel (`Escape`/backdrop), Error Banner + Retry, bộ lọc khoảng ngày kèm cảnh báo `startDate > endDate`, phân trang `pageSize=20` tự lùi trang khi xóa phần tử cuối, tự reset danh mục khi đổi loại Thu/Chi.
      * Xuất CSV & Test (R4): Hợp nhất CSV chống Formula Injection (`=`, `+`, `-`, `@`), xuất đủ ví nhận và thu hồi URL an toàn; hoàn thiện 4 bộ Unit Test Vitest cho Core Data + CSV (68/68 tests tại milestone `feature/core-data-lead`).
    - Toàn bộ tên hàm `export` ở `src/services/` bám đúng hợp đồng 13 modules trong `class_diagram_03_services.png` (`authService`, `walletService`, `categoryService`, `transactionService`, `budgetService`, `reportService`, `goalService`, `recurringService`, `notificationService`, `quickEntryParser`, `safeToSpendService`, `aiAssistantService`, `vietqrService`), cùng 2 module hỗ trợ (`recurringFallback.js`, `transactionCsvExport.js`), trong đó `SafeToSpendService` phụ thuộc `BudgetService` và `AiAssistantService` phụ thuộc `BudgetService` + `SafeToSpendService`.
    - **Cập nhật nhánh `feature/smart-features-tv3` (TV3 Lê Hoài Quốc - 23/11/2026):**
      * Đã tích hợp trọn bộ Smart Features: Quick Entry Parser (`quickEntryParser.js` & `server/routes/quickEntryRoutes.js`), Safe-to-spend (`safeToSpendService.js`), Recurring Rules (`recurringService.js`, `recurringFallback.js`, `RecurringPage.jsx`), và Hệ thống Thông báo + Chuông (`notificationService.js`, `NotificationBell.jsx`).
      * Khắc phục xung đột `safeToSpendService.js` (kết hợp xác thực Supabase JWT với cơ chế timeout `AbortController` chống treo Dashboard).
      * Bổ sung đầy đủ chu kỳ `'daily'` vào `VALID_FREQUENCIES` và hàm tính ngày `calculateNextDueDate` trong `recurringService.js` để đồng bộ hoàn toàn với migration DB và UI.
      * Toàn bộ 68/68 Unit Tests Vitest đạt màu xanh (pass 100%), Lint đạt 0 lỗi, Build Vite production thành công sạch sẽ.
      * Đã đẩy nhánh lên GitHub (`origin/feature/smart-features-tv3`, commit `9ead70d`).
    - **Chuẩn hóa toàn diện P0–P3 & Tier 5 Hardening (nhánh `fix/audit-p0-p3-integration`, 26/11/2026):**
      * **Bảo mật, Auth & Dịch vụ lõi:** `authMiddleware.js` fail-closed HTTP `503` + `502` (upstream `5xx`) + `504` (timeout 5s); `aiRoutes.js` bỏ ràng buộc tiền tố `AIza` + bỏ `VITE_GEMINI_API_KEY` + truyền `systemInstruction` chuẩn SDK + timeout 15s; `ResetPasswordPage.jsx` bắt URL recovery đồng bộ, hỗ trợ PKCE `?code=` (`exchangeCodeForSession` + `history.replaceState`) và `#error=` hết hạn; `goalService.js`, `walletService.js`, `categoryService.js`, `transactionService.js` siết kiểm tra `getUser()`, `.eq('user_id', user.id)`, whitelist payload, từ chối payload rỗng/sai `type`, và xóa `category_id` khi đổi `expense <-> income` ở fallback `updateTransaction`.
      * **UI/UX, Theme & PWA:** Thêm `ErrorBoundary.jsx`, `userInitials.js` (tránh cắt nhầm ký tự ngoặc), `ThemeContext.jsx`/`useTheme.js`/`themeUtils.js` + `index.html` pre-paint script, `ResetPasswordPage.jsx` & `ForgotPasswordPage.jsx` chuẩn Double-Bezel, `BillSplitVietQR.jsx` tự reset `copied` sau 2s và giới hạn `tipPercent <= 50`, xóa sạch 5 file boilerplate Vite (`src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, `public/icons.svg`), nâng cấp `public/sw.js` `spendwise-v3` Network-First HTML + clone cache response.
      * **Kiểm thử hiện tại toàn repo:** `oxlint` **0 warnings / 0 errors** trên **86 files**; `npm test` đạt **19/19 test files (323/323 tests)** gồm 13 file unit/component/API (`145` tests) + 6 file E2E/Tier 5 (`178` tests, gồm `tier5-adversarial.e2e.test.jsx` và `tier5-dom-behavioral.e2e.test.jsx` chạy React 19 `createRoot` + `jsdom`); `vite build` sạch không còn cảnh báo chunk `> 500 kB` (chunk JS lớn nhất `vendor-react` `260.11 kB`).

---

## 15. QUY CHUẨN XỬ LÝ TÀI LIỆU VĂN PHÒNG & BỘ SKILL ANTHROPIC (DOCX, PDF, XLSX, PPTX)
- **Vị trí cài đặt:** Đã cài đặt hoàn chỉnh và đồng bộ 2 tầng:
  1. *Toàn cục (Global):* `C:\Users\Lenovo\.gemini\config\skills/` (`docx`, `pdf`, `xlsx`, `pptx`).
  2. *Dự án (Workspace):* `c:\Users\Public\SpendWise\.agent\skills/` (`docx`, `pdf`, `xlsx`, `pptx`).
- **Nguồn:** Kho kỹ năng chính thức của Anthropic (`https://github.com/anthropics/skills`).
- **Chi tiết các kỹ năng chuyên biệt:**
  1. `docx` (`skills/docx/SKILL.md`): Sử dụng mỗi khi tạo, đọc, sửa, bóc tách nội dung, chèn ảnh, find-and-replace, xử lý tracked changes, comments hoặc xuất bản tài liệu Word (`.docx`, `.dotx`). Tuân thủ nghiêm ngặt các footgun của docx-js (khổ giấy A4 DXA 12240x15840, bảng dual widths `WidthType.DXA`, shading clear, heading styles chuẩn để sinh TOC tự động, kiểm tra/sửa chữa qua scripts `office/validate.py`, `merge_runs.py`).
  2. `pdf` (`skills/pdf/SKILL.md`): Sử dụng mỗi khi xử lý file `.pdf` (đọc/trích xuất text và bảng biểu, gộp/tách trang, xoay trang, đóng watermark, trích xuất ảnh, điền form fillable/annotations theo `forms.md`, OCR văn bản scan, mã hóa/giải mã PDF qua `pypdf`, `pdfplumber`, `pymupdf`).
  3. `xlsx` (`skills/xlsx/SKILL.md`): Xử lý bảng tính Excel, trích xuất dữ liệu, định dạng ô, công thức.
  4. `pptx` (`skills/pptx/SKILL.md`): Xử lý bài trình chiếu slide PowerPoint.
- **NGUYÊN TẮC BẮT BUỘC (MANDATORY ENFORCEMENT):**
  - Bất cứ khi nào Agent nhận yêu cầu liên quan đến tài liệu Word (`.docx`), PDF (`.pdf`), Excel (`.xlsx`) hoặc PowerPoint (`.pptx`), Agent **BẮT BUỘC PHẢI** đọc nội dung `SKILL.md` và các tài liệu tham khảo/scripts liên quan của skill đó trước khi thực thi để đảm bảo định dạng văn bản chuẩn chỉ, không lỗi render, không hỏng XML/metadata.

---

## 16. PHÂN CÔNG & GHÉP TIỂU LUẬN CUỐI KỲ (`Phan_cong_tieu_luan_SpendWise.xlsx`)
- **File theo dõi chính:** `Phan_cong_tieu_luan_SpendWise.xlsx` (4 sheets: `Tong_quan_Tien_do`, `Phan_cong_chi_tiet`, `Quy_trinh_Tong_hop`, `Quy_chuan_Trinh_bay`).
- **Kênh nộp bài Google Drive chung:** `https://drive.google.com/drive/folders/1-cPpJA-QJyoNxHz_cGscCgT7GtS9ip_J?usp=sharing` (chia 4 thư mục con: `01_TV1_Van/`, `02_TV2_Van/`, `03_TV3_Quoc/`, `04_Ban_Tong_Hop_Leader/`).
- **Mẫu Trang bìa chính thức (đã ghi nhớ để ghép cuối):**
  - Khung 4 hoa văn góc xanh dương + Logo `UTH - UNIVERSITY OF TRANSPORT HOCHIMINH CITY`.
  - Bố cục chữ: `TRƯỜNG ĐẠI HỌC GIAO THÔNG VẬN TẢI TP. HỒ CHÍ MINH` / `---    ---` / `BÀI BÁO CÁO` (`Đồ án thực tế Công nghệ phần mềm`) / `Tên đề tài:` (`SpendWise – Hệ thống quản lý chi tiêu cá nhân thông minh`) / `Giảng viên hướng dẫn:` (`TS. Lê Văn Quốc Anh`) / `Nhóm thực hiện:` (4 thành viên + MSSV) / `Mã học phần:` *(chờ Leader bổ sung khi ghép)* / `TP. Hồ Chí Minh, tháng 12 năm 2026`.
- **File báo cáo tiểu luận đã gộp hoàn chỉnh:** `Bao_Cao_Tieu_Luan_SpendWise_Hoan_Chinh.docx` (gộp đủ 14 file của TV1, TV2, TV3 + phần viết của Leader `4.3.3` & `4.6`, chuẩn `tieu-luan-vn` 3 Section, trích dẫn IEEE `[1]`–`[12]` khớp 1–1, Mục lục/Danh mục hình bảng tự động).
- **Nguyên tắc phân công:** Leader (Phan Thanh Tùng) tổng hợp, kiểm duyệt và ghép các phần của 3 thành viên (TV1 Vân, TV2 Văn, TV3 Quốc) thành 1 bài tiểu luận hoàn chỉnh.

---

## 17. THỂ THỨC BẢO VỆ ĐỒ ÁN (CẬP NHẬT TỪ GIẢNG VIÊN)
- **Quy định mới:** Không cần soạn slide thuyết trình. Mỗi nhóm có **tối đa 5 phút chạy Demo sản phẩm trực tiếp + 10 phút Hỏi đáp (Q&A)**.
- **Phân vai Demo:** Leader (Phan Thanh Tùng) đạo diễn và thao tác Demo xuyên suốt 5 phút; phần Q&A 10 phút cả nhóm phối hợp xử lý.
- **Tài liệu & Script chiến đấu đã chuẩn hóa:**
  - Kịch bản 300 giây khớp 100% giao diện **Neo-Banking Editorial (Emerald Vault & Obsidian)** (Sidebar 2 tầng, `Đăng nhập 1-Click Demo`, Safe-to-Spend Hero + SVG Gauge, `Trợ lý AI`, `Ctrl K` bar, Chuông thông báo, `Chia tiền QR`, `Hướng dẫn thiết lập 3 bước`, Mobile Bottom Dock) + Checklist 15 phút trước giờ G + Phương án chống cháy: `docs/DEMO_5_PHUT_VA_CHECKLIST.md`.
  - Script nạp/reset dữ liệu mẫu động theo tháng hiện tại (GMT+7, idempotent, tra theo `target_email`, có đủ 3 mức ngân sách + tháng trước so sánh + mục tiêu 95% nổ Confetti): `supabase/seed_demo_data.sql`.
  - Trang đăng nhập (`src/pages/LoginPage.jsx`) đã gỡ bỏ danh sách 4 tài khoản thành viên nội bộ, chỉ giữ lại duy nhất nút **Đăng nhập 1-Click tài khoản Demo** (`demo@spendwise.vn`) hiển thị xuyên suốt cả DEV và Production.
