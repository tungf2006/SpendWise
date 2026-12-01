import React, { useEffect, useRef, useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { formatCurrency, formatMoneyInput, parseMoneyInput } from '@/utils/formatCurrency'
import { useAuth } from '@/context/useAuth'
import { POPULAR_BANKS, generateVietQrUrl, splitBill } from '@/services/vietqrService'
import { QrCode, Users, Download, Copy, Check, CreditCard } from 'lucide-react'

/**
 * Trang Chia hóa đơn & Tạo mã VietQR (BillSplitVietQR)
 * Phụ trách: TV1 (Trương Bích Vân) - Nhóm chức năng NOTI_QR (UC26)
 */
export const BillSplitVietQR = () => {
  const { profile } = useAuth()

  // Bill split state
  const [totalAmount, setTotalAmount] = useState('360000')
  const [numberOfPeople, setNumberOfPeople] = useState(4)
  const [tipPercent, setTipPercent] = useState(0)

  // Bank & VietQR state
  const [bankBinDraft, setBankBin] = useState(null)
  const [bankAccountDraft, setBankAccount] = useState(null)
  const bankBin = bankBinDraft ?? profile?.default_bank_bin ?? '970436'
  const bankAccount = bankAccountDraft ?? profile?.default_bank_account ?? ''
  const [memo, setMemo] = useState('Tien an toi nhom')
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)
  const [actionMessage, setActionMessage] = useState('')
  const [failedQrUrl, setFailedQrUrl] = useState('')

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const resetCopiedState = () => {
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current)
      copyTimerRef.current = null
    }
    setCopied(false)
  }

  const peopleValue = Number(numberOfPeople)
  const peopleValid =
    numberOfPeople !== '' &&
    Number.isInteger(peopleValue) &&
    peopleValue >= 1 &&
    peopleValue <= 50

  const splitResult = peopleValid
    ? splitBill({
        totalAmount: Number(totalAmount) || 0,
        numberOfPeople: peopleValue,
        tipPercent: Number(tipPercent) || 0
      })
    : null

  const qrUrl = splitResult ? generateVietQrUrl({
    bankBin,
    bankAccount,
    amount: splitResult.amountPerPerson,
    memo: memo || 'SpendWise Chia tien',
    template: 'compact'
  }) : ''

  const handleCopyMemo = async () => {
    setActionMessage('')

    try {
      await navigator.clipboard.writeText(memo)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      setCopied(true)
      copyTimerRef.current = setTimeout(() => {
        setCopied(false)
        copyTimerRef.current = null
      }, 2000)
      setActionMessage('Đã sao chép nội dung chuyển khoản.')
    } catch {
      resetCopiedState()
      setActionMessage('Không thể sao chép. Bạn hãy chọn và sao chép nội dung thủ công.')
    }
  }

  const handleDownloadQr = async () => {
    if (!qrUrl) return

    setActionMessage('')

    try {
      const response = await fetch(qrUrl)

      if (!response.ok) {
        throw new Error('Không tải được ảnh QR')
      }

      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = objectUrl
      link.download = 'vietqr_spendwise.png'
      document.body.appendChild(link)
      link.click()
      link.remove()

      setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
    } catch {
      setActionMessage(
        'Không thể tải trực tiếp. Hãy dùng liên kết mở ảnh QR trong tab mới bên dưới.'
      )
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Tiện ích thanh toán"
        title="Chia Hóa Đơn & Tạo VietQR"
        description="Chia đều tiền ăn uống, cafe nhóm và tự động sinh mã VietQR chuẩn Napas247 để bạn bè quét mã chuyển khoản tức thì."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Form: Calculator & Bank Details */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Bill Split Section */}
          <div className="rounded-[2rem] bg-white/70 p-2 shadow-soft-md ring-1 ring-slate-900/5 dark:ring-slate-700/60">
            <div className="rounded-[calc(2rem-0.5rem)] bg-white p-6 border border-slate-100 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-brand-600 dark:text-blue-400" />
                <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
                  Thông tin Chia tiền (Bill Split)
                </h3>
              </div>

              <div>
                <label htmlFor="bill-total-amount" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Tổng tiền hóa đơn (VNĐ)
                </label>
                <input
                  id="bill-total-amount"
                  type="text"
                  inputMode="numeric"
                  value={formatMoneyInput(totalAmount)}
                  onChange={(e) => {
                    resetCopiedState()
                    setTotalAmount(parseMoneyInput(e.target.value))
                  }}
                  placeholder="VD: 360.000"
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-full text-base font-display font-bold num-tabular text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bill-people-count" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Số người chia đều
                  </label>
                  <input
                    id="bill-people-count"
                    type="number"
                    min="1"
                    max="50"
                    value={numberOfPeople}
                    onChange={(e) => {
                      resetCopiedState()
                      setNumberOfPeople(e.target.value)
                    }}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm font-semibold text-slate-900 dark:text-slate-100 text-center"
                  />
                  {!peopleValid && (
                    <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                      Số người phải là số nguyên từ 1 đến 50.
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="bill-tip-percent" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Phí dịch vụ / Tip (%)
                  </label>
                  <input
                    id="bill-tip-percent"
                    type="number"
                    min="0"
                    max="50"
                    value={tipPercent}
                    onChange={(e) => {
                      resetCopiedState()
                      setTipPercent(Math.min(50, Math.max(0, Number(e.target.value) || 0)))
                    }}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm font-semibold text-slate-900 dark:text-slate-100 text-center"
                  />
                </div>
              </div>

              {/* Calculated per person highlight */}
              <div className="p-4 rounded-2xl vault-surface text-white flex items-center justify-between gap-3 shadow-soft-md">
                <div>
                  <span className="text-[11px] font-medium text-emerald-200/75 block">Mỗi người cần chuyển</span>
                  <span className="font-display font-extrabold text-2xl text-white tracking-tight num-tabular">
                    {splitResult ? formatCurrency(splitResult.amountPerPerson) : '—'}
                  </span>
                </div>
                <div className="text-right text-xs text-emerald-100/75 num-tabular">
                  <span>Tổng chia: {splitResult ? formatCurrency(splitResult.totalAmountWithTip) : '—'}</span>
                </div>
              </div>
            </div>
          </div>

          {actionMessage && (
            <p role="status" className="rounded-2xl bg-slate-100 p-3 text-xs text-slate-700">
              {actionMessage}
            </p>
          )}

          {/* Receiving Bank Section */}
          <div className="rounded-[2rem] bg-white/70 p-2 shadow-soft-md ring-1 ring-slate-900/5 dark:ring-slate-700/60">
            <div className="rounded-[calc(2rem-0.5rem)] bg-white p-6 border border-slate-100 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <CreditCard className="w-4 h-4 text-brand-600 dark:text-blue-400" />
                <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
                  Tài khoản Thụ hưởng tạo VietQR
                </h3>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Ngân hàng thụ hưởng
                </label>
                <select
                  value={bankBin}
                  onChange={(e) => {
                    resetCopiedState()
                    setBankBin(e.target.value)
                  }}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-900 dark:text-slate-100 dark:[color-scheme:dark] focus:outline-none"
                >
                  {POPULAR_BANKS.map((b) => (
                    <option key={b.bin} value={b.bin}>{b.shortName} - {b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Số tài khoản nhận tiền
                </label>
                <input
                  type="text"
                  value={bankAccount}
                  onChange={(e) => {
                    resetCopiedState()
                    setBankAccount(e.target.value)
                  }}
                  placeholder="Nhập số tài khoản ngân hàng của bạn..."
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nội dung chuyển khoản (Memo)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={memo}
                    onChange={(e) => {
                      resetCopiedState()
                      setMemo(e.target.value)
                    }}
                    className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyMemo}
                    className="px-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Đã sao chép' : 'Chép'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Right Preview: VietQR Card */}
        <div className="lg:col-span-5">
          <div className="rounded-[2.25rem] bg-gradient-to-b from-slate-900 to-slate-950 p-2 shadow-soft-xl text-white dark:ring-1 dark:ring-slate-700/60">
            <div className="rounded-[calc(2.25rem-0.5rem)] bg-white p-6 text-slate-900 flex flex-col items-center text-center">
              
              <div className="flex items-center gap-2 mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                <QrCode className="w-4 h-4 text-brand-600 dark:text-blue-400" />
                <span>Mã VietQR Thanh Toán Napas247</span>
              </div>

              {qrUrl && failedQrUrl !== qrUrl ? (
                <div className="p-3 bg-[#FFFFFF] rounded-2xl border border-slate-200 dark:border-white/20 shadow-sm mb-4">
                  <img
                    src={qrUrl}
                    alt="VietQR Code"
                    className="w-64 h-auto max-w-full rounded-lg mx-auto"
                    loading="lazy"
                    onError={() => setFailedQrUrl(qrUrl)}
                  />
                </div>
              ) : (
                <div className="w-64 h-64 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-6 text-slate-400 text-xs mb-4">
                  <QrCode className="w-10 h-10 mb-2 opacity-40" />
                  <span>
                    {!peopleValid
                      ? 'Vui lòng nhập số người hợp lệ để tạo mã QR.'
                      : failedQrUrl === qrUrl && qrUrl
                        ? 'Không tải được ảnh QR. Vui lòng kiểm tra thông tin và thử lại.'
                        : 'Vui lòng nhập số tài khoản ngân hàng hợp lệ để hiển thị mã QR.'}
                  </span>
                </div>
              )}

              <div className="w-full space-y-1.5 py-3 border-t border-slate-100 text-xs text-left">
                <div className="flex justify-between">
                  <span className="text-slate-400">Số tiền mỗi người:</span>
                  <span className="font-display font-bold text-brand-600 dark:text-blue-400 text-sm">
                    {splitResult ? formatCurrency(splitResult.amountPerPerson) : '—'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Nội dung:</span>
                  <span className="font-semibold text-slate-700">{memo || 'SpendWise'}</span>
                </div>
              </div>

              {qrUrl && (
                <>
                  <button
                    type="button"
                    onClick={handleDownloadQr}
                    className="w-full mt-2 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 dark:bg-brand-600 dark:hover:bg-brand-500 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Tải ảnh mã QR</span>
                  </button>
                  <a
                    href={qrUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 text-xs font-semibold text-brand-700 dark:text-blue-400 underline"
                  >
                    Mở ảnh QR trong tab mới
                  </a>
                </>
              )}

            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
export default BillSplitVietQR
