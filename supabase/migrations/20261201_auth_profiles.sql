-- ============================================================================
-- SPENDWISE – MIGRATION AUTH & RLS HARDENING
-- Ngày: 01/12/2026
-- Mô tả:
--   1. Mở rộng public.profiles (email, role, status, created_at/updated_at NOT NULL)
--   2. Trigger tự cập nhật updated_at trên public.profiles
--   3. Nâng cấp public.handle_new_user() hỗ trợ cả Email & Google OAuth metadata
--   4. Script backfill public.profiles cho toàn bộ user đã tồn tại trong auth.users
--   5. Khóa RLS & phân quyền cột (column-level privileges) trên public.profiles
--   6. Chuẩn hóa RLS + Index trên user_id cho toàn bộ 8 bảng hiện có
--   7. Tạo bảng public.auth_events (bật RLS, chỉ SELECT cho chủ sở hữu)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. MỞ RỘNG & CHUẨN HÓA BẢNG public.profiles
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS email TEXT;

ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user';

ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active';

UPDATE public.profiles
SET created_at = COALESCE(created_at, NOW()),
    updated_at = COALESCE(updated_at, NOW())
WHERE created_at IS NULL OR updated_at IS NULL;

ALTER TABLE public.profiles
    ALTER COLUMN created_at SET DEFAULT NOW(),
    ALTER COLUMN created_at SET NOT NULL,
    ALTER COLUMN updated_at SET DEFAULT NOW(),
    ALTER COLUMN updated_at SET NOT NULL;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint c
        JOIN pg_class t ON t.oid = c.conrelid
        JOIN pg_namespace n ON n.oid = t.relnamespace
        WHERE n.nspname = 'public'
          AND t.relname = 'profiles'
          AND c.conname = 'profiles_role_check'
    ) THEN
        ALTER TABLE public.profiles
            ADD CONSTRAINT profiles_role_check CHECK (role IN ('user', 'admin'));
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint c
        JOIN pg_class t ON t.oid = c.conrelid
        JOIN pg_namespace n ON n.oid = t.relnamespace
        WHERE n.nspname = 'public'
          AND t.relname = 'profiles'
          AND c.conname = 'profiles_status_check'
    ) THEN
        ALTER TABLE public.profiles
            ADD CONSTRAINT profiles_status_check CHECK (status IN ('active', 'disabled'));
    END IF;
END
$$;

-- ----------------------------------------------------------------------------
-- 2. TRIGGER TỰ CẬP NHẬT updated_at CHO public.profiles
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at := pg_catalog.now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_set_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_set_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. NÂNG CẤP TRIGGER handle_new_user() CHO EMAIL + GOOGLE OAUTH
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    v_full_name TEXT;
    v_avatar_url TEXT;
BEGIN
    v_full_name := COALESCE(
        NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data->>'full_name'), ''),
        NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data->>'name'), ''),
        NULLIF(pg_catalog.split_part(COALESCE(NEW.email, ''), '@', 1), ''),
        'Người dùng mới'
    );

    v_avatar_url := COALESCE(
        NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data->>'avatar_url'), ''),
        NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data->>'picture'), '')
    );

    -- 1. Tạo bản ghi Profile 1-1 với auth.users (an toàn khi chạy lặp)
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        v_full_name,
        v_avatar_url
    )
    ON CONFLICT (id) DO NOTHING;

    -- 2. Tạo Ví 'Tiền mặt' mặc định nếu người dùng chưa có ví
    IF NOT EXISTS (SELECT 1 FROM public.wallets WHERE user_id = NEW.id) THEN
        INSERT INTO public.wallets (user_id, name, type, balance, icon, color)
        VALUES (
            NEW.id,
            'Tiền mặt',
            'cash',
            0,
            'wallet',
            '#10B981'
        );
    END IF;

    -- 3. Tạo thông báo chào mừng ban đầu (idempotent qua event_key)
    INSERT INTO public.notifications (user_id, title, message, type, event_key)
    VALUES (
        NEW.id,
        'Chào mừng đến với SpendWise!',
        'Hãy bắt đầu ghi chép các khoản chi tiêu đầu tiên để kiểm soát tài chính thông minh.',
        'system',
        'system:welcome'
    )
    ON CONFLICT (user_id, event_key) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 4. BACKFILL public.profiles CHO CÁC USER ĐÃ TỒN TẠI TRONG auth.users
-- ----------------------------------------------------------------------------
INSERT INTO public.profiles (id, email, full_name, avatar_url)
SELECT
    u.id,
    u.email,
    COALESCE(
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data->>'full_name'), ''),
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data->>'name'), ''),
        NULLIF(pg_catalog.split_part(COALESCE(u.email, ''), '@', 1), ''),
        'Người dùng SpendWise'
    ),
    COALESCE(
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data->>'avatar_url'), ''),
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data->>'picture'), '')
    )
FROM auth.users AS u
ON CONFLICT (id) DO NOTHING;

UPDATE public.profiles AS p
SET
    email = COALESCE(NULLIF(pg_catalog.btrim(p.email), ''), u.email),
    avatar_url = COALESCE(
        NULLIF(pg_catalog.btrim(p.avatar_url), ''),
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data->>'avatar_url'), ''),
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data->>'picture'), '')
    ),
    full_name = COALESCE(
        NULLIF(pg_catalog.btrim(p.full_name), ''),
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data->>'full_name'), ''),
        NULLIF(pg_catalog.btrim(u.raw_user_meta_data->>'name'), ''),
        NULLIF(pg_catalog.split_part(COALESCE(u.email, ''), '@', 1), '')
    )
FROM auth.users AS u
WHERE p.id = u.id
  AND (
      p.email IS DISTINCT FROM u.email
      OR p.avatar_url IS NULL
      OR p.full_name IS NULL
  );

-- ----------------------------------------------------------------------------
-- 5. RLS & COLUMN-LEVEL PRIVILEGES CHO public.profiles
-- ----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own profile" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: read own" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: update own" ON public.profiles;

CREATE POLICY "Profiles: read own"
    ON public.profiles FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = id);

CREATE POLICY "Profiles: update own"
    ON public.profiles FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = id)
    WITH CHECK ((SELECT auth.uid()) = id);

-- Chặn client INSERT/DELETE và chặn tuyệt đối việc tự sửa role, status, email, id
REVOKE ALL ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, avatar_url, default_bank_bin, default_bank_account) ON public.profiles TO authenticated;

-- ----------------------------------------------------------------------------
-- 6. RÀ SOÁT & CHUẨN HÓA INDEX + RLS CHO 6 BẢNG DỮ LIỆU NGƯỜI DÙNG CÒN LẠI
--    (notifications đã chuẩn hóa từ migration 20261115)
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS ix_wallets_user_id ON public.wallets (user_id);
CREATE INDEX IF NOT EXISTS ix_categories_user_id ON public.categories (user_id);
CREATE INDEX IF NOT EXISTS ix_transactions_user_id_date ON public.transactions (user_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS ix_budgets_user_id ON public.budgets (user_id);
CREATE INDEX IF NOT EXISTS ix_saving_goals_user_id ON public.saving_goals (user_id);
CREATE INDEX IF NOT EXISTS ix_recurring_rules_user_id ON public.recurring_rules (user_id);

-- 6.1. wallets
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own wallets" ON public.wallets;
DROP POLICY IF EXISTS "Wallets: select own" ON public.wallets;
DROP POLICY IF EXISTS "Wallets: insert own" ON public.wallets;
DROP POLICY IF EXISTS "Wallets: update own" ON public.wallets;
DROP POLICY IF EXISTS "Wallets: delete own" ON public.wallets;

CREATE POLICY "Wallets: select own"
    ON public.wallets FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Wallets: insert own"
    ON public.wallets FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Wallets: update own"
    ON public.wallets FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Wallets: delete own"
    ON public.wallets FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- 6.2. categories
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Categories: view default and own" ON public.categories;
DROP POLICY IF EXISTS "Categories: insert own" ON public.categories;
DROP POLICY IF EXISTS "Categories: update own" ON public.categories;
DROP POLICY IF EXISTS "Categories: delete own" ON public.categories;

CREATE POLICY "Categories: view default and own"
    ON public.categories FOR SELECT TO authenticated
    USING (user_id IS NULL OR (SELECT auth.uid()) = user_id);
CREATE POLICY "Categories: insert own"
    ON public.categories FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Categories: update own"
    ON public.categories FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Categories: delete own"
    ON public.categories FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- 6.3. transactions
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own transactions" ON public.transactions;
DROP POLICY IF EXISTS "Transactions: select own" ON public.transactions;
DROP POLICY IF EXISTS "Transactions: insert own" ON public.transactions;
DROP POLICY IF EXISTS "Transactions: update own" ON public.transactions;
DROP POLICY IF EXISTS "Transactions: delete own" ON public.transactions;

CREATE POLICY "Transactions: select own"
    ON public.transactions FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Transactions: insert own"
    ON public.transactions FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Transactions: update own"
    ON public.transactions FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Transactions: delete own"
    ON public.transactions FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- 6.4. budgets
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own budgets" ON public.budgets;
DROP POLICY IF EXISTS "Budgets: select own" ON public.budgets;
DROP POLICY IF EXISTS "Budgets: insert own" ON public.budgets;
DROP POLICY IF EXISTS "Budgets: update own" ON public.budgets;
DROP POLICY IF EXISTS "Budgets: delete own" ON public.budgets;

CREATE POLICY "Budgets: select own"
    ON public.budgets FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Budgets: insert own"
    ON public.budgets FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Budgets: update own"
    ON public.budgets FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Budgets: delete own"
    ON public.budgets FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- 6.5. saving_goals
ALTER TABLE public.saving_goals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own saving_goals" ON public.saving_goals;
DROP POLICY IF EXISTS "Saving goals: select own" ON public.saving_goals;
DROP POLICY IF EXISTS "Saving goals: insert own" ON public.saving_goals;
DROP POLICY IF EXISTS "Saving goals: update own" ON public.saving_goals;
DROP POLICY IF EXISTS "Saving goals: delete own" ON public.saving_goals;

CREATE POLICY "Saving goals: select own"
    ON public.saving_goals FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Saving goals: insert own"
    ON public.saving_goals FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Saving goals: update own"
    ON public.saving_goals FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Saving goals: delete own"
    ON public.saving_goals FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- 6.6. recurring_rules
ALTER TABLE public.recurring_rules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users manage own recurring_rules" ON public.recurring_rules;
DROP POLICY IF EXISTS "Recurring rules: select own" ON public.recurring_rules;
DROP POLICY IF EXISTS "Recurring rules: insert own" ON public.recurring_rules;
DROP POLICY IF EXISTS "Recurring rules: update own" ON public.recurring_rules;
DROP POLICY IF EXISTS "Recurring rules: delete own" ON public.recurring_rules;

CREATE POLICY "Recurring rules: select own"
    ON public.recurring_rules FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Recurring rules: insert own"
    ON public.recurring_rules FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Recurring rules: update own"
    ON public.recurring_rules FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Recurring rules: delete own"
    ON public.recurring_rules FOR DELETE TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 7. BẢNG AUDIT SỰ KIỆN PHÍA ỨNG DỤNG: public.auth_events (TÙY CHỌN)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.auth_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS ix_auth_events_user_created_at
    ON public.auth_events (user_id, created_at DESC);

ALTER TABLE public.auth_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Auth events: select own" ON public.auth_events;
CREATE POLICY "Auth events: select own"
    ON public.auth_events FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- Client chỉ được xem lịch sử của chính mình; ghi sự kiện thực hiện qua server service_role / RPC
REVOKE ALL ON public.auth_events FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.auth_events TO authenticated;

NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- CÂU LỆNH SQL TỰ KIỂM TRA SAU KHI CHẠY MIGRATION (Chạy riêng trên SQL Editor)
-- ============================================================================
-- 1) Đếm số bảng trong schema public chưa bật RLS (kỳ vọng = 0):
-- SELECT count(*) AS tables_without_rls
-- FROM pg_class c
-- JOIN pg_namespace n ON n.oid = c.relnamespace
-- WHERE n.nspname = 'public' AND c.relkind = 'r' AND NOT c.relrowsecurity;
--
-- 2) Liệt kê toàn bộ RLS policies trên schema public:
-- SELECT schemaname, tablename, policyname, roles, cmd, qual, with_check
-- FROM pg_policies
-- WHERE schemaname = 'public'
-- ORDER BY tablename, cmd, policyname;
--
-- 3) Liệt kê các function SECURITY DEFINER và cấu hình search_path:
-- SELECT n.nspname, p.proname, p.prosecdef, p.proconfig
-- FROM pg_proc p
-- JOIN pg_namespace n ON n.oid = p.pronamespace
-- WHERE n.nspname = 'public' AND p.prosecdef = TRUE
-- ORDER BY p.proname;
--
-- 4) Kiểm tra quyền cập nhật cột trên public.profiles cho role authenticated:
-- SELECT grantee, privilege_type, column_name
-- FROM information_schema.column_privileges
-- WHERE table_schema = 'public' AND table_name = 'profiles' AND grantee IN ('anon', 'authenticated')
-- ORDER BY grantee, privilege_type, column_name;
