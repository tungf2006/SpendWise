-- ============================================================================
-- SPENDWISE DYNAMIC DEMO SEED DATA (CHUẨN BẢO VỆ ĐỒ ÁN 5 PHÚT - IDEMPOTENT)
-- ============================================================================
-- Tính năng:
-- 1. TỰ ĐỘNG lấy tháng/năm hiện tại (múi giờ Asia/Ho_Chi_Minh), KHÔNG bị mốc ngày!
-- 2. TỰ ĐỘNG xóa sạch dữ liệu cũ của user demo rồi nạp lại từ đầu (chạy lại
--    thoải mái ngay trước giờ bảo vệ để Reset app về trạng thái đẹp nhất).
-- 3. Nạp đủ dữ liệu Tháng trước + Tháng hiện tại để Báo cáo so sánh kỳ liền kề,
--    Ngân sách đủ 3 mức màu (Xanh / Vàng 87% / Đỏ 112%), Định kỳ sắp tới hạn
--    cho Safe-to-Spend, và Mục tiêu 95% sẵn sàng nạp 500k bắn pháo giấy Confetti!
--
-- HƯỚNG DẪN SỬ DỤNG (30 GIÂY):
-- 1. Đăng ký 1 tài khoản demo trên app (VD: demo@spendwise.vn) hoặc dùng tài khoản có sẵn.
-- 2. Sửa biến `target_email` bên dưới thành email tài khoản demo của bạn.
-- 3. Dán toàn bộ script này vào Supabase -> SQL Editor -> bấm Run.
-- ============================================================================

DO $$
DECLARE
    -- >>> CHỈ CẦN ĐỔI EMAIL TÀI KHOẢN DEMO TẠI ĐÂY <<<
    target_email TEXT := 'demo@spendwise.vn';

    target_user_id UUID;
    v_today DATE := (NOW() AT TIME ZONE 'Asia/Ho_Chi_Minh')::DATE;
    v_month_start DATE;
    v_month_end DATE;
    v_prev_month_start DATE;
    v_curr_month INT;
    v_curr_year INT;

    v_wallet_cash UUID;
    v_wallet_bank UUID;
    v_wallet_momo UUID;

    v_cat_food UUID;
    v_cat_transport UUID;
    v_cat_bill UUID;
    v_cat_shopping UUID;
    v_cat_entertainment UUID;
    v_cat_salary UUID;
    v_cat_bonus UUID;

    v_due_1 DATE;
    v_due_2 DATE;
BEGIN
    -- 0. Tìm User UUID theo email từ auth.users
    SELECT id INTO target_user_id
    FROM auth.users
    WHERE lower(email) = lower(target_email)
    LIMIT 1;

    IF target_user_id IS NULL THEN
        RAISE EXCEPTION 'Không tìm thấy tài khoản "%" trong bảng auth.users. Hãy đăng ký tài khoản này trên SpendWise trước rồi chạy lại!', target_email;
    END IF;

    -- Tính mốc thời gian động theo tháng hiện tại (GMT+7)
    v_month_start := date_trunc('month', v_today)::DATE;
    v_month_end := (v_month_start + INTERVAL '1 month' - INTERVAL '1 day')::DATE;
    v_prev_month_start := (v_month_start - INTERVAL '1 month')::DATE;
    v_curr_month := EXTRACT(MONTH FROM v_today)::INT;
    v_curr_year := EXTRACT(YEAR FROM v_today)::INT;

    -- Ngày đến hạn định kỳ luôn nằm trong [v_today, v_month_end] để UpcomingRecurring > 0
    v_due_1 := LEAST(v_month_end, v_today + 2);
    v_due_2 := v_month_end;

    -- 1. DỌN SẠCH DỮ LIỆU CŨ CỦA USER DEMO (Idempotent Reset - đúng thứ tự FK)
    DELETE FROM public.notifications WHERE user_id = target_user_id;
    DELETE FROM public.recurring_rules WHERE user_id = target_user_id;
    DELETE FROM public.saving_goals WHERE user_id = target_user_id;
    DELETE FROM public.budgets WHERE user_id = target_user_id;
    DELETE FROM public.transactions WHERE user_id = target_user_id;
    DELETE FROM public.wallets WHERE user_id = target_user_id;

    -- 2. Cập nhật Profile + Tài khoản ngân hàng mặc định cho VietQR (UC05 & UC26)
    INSERT INTO public.profiles (id, full_name, avatar_url, default_bank_bin, default_bank_account)
    VALUES (
        target_user_id,
        'Phan Thanh Tùng (Demo)',
        NULL,
        '970436',       -- Vietcombank
        '1028688899'    -- STK demo hiển thị mã VietQR Napas247
    )
    ON CONFLICT (id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        default_bank_bin = EXCLUDED.default_bank_bin,
        default_bank_account = EXCLUDED.default_bank_account,
        updated_at = NOW();

    -- 3. Tạo 3 ví chuẩn (Tổng số dư: 22.200.000đ)
    INSERT INTO public.wallets (user_id, name, type, balance, icon, color, is_archived)
    VALUES (target_user_id, 'Tiền mặt', 'cash', 2500000, 'wallet', '#10B981', FALSE)
    RETURNING id INTO v_wallet_cash;

    INSERT INTO public.wallets (user_id, name, type, balance, icon, color, is_archived)
    VALUES (target_user_id, 'Vietcombank', 'bank', 18500000, 'credit-card', '#3B82F6', FALSE)
    RETURNING id INTO v_wallet_bank;

    INSERT INTO public.wallets (user_id, name, type, balance, icon, color, is_archived)
    VALUES (target_user_id, 'Ví MoMo', 'ewallet', 1200000, 'smartphone', '#EC4899', FALSE)
    RETURNING id INTO v_wallet_momo;

    -- 4. Lấy ID danh mục mặc định của hệ thống
    SELECT id INTO v_cat_food FROM public.categories WHERE user_id IS NULL AND name = 'Ăn uống' LIMIT 1;
    SELECT id INTO v_cat_transport FROM public.categories WHERE user_id IS NULL AND name = 'Di chuyển' LIMIT 1;
    SELECT id INTO v_cat_bill FROM public.categories WHERE user_id IS NULL AND name = 'Hóa đơn & Tiện ích' LIMIT 1;
    SELECT id INTO v_cat_shopping FROM public.categories WHERE user_id IS NULL AND name = 'Mua sắm' LIMIT 1;
    SELECT id INTO v_cat_entertainment FROM public.categories WHERE user_id IS NULL AND name = 'Giải trí & Học tập' LIMIT 1;
    SELECT id INTO v_cat_salary FROM public.categories WHERE user_id IS NULL AND name = 'Lương' LIMIT 1;
    SELECT id INTO v_cat_bonus FROM public.categories WHERE user_id IS NULL AND name = 'Thưởng & Thu nhập phụ' LIMIT 1;

    IF v_cat_food IS NULL OR v_cat_bill IS NULL OR v_cat_shopping IS NULL OR v_cat_salary IS NULL THEN
        RAISE EXCEPTION 'Thiếu danh mục hệ thống mặc định trong bảng public.categories. Hãy chạy supabase/init_schema.sql trước!';
    END IF;

    -- 5. GIAO DỊCH THÁNG TRƯỚC (Để trang Báo cáo so sánh kỳ liền kề có 2 cột đẹp)
    INSERT INTO public.transactions (user_id, wallet_id, category_id, type, amount, transaction_date, note)
    VALUES
    (target_user_id, v_wallet_bank, v_cat_salary, 'income', 18000000, v_prev_month_start + 4, 'Nhận lương tháng trước'),
    (target_user_id, v_wallet_bank, v_cat_bill, 'expense', 4200000, v_prev_month_start + 5, 'Tiền thuê phòng và điện nước tháng trước'),
    (target_user_id, v_wallet_momo, v_cat_food, 'expense', 3100000, v_prev_month_start + 12, 'Tổng hợp ăn uống tháng trước'),
    (target_user_id, v_wallet_bank, v_cat_shopping, 'expense', 1450000, v_prev_month_start + 16, 'Mua sắm đồ dùng cá nhân Shopee'),
    (target_user_id, v_wallet_cash, v_cat_transport, 'expense', 550000, v_prev_month_start + 19, 'Đổ xăng và đi Grab tháng trước');

    -- 6. GIAO DỊCH THÁNG HIỆN TẠI (Tổng Thu: 22.000.000đ | Tổng Chi: 8.550.000đ)
    -- Thu nhập tháng hiện tại
    INSERT INTO public.transactions (user_id, wallet_id, category_id, type, amount, transaction_date, note)
    VALUES
    (target_user_id, v_wallet_bank, v_cat_salary, 'income', 19500000, LEAST(v_today, v_month_start + 1), 'Nhận lương chính thức qua Vietcombank'),
    (target_user_id, v_wallet_momo, v_cat_bonus, 'income', 2500000, LEAST(v_today, v_month_start + 4), 'Thưởng hoàn thành dự án freelance');

    -- Chi tiêu tháng hiện tại (Khớp chính xác 3 mức màu Ngân sách: Xanh / Vàng / Đỏ)
    INSERT INTO public.transactions (user_id, wallet_id, category_id, type, amount, transaction_date, note)
    VALUES
    -- Hóa đơn & Tiện ích: 4.350.000 / 5.000.000 (87% -> VÀNG Sắp vượt)
    (target_user_id, v_wallet_bank, v_cat_bill, 'expense', 4350000, LEAST(v_today, v_month_start + 2), 'Thanh toán tiền trọ và điện nước đầu tháng'),
    -- Mua sắm: 1.680.000 / 1.500.000 (112% -> ĐỎ Đã vượt)
    (target_user_id, v_wallet_bank, v_cat_shopping, 'expense', 1190000, LEAST(v_today, v_month_start + 3), 'Đặt đơn Shopee đồ công nghệ và phụ kiện'),
    (target_user_id, v_wallet_momo, v_cat_shopping, 'expense', 490000, LEAST(v_today, v_month_start + 5), 'Mua đồ siêu thị WinMart cuối tuần'),
    -- Ăn uống: 1.850.000 / 4.500.000 (41% -> XANH An toàn)
    (target_user_id, v_wallet_cash, v_cat_food, 'expense', 850000, LEAST(v_today, v_month_start + 2), 'Đi chợ nấu ăn và ăn trưa văn phòng'),
    (target_user_id, v_wallet_momo, v_cat_food, 'expense', 640000, LEAST(v_today, v_month_start + 6), 'Ăn lẩu liên hoan cùng nhóm đồ án UTH'),
    (target_user_id, v_wallet_momo, v_cat_food, 'expense', 240000, GREATEST(v_month_start, v_today - 2), 'Cơm trưa và trà sữa cùng bạn'),
    (target_user_id, v_wallet_cash, v_cat_food, 'expense', 120000, GREATEST(v_month_start, v_today - 1), 'Ăn sáng phở bò và cafe Highlands'),
    -- Di chuyển: 320.000 / 1.000.000 (32% -> XANH An toàn)
    (target_user_id, v_wallet_cash, v_cat_transport, 'expense', 170000, LEAST(v_today, v_month_start + 4), 'Đổ xăng xe máy Petrolimex'),
    (target_user_id, v_wallet_momo, v_cat_transport, 'expense', 150000, GREATEST(v_month_start, v_today - 1), 'Đặt Grab đi họp nhóm đồ án'),
    -- Giải trí & Học tập (Không đặt ngân sách - để Doughnut thêm đa dạng)
    (target_user_id, v_wallet_bank, v_cat_entertainment, 'expense', 350000, LEAST(v_today, v_month_start + 5), 'Mua sách chuyên ngành và xem phim CGV');

    -- Chuyển tiền nội bộ (VCB -> MoMo 1.000.000đ - KHÔNG tính vào Tổng Thu/Chi)
    INSERT INTO public.transactions (user_id, wallet_id, to_wallet_id, type, amount, transaction_date, note)
    VALUES
    (target_user_id, v_wallet_bank, v_wallet_momo, 'transfer', 1000000, LEAST(v_today, v_month_start + 3), 'Nạp tiền từ Vietcombank sang Ví MoMo');

    -- 7. NGÂN SÁCH THÁNG HIỆN TẠI (Tổng hạn mức: 12.000.000đ | Đã chi trong NS: 8.200.000đ)
    -- RemainingBudget = 3.800.000đ -> SafeToSpend luôn dương và cực đẹp!
    INSERT INTO public.budgets (user_id, category_id, month, year, amount_limit)
    VALUES
    (target_user_id, v_cat_food, v_curr_month, v_curr_year, 4500000),      -- 41% (Xanh An toàn)
    (target_user_id, v_cat_transport, v_curr_month, v_curr_year, 1000000), -- 32% (Xanh An toàn)
    (target_user_id, v_cat_bill, v_curr_month, v_curr_year, 5000000),      -- 87% (Vàng Sắp vượt)
    (target_user_id, v_cat_shopping, v_curr_month, v_curr_year, 1500000);  -- 112% (Đỏ Đã vượt)

    -- 8. MỤC TIÊU TIẾT KIỆM (UC22 & UC23)
    -- Mục tiêu 1 đang ở 95% (9.500.000 / 10.000.000đ): Lúc Demo chỉ cần nạp 500.000đ -> Bắn pháo giấy Confetti!
    INSERT INTO public.saving_goals (user_id, wallet_id, name, target_amount, current_amount, deadline, status)
    VALUES
    (target_user_id, v_wallet_bank, 'Quỹ du lịch Đà Lạt sau bảo vệ', 10000000, 9500000, (v_today + INTERVAL '30 days')::DATE, 'in_progress'),
    (target_user_id, v_wallet_bank, 'Quỹ dự phòng mua Laptop mới', 35000000, 14000000, (v_today + INTERVAL '180 days')::DATE, 'in_progress');

    -- 9. GIAO DỊCH ĐỊNH KỲ SẮP TỚI HẠN (UpcomingRecurring = 319.000đ)
    INSERT INTO public.recurring_rules (user_id, wallet_id, category_id, title, type, amount, frequency, day_of_month, next_due_date, is_active)
    VALUES
    (target_user_id, v_wallet_bank, v_cat_bill, 'Tiền mạng Internet FPT', 'expense', 260000, 'monthly', EXTRACT(DAY FROM v_due_1)::INT, v_due_1, TRUE),
    (target_user_id, v_wallet_momo, v_cat_entertainment, 'Gói Spotify & Cloud', 'expense', 59000, 'monthly', EXTRACT(DAY FROM v_due_2)::INT, v_due_2, TRUE);

    -- 10. THÔNG BÁO CẢNH BÁO HỆ THỐNG (UC25)
    INSERT INTO public.notifications (user_id, title, message, type, event_key, is_read)
    VALUES
    (
        target_user_id,
        'Ngân sách đã vượt hạn mức',
        'Danh mục Mua sắm đã chi 1.680.000 / 1.500.000 VNĐ (112%).',
        'budget_exceeded',
        format('demo:budget_exceeded:%s-%s', v_curr_year, v_curr_month),
        FALSE
    ),
    (
        target_user_id,
        'Ngân sách sắp vượt hạn mức',
        'Danh mục Hóa đơn & Tiện ích đã đạt 87% hạn mức tháng này.',
        'budget_warning',
        format('demo:budget_warning:%s-%s', v_curr_year, v_curr_month),
        FALSE
    ),
    (
        target_user_id,
        'Sắp đến hạn giao dịch định kỳ',
        format('Tiền mạng Internet FPT (260.000 VNĐ) sẽ đến hạn vào ngày %s.', to_char(v_due_1, 'DD/MM/YYYY')),
        'recurring_due',
        format('demo:recurring_due:%s', v_due_1),
        FALSE
    );

    RAISE NOTICE '✅ RESET & NẠP DỮ LIỆU DEMO THÀNH CÔNG cho % (UUID: %, Tháng %/%).',
        target_email, target_user_id, v_curr_month, v_curr_year;
END $$;
