import React from 'react'
import { Link } from 'react-router-dom'
import { Home, AlertCircle } from 'lucide-react'

export const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 font-sans bg-[#F4F5F0] dark:bg-[#090D11]">
      <div className="w-16 h-16 rounded-2xl bg-[#07221B] dark:bg-brand-600 text-white flex items-center justify-center shadow-soft-xl mb-5">
        <AlertCircle className="w-8 h-8 text-brass-400" />
      </div>
      <h1 className="font-display font-extrabold text-5xl sm:text-6xl text-[#0F1A17] dark:text-[#F1F5F3] tracking-tight num-tabular mb-2">
        404
      </h1>
      <p className="font-display font-bold text-lg text-[#23332E] dark:text-[#D5DFDB] mb-1">
        Trang không tồn tại
      </p>
      <p className="text-xs sm:text-sm text-[#52605B] dark:text-[#90A39C] max-w-sm mb-6 leading-relaxed">
        Đường dẫn bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển.
      </p>
      <Link
        to="/"
        className="h-11 px-6 rounded-xl bg-[#07221B] dark:bg-brand-600 hover:bg-[#0B3328] dark:hover:bg-brand-500 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-soft-sm transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>Về trang chủ</span>
      </Link>
    </div>
  )
}
export default NotFoundPage
