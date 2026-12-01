import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/useAuth'
import {
  getUserIdentities,
  linkGoogleIdentity,
  unlinkUserIdentity,
  updatePassword,
} from '@/services/authService'
import { mapAuthError } from '@/utils/authErrors'
import { validatePasswordPolicy } from '@/utils/passwordStrength'
import { PageHeader } from '@/components/common/PageHeader'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { SurfaceCard } from '@/components/ui/SurfaceCard'
import { FormField } from '@/components/ui/FormControls'
import { TactileButton } from '@/components/ui/MotionPrimitives'
import { PasswordInput } from '@/components/auth/PasswordInput'
import { PasswordStrengthMeter } from '@/components/auth/PasswordStrengthMeter'
import {
  ShieldCheck,
  KeyRound,
  Mail,
  LogOut,
  Link2,
  Unlink,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  )
}

export default function SecuritySettingsPage() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [identities, setIdentities] = useState([])
  const [identitiesLoading, setIdentitiesLoading] = useState(true)
  const [identityError, setIdentityError] = useState('')
  const [identityMessage, setIdentityMessage] = useState({ type: '', text: '' })
  const [linkingGoogle, setLinkingGoogle] = useState(false)
  const [unlinkTarget, setUnlinkTarget] = useState(null)
  const [unlinking, setUnlinking] = useState(false)

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' })

  const [signOutAllOpen, setSignOutAllOpen] = useState(false)
  const [signingOutAll, setSigningOutAll] = useState(false)

  const loadIdentities = useCallback(async () => {
    try {
      const { data, error } = await getUserIdentities()
      if (error) throw error
      setIdentities(Array.isArray(data) ? data : [])
      setIdentityError('')
    } catch (err) {
      setIdentityError(mapAuthError(err, 'security'))
    } finally {
      setIdentitiesLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    getUserIdentities()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) throw error
        setIdentities(Array.isArray(data) ? data : [])
        setIdentityError('')
      })
      .catch((err) => {
        if (!cancelled) setIdentityError(mapAuthError(err, 'security'))
      })
      .finally(() => {
        if (!cancelled) setIdentitiesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const hasEmailIdentity = identities.some((item) => item.provider === 'email')
  const googleIdentity = identities.find((item) => item.provider === 'google')
  const canUnlink = identities.length > 1

  const handlePasswordSubmit = async (event) => {
    event.preventDefault()
    setPasswordMessage({ type: '', text: '' })

    const policy = validatePasswordPolicy(newPassword)
    if (!policy.valid) {
      setPasswordMessage({ type: 'error', text: policy.message })
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' })
      return
    }

    setPasswordLoading(true)

    try {
      const { error } = await updatePassword(newPassword)
      if (error) throw error

      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage({
        type: 'success',
        text: hasEmailIdentity
          ? 'Đổi mật khẩu thành công.'
          : 'Đã tạo mật khẩu lần đầu thành công! Bạn có thể dùng Email + Mật khẩu để đăng nhập.',
      })
      await loadIdentities()
    } catch (err) {
      setPasswordMessage({
        type: 'error',
        text: mapAuthError(err, 'reset'),
      })
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleLinkGoogle = async () => {
    setLinkingGoogle(true)
    setIdentityMessage({ type: '', text: '' })

    try {
      const { error } = await linkGoogleIdentity()
      if (error) throw error
    } catch (err) {
      setIdentityMessage({
        type: 'error',
        text: mapAuthError(err, 'oauth'),
      })
      setLinkingGoogle(false)
    }
  }

  const handleConfirmUnlink = async () => {
    if (!unlinkTarget) return
    if (identities.length <= 1) {
      setIdentityMessage({
        type: 'error',
        text: 'Không thể hủy liên kết phương thức đăng nhập cuối cùng.',
      })
      setUnlinkTarget(null)
      return
    }

    setUnlinking(true)
    setIdentityMessage({ type: '', text: '' })

    try {
      const { error } = await unlinkUserIdentity(unlinkTarget)
      if (error) throw error

      setIdentityMessage({
        type: 'success',
        text: 'Đã hủy liên kết tài khoản Google thành công.',
      })
      setUnlinkTarget(null)
      await loadIdentities()
    } catch (err) {
      setIdentityMessage({
        type: 'error',
        text: mapAuthError(err, 'security'),
      })
    } finally {
      setUnlinking(false)
    }
  }

  const handleSignOutAll = async () => {
    setSigningOutAll(true)
    try {
      await signOut({ scope: 'global' })
      navigate('/login', { replace: true })
    } catch (err) {
      setIdentityMessage({
        type: 'error',
        text: mapAuthError(err, 'security'),
      })
      setSigningOutAll(false)
      setSignOutAllOpen(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bảo mật tài khoản"
        title="Cài đặt bảo mật & Đăng nhập"
        description="Quản lý mật khẩu, phương thức đăng nhập Google và các phiên hoạt động trên mọi thiết bị."
        actions={
          <Link
            to="/profile"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[var(--sw-border-hairline)] bg-[var(--sw-surface-l2)] text-xs font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-l3)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Quay lại Hồ sơ</span>
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Đổi mật khẩu hoặc Tạo mật khẩu lần đầu */}
        <SurfaceCard variant="bezel" innerClassName="p-6 sm:p-8">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-[var(--sw-accent-soft)] border border-[var(--sw-accent-border)] text-[var(--sw-accent)] flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-base text-[var(--sw-text-primary)]">
                {hasEmailIdentity ? 'Đổi mật khẩu' : 'Tạo mật khẩu lần đầu'}
              </h2>
              <p className="text-xs text-[var(--sw-text-muted)] mt-0.5">
                {hasEmailIdentity
                  ? 'Cập nhật mật khẩu mạnh để bảo vệ tài khoản SpendWise của bạn.'
                  : 'Bạn đang đăng nhập bằng Google. Tạo mật khẩu để có thể đăng nhập bằng Email và hủy liên kết Google khi cần.'}
              </p>
            </div>
          </div>

          {passwordMessage.text ? (
            <div
              role={passwordMessage.type === 'error' ? 'alert' : 'status'}
              className={`mb-4 rounded-2xl p-3.5 text-xs border flex items-start gap-2.5 ${
                passwordMessage.type === 'success'
                  ? 'bg-[var(--sw-income-bg)] text-[var(--sw-income)] border-[var(--sw-accent-border)]'
                  : 'bg-[var(--sw-expense-bg)] text-[var(--sw-expense)] border-[var(--sw-border-hairline)]'
              }`}
            >
              {passwordMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{passwordMessage.text}</span>
            </div>
          ) : null}

          <form onSubmit={handlePasswordSubmit} className="space-y-2" noValidate>
            <FormField
              id="security-new-password"
              label={hasEmailIdentity ? 'Mật khẩu mới' : 'Thiết lập mật khẩu'}
              required
            >
              <PasswordInput
                id="security-new-password"
                autoComplete="new-password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 8 ký tự"
                disabled={passwordLoading}
              />
            </FormField>

            <PasswordStrengthMeter password={newPassword} />

            <FormField id="security-confirm-password" label="Xác nhận mật khẩu" required>
              <PasswordInput
                id="security-confirm-password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                disabled={passwordLoading}
                leftIcon={<KeyRound className="w-4 h-4" />}
              />
            </FormField>

            <div className="pt-2">
              <TactileButton
                type="submit"
                variant="primary"
                size="md"
                loading={passwordLoading}
                disabled={passwordLoading}
              >
                <span className="inline-flex items-center gap-2">
                  {passwordLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>
                    {passwordLoading
                      ? 'Đang cập nhật...'
                      : hasEmailIdentity
                        ? 'Cập nhật mật khẩu'
                        : 'Tạo mật khẩu'}
                  </span>
                </span>
              </TactileButton>
            </div>
          </form>
        </SurfaceCard>

        {/* Card 2: Phương thức đăng nhập & Đăng xuất mọi thiết bị */}
        <div className="space-y-6">
          <SurfaceCard variant="bezel" innerClassName="p-6 sm:p-8">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-[var(--sw-accent-soft)] border border-[var(--sw-accent-border)] text-[var(--sw-accent)] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading font-bold text-base text-[var(--sw-text-primary)]">
                  Phương thức đăng nhập đã liên kết
                </h2>
                <p className="text-xs text-[var(--sw-text-muted)] mt-0.5">
                  Quản lý tài khoản Email và Google OAuth gắn với hồ sơ này.
                </p>
              </div>
            </div>

            {identityMessage.text ? (
              <div
                role={identityMessage.type === 'error' ? 'alert' : 'status'}
                className={`mb-4 rounded-2xl p-3.5 text-xs border flex items-start gap-2.5 ${
                  identityMessage.type === 'success'
                    ? 'bg-[var(--sw-income-bg)] text-[var(--sw-income)] border-[var(--sw-accent-border)]'
                    : 'bg-[var(--sw-expense-bg)] text-[var(--sw-expense)] border-[var(--sw-border-hairline)]'
                }`}
              >
                {identityMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>{identityMessage.text}</span>
              </div>
            ) : null}

            {identitiesLoading ? (
              <div className="py-6 flex items-center justify-center gap-2 text-xs text-[var(--sw-text-muted)]">
                <Loader2 className="w-4 h-4 animate-spin text-[var(--sw-accent)]" />
                <span>Đang tải danh sách phương thức đăng nhập...</span>
              </div>
            ) : identityError ? (
              <div role="alert" className="p-3.5 rounded-2xl bg-[var(--sw-expense-bg)] text-[var(--sw-expense)] text-xs">
                {identityError}
              </div>
            ) : (
              <div className="space-y-3">
                {identities.length === 0 ? (
                  <p className="text-xs text-[var(--sw-text-muted)]">
                    Chưa tìm thấy phương thức đăng nhập nào.
                  </p>
                ) : (
                  identities.map((identity) => {
                    const isGoogle = identity.provider === 'google'
                    const identityEmail =
                      identity.identity_data?.email || user?.email || 'Chưa rõ email'
                    return (
                      <div
                        key={identity.identity_id || identity.id || identity.provider}
                        className="p-3.5 rounded-2xl border border-[var(--sw-border-hairline)] bg-[var(--sw-surface-l1)] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-[var(--sw-surface-l2)] border border-[var(--sw-border-hairline)] flex items-center justify-center shrink-0">
                            {isGoogle ? (
                              <GoogleIcon />
                            ) : (
                              <Mail className="w-4 h-4 text-[var(--sw-accent)]" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[var(--sw-text-primary)]">
                              {isGoogle ? 'Google' : 'Email & Mật khẩu'}
                            </p>
                            <p className="text-[11px] text-[var(--sw-text-muted)] truncate">
                              {identityEmail}
                            </p>
                          </div>
                        </div>

                        {isGoogle ? (
                          <TactileButton
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={!canUnlink || unlinking}
                            onClick={() => setUnlinkTarget(identity)}
                            title={
                              canUnlink
                                ? 'Hủy liên kết Google'
                                : 'Cần ít nhất 2 phương thức đăng nhập mới có thể hủy liên kết'
                            }
                          >
                            <Unlink className="w-3.5 h-3.5 mr-1 inline" />
                            <span>Hủy liên kết</span>
                          </TactileButton>
                        ) : (
                          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[var(--sw-income-bg)] text-[var(--sw-income)] shrink-0">
                            Đang bật
                          </span>
                        )}
                      </div>
                    )
                  })
                )}

                {!googleIdentity ? (
                  <div className="pt-2">
                    <TactileButton
                      type="button"
                      variant="secondary"
                      size="md"
                      onClick={handleLinkGoogle}
                      loading={linkingGoogle}
                      disabled={linkingGoogle}
                      className="w-full justify-center"
                    >
                      <span className="inline-flex items-center gap-2">
                        {linkingGoogle ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Link2 className="w-4 h-4" />
                        )}
                        <span>
                          {linkingGoogle ? 'Đang chuyển hướng Google...' : 'Liên kết tài khoản Google'}
                        </span>
                      </span>
                    </TactileButton>
                  </div>
                ) : !canUnlink ? (
                  <p className="text-[11px] text-[var(--sw-text-muted)] leading-relaxed">
                    Lưu ý: Đây là phương thức đăng nhập duy nhất của bạn. Hãy thiết lập mật khẩu ở khung bên trái trước khi hủy liên kết Google.
                  </p>
                ) : null}
              </div>
            )}
          </SurfaceCard>

          <SurfaceCard variant="bezel" innerClassName="p-6 sm:p-8">
            <h2 className="font-heading font-bold text-base text-[var(--sw-text-primary)] mb-1.5">
              Phiên đăng nhập trên các thiết bị
            </h2>
            <p className="text-xs text-[var(--sw-text-muted)] mb-4 leading-relaxed">
              Nếu bạn nghi ngờ tài khoản được mở trên thiết bị lạ hoặc máy công cộng, hãy đăng xuất khỏi toàn bộ thiết bị ngay lập tức.
            </p>
            <TactileButton
              type="button"
              variant="danger"
              size="md"
              onClick={() => setSignOutAllOpen(true)}
              disabled={signingOutAll}
            >
              <LogOut className="w-4 h-4 mr-1.5 inline" />
              <span>Đăng xuất khỏi tất cả thiết bị</span>
            </TactileButton>
          </SurfaceCard>
        </div>
      </div>

      <ConfirmDialog
        isOpen={Boolean(unlinkTarget)}
        title="Hủy liên kết tài khoản Google?"
        message="Sau khi hủy liên kết, bạn sẽ không thể dùng tài khoản Google này để đăng nhập nhanh nữa trừ khi liên kết lại."
        confirmText="Hủy liên kết"
        confirmVariant="danger"
        isLoading={unlinking}
        onConfirm={handleConfirmUnlink}
        onCancel={() => !unlinking && setUnlinkTarget(null)}
      />

      <ConfirmDialog
        isOpen={signOutAllOpen}
        title="Đăng xuất khỏi tất cả thiết bị?"
        message="Tất cả phiên đăng nhập hiện tại trên điện thoại, máy tính và trình duyệt khác sẽ bị thu hồi ngay lập tức."
        confirmText="Đăng xuất tất cả"
        confirmVariant="danger"
        isLoading={signingOutAll}
        onConfirm={handleSignOutAll}
        onCancel={() => !signingOutAll && setSignOutAllOpen(false)}
      />
    </div>
  )
}
