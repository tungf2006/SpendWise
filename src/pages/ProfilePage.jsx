import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/useAuth'
import { updateProfile, updatePassword } from '@/services/authService'
import { POPULAR_BANKS } from '@/services/vietqrService'
import { mapAuthError } from '@/utils/authErrors'
import { validatePasswordPolicy } from '@/utils/passwordStrength'
import { PageHeader } from '@/components/common/PageHeader'
import { getUserInitials } from '@/components/common/userInitials'
import { SurfaceCard } from '@/components/ui/SurfaceCard'
import { FormField, CustomSelect, TextInput } from '@/components/ui/FormControls'
import { TactileButton } from '@/components/ui/MotionPrimitives'
import { PasswordInput } from '@/components/auth/PasswordInput'
import { PasswordStrengthMeter } from '@/components/auth/PasswordStrengthMeter'
import { ReminderSettingsCard } from '@/components/notifications/ReminderSettingsCard'
import {
  User,
  Mail,
  CreditCard,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  ArrowRight,
  KeyRound,
} from 'lucide-react'

/**
 * Trang Hồ sơ cá nhân (ProfilePage)
 * Phụ trách: TV1 (Trương Bích Vân) - Nhóm chức năng AUTH (UC05)
 */
export const ProfilePage = () => {
  const { user, profile, refreshProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (location.hash === '#reminders') {
      const target = document.getElementById('reminders')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
  }, [location.hash])

  const [fullNameDraft, setFullName] = useState(null)
  const [bankBinDraft, setBankBin] = useState(null)
  const [bankAccountDraft, setBankAccount] = useState(null)
  const fullName = fullNameDraft ?? profile?.full_name ?? user?.user_metadata?.full_name ?? ''
  const bankBin = bankBinDraft ?? profile?.default_bank_bin ?? ''
  const bankAccount = bankAccountDraft ?? profile?.default_bank_account ?? ''
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' })
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState({
    type: '',
    text: '',
  })

  const handleSave = async (e) => {
    e.preventDefault()
    if (!user) return
    if (!fullName.trim()) {
      setStatusMsg({
        type: 'error',
        text: 'Vui lòng nhập họ tên hiển thị.',
      })
      return
    }

    if (bankAccount.trim() && !/^\d+$/.test(bankAccount.trim())) {
      setStatusMsg({
        type: 'error',
        text: 'Số tài khoản ngân hàng chỉ được chứa chữ số.',
      })
      return
    }

    setLoading(true)
    setStatusMsg({ type: '', text: '' })

    try {
      const { error } = await updateProfile(user.id, {
        full_name: fullName.trim(),
        default_bank_bin: bankBin,
        default_bank_account: bankAccount.trim(),
      })

      if (error) throw error

      await refreshProfile()
      setStatusMsg({ type: 'success', text: 'Cập nhật hồ sơ cá nhân thành công!' })
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Lỗi khi cập nhật hồ sơ' })
    } finally {
      setLoading(false)
    }
  }

  const handleChangePassword = async (event) => {
    event.preventDefault()
    setPasswordMessage({ type: '', text: '' })

    const policy = validatePasswordPolicy(newPassword)
    if (!policy.valid) {
      setPasswordMessage({
        type: 'error',
        text: policy.message,
      })
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: 'error',
        text: 'Mật khẩu xác nhận không khớp.',
      })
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
        text: 'Đổi mật khẩu thành công.',
      })
    } catch (error) {
      setPasswordMessage({
        type: 'error',
        text: mapAuthError(error, 'reset'),
      })
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleSignOut = async () => {
    setLoading(true)
    setStatusMsg({ type: '', text: '' })

    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      setStatusMsg({
        type: 'error',
        text: error.message || 'Không thể đăng xuất. Vui lòng thử lại.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tài khoản cá nhân"
        title="Hồ sơ & Cài đặt VietQR"
        description="Quản lý thông tin tài khoản và số tài khoản ngân hàng mặc định phục vụ tính năng chia tiền VietQR."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/settings/security"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--sw-border-hairline)] bg-[var(--sw-surface-l2)] text-xs font-semibold text-[var(--sw-text-primary)] hover:bg-[var(--sw-surface-l3)] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--sw-accent)]" />
              <span>Bảo mật &amp; Google</span>
            </Link>
            <TactileButton
              variant="danger"
              size="sm"
              onClick={handleSignOut}
              disabled={loading}
            >
              <LogOut className="w-3.5 h-3.5 inline mr-1.5" />
              <span>Đăng xuất</span>
            </TactileButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* User Card */}
        <SurfaceCard variant="bezel" innerClassName="p-6 text-center flex flex-col items-center">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={fullName || 'Ảnh đại diện'}
              className="w-20 h-20 rounded-full object-cover shadow-[var(--sw-shadow-elevated)] ring-4 ring-[var(--sw-accent-soft)] mb-3"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[var(--sw-accent)] text-[var(--sw-on-accent)] flex items-center justify-center text-2xl font-heading font-black shadow-[var(--sw-shadow-elevated)] ring-4 ring-[var(--sw-accent-soft)] mb-3">
              {getUserInitials(fullName, user?.email, 'SW')}
            </div>
          )}
          <h3 className="font-heading font-bold text-base text-[var(--sw-text-primary)]">
            {fullName || 'Người dùng SpendWise'}
          </h3>
          <p className="text-xs text-[var(--sw-text-muted)] mt-0.5 break-all">{user?.email}</p>

          <div className="w-full mt-6 pt-4 border-t border-[var(--sw-border-hairline)] space-y-2 text-left text-xs">
            <div className="flex justify-between py-1 text-[var(--sw-text-muted)]">
              <span>Trạng thái:</span>
              <span className="font-semibold text-[var(--sw-income)]">
                {profile?.status === 'disabled' ? 'Đã khóa' : 'Đang hoạt động'}
              </span>
            </div>
            <div className="flex justify-between py-1 text-[var(--sw-text-muted)]">
              <span>Tham gia:</span>
              <span className="font-medium text-[var(--sw-text-secondary)]">
                {user?.created_at ? new Date(user.created_at).toLocaleDateString('vi-VN') : 'Mới tham gia'}
              </span>
            </div>
          </div>

          <Link
            to="/settings/security"
            className="mt-5 w-full py-2.5 px-4 rounded-2xl border border-[var(--sw-border-hairline)] bg-[var(--sw-surface-l1)] hover:bg-[var(--sw-surface-l2)] text-xs font-semibold text-[var(--sw-text-primary)] flex items-center justify-between transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--sw-accent)]" />
              <span>Liên kết Google &amp; Thiết bị</span>
            </span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--sw-text-muted)]" />
          </Link>
        </SurfaceCard>

        {/* Edit Profile Form */}
        <SurfaceCard variant="bezel" className="md:col-span-2" innerClassName="p-6 sm:p-8">
          <h3 className="font-heading font-bold text-base text-[var(--sw-text-primary)] mb-4">
            Thông tin nhận chuyển khoản mặc định
          </h3>

          {statusMsg.text ? (
            <div
              role={statusMsg.type === 'error' ? 'alert' : 'status'}
              className={`mb-5 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs border ${
                statusMsg.type === 'success'
                  ? 'bg-[var(--sw-income-bg)] text-[var(--sw-income)] border-[var(--sw-accent-border)]'
                  : 'bg-[var(--sw-expense-bg)] text-[var(--sw-expense)] border-[var(--sw-border-hairline)]'
              }`}
            >
              {statusMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          ) : null}

          <form onSubmit={handleSave} className="space-y-2">
            <FormField id="profile-full-name" label="Họ và tên hiển thị" required>
              <TextInput
                id="profile-full-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                leftIcon={<User className="w-4 h-4" />}
              />
            </FormField>

            <FormField id="profile-email" label="Email tài khoản (Không thể đổi)">
              <TextInput
                id="profile-email"
                type="email"
                disabled
                value={user?.email || ''}
                leftIcon={<Mail className="w-4 h-4" />}
              />
            </FormField>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <FormField id="profile-bank-bin" label="Ngân hàng mặc định (VietQR)">
                <CustomSelect
                  id="profile-bank-bin"
                  value={bankBin}
                  onChange={(e) => setBankBin(e.target.value)}
                >
                  <option value="">-- Chọn ngân hàng --</option>
                  {POPULAR_BANKS.map((bank) => (
                    <option key={bank.bin} value={bank.bin}>
                      {bank.shortName} ({bank.name})
                    </option>
                  ))}
                </CustomSelect>
              </FormField>

              <FormField id="profile-bank-account" label="Số tài khoản ngân hàng">
                <TextInput
                  id="profile-bank-account"
                  type="text"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  placeholder="VD: 0123456789"
                  leftIcon={<CreditCard className="w-4 h-4" />}
                />
              </FormField>
            </div>

            <div className="pt-3 flex justify-end">
              <TactileButton type="submit" variant="primary" size="md" loading={loading} disabled={loading}>
                <span className="inline-flex items-center gap-2">
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>{loading ? 'Đang lưu...' : 'Lưu thay đổi'}</span>
                </span>
              </TactileButton>
            </div>
          </form>

          <div className="mt-8 border-t border-[var(--sw-border-hairline)] pt-6">
            <h3 className="font-heading font-bold text-base text-[var(--sw-text-primary)] mb-3">
              Đổi mật khẩu
            </h3>

            {passwordMessage.text ? (
              <p
                role={passwordMessage.type === 'error' ? 'alert' : 'status'}
                className={`mb-4 rounded-2xl p-3 text-sm border ${
                  passwordMessage.type === 'success'
                    ? 'bg-[var(--sw-income-bg)] text-[var(--sw-income)] border-[var(--sw-accent-border)]'
                    : 'bg-[var(--sw-expense-bg)] text-[var(--sw-expense)] border-[var(--sw-border-hairline)]'
                }`}
              >
                {passwordMessage.text}
              </p>
            ) : null}

            <form onSubmit={handleChangePassword} className="space-y-2" noValidate>
              <FormField id="profile-new-password" label="Mật khẩu mới" required>
                <PasswordInput
                  id="profile-new-password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="Tối thiểu 8 ký tự"
                  disabled={passwordLoading}
                />
              </FormField>

              <PasswordStrengthMeter password={newPassword} />

              <FormField id="profile-confirm-password" label="Xác nhận mật khẩu mới" required>
                <PasswordInput
                  id="profile-confirm-password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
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
                  {passwordLoading ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
                </TactileButton>
              </div>
            </form>
          </div>
        </SurfaceCard>
      </div>

      {/* Cài đặt nhắc nhở hằng ngày kiểu Duolingo & Chuỗi Streak */}
      <ReminderSettingsCard userId={user?.id} />
    </div>
  )
}

export default ProfilePage
