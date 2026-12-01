/**
 * Chính sách & đo độ mạnh mật khẩu SpendWise:
 * - Tối thiểu 8 ký tự
 * - Ít nhất 1 chữ hoa (A-Z)
 * - Ít nhất 1 chữ thường (a-z)
 * - Ít nhất 1 chữ số (0-9)
 */

export function getPasswordChecks(password = '') {
  const value = typeof password === 'string' ? password : ''
  return {
    minLength: value.length >= 8,
    hasUpper: /[A-Z]/.test(value),
    hasLower: /[a-z]/.test(value),
    hasNumber: /\d/.test(value),
    hasSpecial: /[^A-Za-z0-9]/.test(value),
  }
}

export function validatePasswordPolicy(password = '') {
  const checks = getPasswordChecks(password)
  const missing = []

  if (!checks.minLength) missing.push('ít nhất 8 ký tự')
  if (!checks.hasUpper) missing.push('chữ hoa (A-Z)')
  if (!checks.hasLower) missing.push('chữ thường (a-z)')
  if (!checks.hasNumber) missing.push('chữ số (0-9)')

  return {
    valid: missing.length === 0,
    checks,
    message:
      missing.length === 0
        ? ''
        : `Mật khẩu phải có ${missing.join(', ')}.`,
  }
}

export function getPasswordStrength(password = '') {
  const value = typeof password === 'string' ? password : ''
  if (!value) {
    return {
      score: 0,
      label: 'Chưa nhập',
      barColor: 'bg-[var(--sw-border-strong)]',
      textColor: 'text-[var(--sw-text-muted)]',
      checks: getPasswordChecks(''),
    }
  }

  const checks = getPasswordChecks(value)
  const baseCriteria = [checks.minLength, checks.hasUpper, checks.hasLower, checks.hasNumber]
  const passedCount = baseCriteria.filter(Boolean).length

  if (passedCount <= 1) {
    return {
      score: 1,
      label: 'Yếu',
      barColor: 'bg-rose-500',
      textColor: 'text-rose-500',
      checks,
    }
  }
  if (passedCount === 2 || passedCount === 3) {
    return {
      score: passedCount === 2 ? 2 : 3,
      label: passedCount === 2 ? 'Trung bình' : 'Khá',
      barColor: passedCount === 2 ? 'bg-amber-500' : 'bg-sky-500',
      textColor: passedCount === 2 ? 'text-amber-500' : 'text-sky-500',
      checks,
    }
  }

  const isVeryStrong = value.length >= 12 || checks.hasSpecial
  return {
    score: 4,
    label: isVeryStrong ? 'Rất mạnh' : 'Mạnh',
    barColor: 'bg-emerald-500',
    textColor: 'text-emerald-500',
    checks,
  }
}
