-- ============================================================================
-- SPENDWISE – MIGRATION GIAI ĐOẠN 2: WEB PUSH & NHẮC NHỞ HẰNG NGÀY (STREAK)
-- Ngày: 02/12/2026
-- Mô tả:
--   1. Tạo bảng public.push_subscriptions lưu đăng ký Web Push theo thiết bị (RLS 100%)
--   2. Tạo bảng public.reminder_preferences lưu giờ nhắc, phong cách & kịch bản (RLS 100%)
--   3. Gắn trigger tự cập nhật updated_at và index tối ưu theo user_id
-- ============================================================================

-- Đảm bảo hàm trigger set_updated_at đã tồn tại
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

-- ----------------------------------------------------------------------------
-- 1. BẢNG public.push_subscriptions
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    endpoint TEXT NOT NULL UNIQUE,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    user_agent TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    last_sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_id
    ON public.push_subscriptions(user_id);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_active
    ON public.push_subscriptions(user_id, is_active);

DROP TRIGGER IF EXISTS trg_push_subscriptions_set_updated_at ON public.push_subscriptions;
CREATE TRIGGER trg_push_subscriptions_set_updated_at
    BEFORE UPDATE ON public.push_subscriptions
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "push_subscriptions_select_own" ON public.push_subscriptions;
CREATE POLICY "push_subscriptions_select_own"
    ON public.push_subscriptions
    FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "push_subscriptions_insert_own" ON public.push_subscriptions;
CREATE POLICY "push_subscriptions_insert_own"
    ON public.push_subscriptions
    FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "push_subscriptions_update_own" ON public.push_subscriptions;
CREATE POLICY "push_subscriptions_update_own"
    ON public.push_subscriptions
    FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "push_subscriptions_delete_own" ON public.push_subscriptions;
CREATE POLICY "push_subscriptions_delete_own"
    ON public.push_subscriptions
    FOR DELETE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

-- ----------------------------------------------------------------------------
-- 2. BẢNG public.reminder_preferences
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.reminder_preferences (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    enabled BOOLEAN NOT NULL DEFAULT false,
    reminder_time TEXT NOT NULL DEFAULT '20:30'
        CONSTRAINT reminder_preferences_time_check CHECK (reminder_time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'),
    timezone TEXT NOT NULL DEFAULT 'Asia/Ho_Chi_Minh',
    tone TEXT NOT NULL DEFAULT 'playful'
        CONSTRAINT reminder_preferences_tone_check CHECK (tone IN ('playful', 'gentle', 'strict')),
    notify_daily_checkin BOOLEAN NOT NULL DEFAULT true,
    notify_budget_alerts BOOLEAN NOT NULL DEFAULT true,
    last_daily_sent_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reminder_preferences_enabled_time
    ON public.reminder_preferences(enabled, reminder_time);

DROP TRIGGER IF EXISTS trg_reminder_preferences_set_updated_at ON public.reminder_preferences;
CREATE TRIGGER trg_reminder_preferences_set_updated_at
    BEFORE UPDATE ON public.reminder_preferences
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.reminder_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reminder_preferences_select_own" ON public.reminder_preferences;
CREATE POLICY "reminder_preferences_select_own"
    ON public.reminder_preferences
    FOR SELECT
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "reminder_preferences_insert_own" ON public.reminder_preferences;
CREATE POLICY "reminder_preferences_insert_own"
    ON public.reminder_preferences
    FOR INSERT
    TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "reminder_preferences_update_own" ON public.reminder_preferences;
CREATE POLICY "reminder_preferences_update_own"
    ON public.reminder_preferences
    FOR UPDATE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id)
    WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "reminder_preferences_delete_own" ON public.reminder_preferences;
CREATE POLICY "reminder_preferences_delete_own"
    ON public.reminder_preferences
    FOR DELETE
    TO authenticated
    USING ((SELECT auth.uid()) = user_id);
