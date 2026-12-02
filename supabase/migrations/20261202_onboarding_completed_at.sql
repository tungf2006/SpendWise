-- ============================================================================
-- SPENDWISE – MIGRATION ONBOARDING COMPLETION TRACKING
-- Ngày: 02/12/2026
-- Mô tả:
--   1. Thêm cột onboarding_completed_at (TIMESTAMPTZ NULL) vào public.profiles
--      để đồng bộ trạng thái hoàn tất/bỏ qua hướng dẫn lần đầu đa thiết bị.
--   2. Cấp quyền UPDATE cột onboarding_completed_at cho role authenticated
--      (khớp với cơ chế khóa column-level privilege từ migration 20261201).
--   3. Backfill cho các tài khoản cũ đã có dữ liệu tài chính thực tế để không
--      tự bật lại hộp thoại hướng dẫn khi người dùng cũ đăng nhập.
-- ============================================================================

ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMPTZ;

GRANT UPDATE (onboarding_completed_at) ON public.profiles TO authenticated;

UPDATE public.profiles AS p
SET onboarding_completed_at = COALESCE(p.onboarding_completed_at, NOW())
WHERE p.onboarding_completed_at IS NULL
  AND (
      EXISTS (SELECT 1 FROM public.transactions AS t WHERE t.user_id = p.id)
      OR EXISTS (SELECT 1 FROM public.budgets AS b WHERE b.user_id = p.id)
      OR EXISTS (SELECT 1 FROM public.saving_goals AS g WHERE g.user_id = p.id)
      OR EXISTS (SELECT 1 FROM public.recurring_rules AS r WHERE r.user_id = p.id)
      OR (
          SELECT COUNT(*)
          FROM public.wallets AS w
          WHERE w.user_id = p.id
            AND COALESCE(w.is_archived, FALSE) = FALSE
      ) > 1
      OR EXISTS (
          SELECT 1
          FROM public.wallets AS w
          WHERE w.user_id = p.id
            AND COALESCE(w.balance, 0) <> 0
      )
  );
