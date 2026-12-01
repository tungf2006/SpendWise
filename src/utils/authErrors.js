/**
 * Ánh xạ mã lỗi Supabase Auth sang thông báo tiếng Việt thân thiện và bảo mật.
 * Không lộ thông tin email có tồn tại hay không khi đăng nhập sai.
 */

const EXACT_ERROR_MAP = {
  invalid_credentials: 'Email hoặc mật khẩu không đúng.',
  invalid_grant: 'Email hoặc mật khẩu không đúng.',
  email_not_confirmed:
    'Email của bạn chưa được xác thực. Vui lòng kiểm tra hộp thư hoặc yêu cầu gửi lại email xác thực.',
  user_already_exists: 'Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng chức năng quên mật khẩu.',
  email_exists: 'Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng chức năng quên mật khẩu.',
  signup_disabled: 'Tính năng đăng ký hiện đang tạm khóa.',
  over_email_send_rate_limit: 'Bạn gửi yêu cầu email quá nhanh. Vui lòng đợi ít phút rồi thử lại.',
  over_request_rate_limit: 'Bạn thao tác quá nhanh. Vui lòng đợi ít phút rồi thử lại.',
  weak_password: 'Mật khẩu chưa đủ mạnh (cần tối thiểu 8 ký tự gồm chữ hoa, chữ thường và số).',
  same_password: 'Mật khẩu mới không được trùng với mật khẩu hiện tại.',
  otp_expired: 'Liên kết xác thực đã hết hạn hoặc đã được sử dụng. Vui lòng yêu cầu liên kết mới.',
  otp_disabled: 'Phương thức xác thực qua liên kết email hiện không khả dụng.',
  identity_already_exists: 'Tài khoản Google này đã được liên kết với một người dùng khác.',
  single_identity_not_deletable:
    'Không thể hủy liên kết phương thức đăng nhập cuối cùng. Hãy tạo mật khẩu trước khi hủy liên kết Google.',
  manual_linking_disabled: 'Tính năng liên kết tài khoản chưa được bật trên Supabase Dashboard.',
  user_banned: 'Tài khoản của bạn hiện đang bị tạm khóa.',
  session_not_found: 'Phiên đăng nhập không tồn tại hoặc đã hết hạn. Vui lòng đăng nhập lại.',
  flow_state_expired: 'Phiên xác thực OAuth đã hết hạn. Vui lòng thử lại.',
  flow_state_not_found: 'Phiên xác thực OAuth không hợp lệ hoặc đã được xử lý.',
  provider_disabled: 'Phương thức đăng nhập này chưa được kích hoạt.',
  validation_failed: 'Thông tin nhập vào chưa đúng định dạng.',
}

export function mapAuthError(error, context = 'generic') {
  if (!error) return ''

  const rawCode = typeof error.code === 'string' ? error.code.toLowerCase().trim() : ''
  const rawMessage = typeof error.message === 'string' ? error.message.toLowerCase() : ''

  if (rawCode && EXACT_ERROR_MAP[rawCode]) {
    return EXACT_ERROR_MAP[rawCode]
  }

  if (context === 'login') {
    if (rawMessage.includes('email not confirmed')) {
      return EXACT_ERROR_MAP.email_not_confirmed
    }
    if (
      rawMessage.includes('invalid login credentials') ||
      rawMessage.includes('invalid credentials') ||
      rawMessage.includes('user not found') ||
      rawMessage.includes('invalid email or password')
    ) {
      return 'Email hoặc mật khẩu không đúng.'
    }
  }

  if (rawMessage.includes('already registered') || rawMessage.includes('already exists')) {
    return EXACT_ERROR_MAP.user_already_exists
  }
  if (rawMessage.includes('rate limit') || rawMessage.includes('too many requests')) {
    return EXACT_ERROR_MAP.over_request_rate_limit
  }
  if (rawMessage.includes('expired') || rawMessage.includes('invalid token')) {
    return EXACT_ERROR_MAP.otp_expired
  }
  if (rawMessage.includes('same password') || rawMessage.includes('should be different')) {
    return EXACT_ERROR_MAP.same_password
  }
  if (rawMessage.includes('password') && rawMessage.includes('weak')) {
    return EXACT_ERROR_MAP.weak_password
  }
  if (rawMessage.includes('single identity')) {
    return EXACT_ERROR_MAP.single_identity_not_deletable
  }
  if (rawMessage.includes('network') || rawMessage.includes('failed to fetch')) {
    return 'Không thể kết nối tới máy chủ xác thực. Vui lòng kiểm tra mạng và thử lại.'
  }

  if (context === 'login') {
    return 'Email hoặc mật khẩu không đúng.'
  }
  if (context === 'register') {
    return 'Đăng ký không thành công. Vui lòng kiểm tra thông tin và thử lại.'
  }
  if (context === 'reset') {
    return 'Không thể cập nhật mật khẩu. Liên kết có thể đã hết hạn hoặc không hợp lệ.'
  }

  return 'Đã xảy ra lỗi xác thực. Vui lòng thử lại.'
}
