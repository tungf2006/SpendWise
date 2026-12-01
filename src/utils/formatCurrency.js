/**
 * Định dạng số tiền sang định dạng tiền Việt Nam (VNĐ)
 * @param {number|string} amount Số tiền cần định dạng
 * @returns {string} Chuỗi tiền tệ đã định dạng (VD: 150.000 ₫)
 */
export const formatCurrency = (amount) => {
  const num = Number(amount) || 0
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(num)
}

/**
 * Định dạng chuỗi số nguyên trong ô nhập tiền với dấu chấm phân tách hàng nghìn (VD: "500000" -> "500.000")
 * @param {number|string} value Giá trị số tiền thô
 * @returns {string} Chuỗi đã format để hiển thị trong input
 */
export const formatMoneyInput = (value) => {
  if (value === null || value === undefined || value === '') return ''
  const str = String(value).trim()
  if (!str) return ''
  const isNegative = str.startsWith('-')
  const digits = str.replace(/\D/g, '')
  if (!digits) return isNegative ? '-' : ''
  const normalized = digits.replace(/^0+(?=\d)/, '')
  const formatted = normalized.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return isNegative ? `-${formatted}` : formatted
}

/**
 * Làm sạch giá trị từ ô nhập tiền, chỉ giữ lại chữ số (không cho nhập chữ, e, +, -)
 * @param {string} raw Chuỗi người dùng nhập
 * @param {{ allowNegative?: boolean }} [options]
 * @returns {string} Chuỗi số nguyên sạch (VD: "500.000" -> "500000")
 */
export const parseMoneyInput = (raw, { allowNegative = false } = {}) => {
  const str = String(raw ?? '')
  const hasLeadingMinus = allowNegative && str.trim().startsWith('-')
  const digits = str.replace(/\D/g, '')
  if (!digits) return hasLeadingMinus ? '-' : ''
  const normalized = digits.replace(/^0+(?=\d)/, '')
  return hasLeadingMinus ? `-${normalized}` : normalized
}
