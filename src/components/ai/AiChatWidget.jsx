import React, { useState, useRef, useEffect } from 'react'
import { Sparkles, Send, X, Bot, User, RefreshCw } from 'lucide-react'
import { askGeminiAssistant, QUICK_REPLY_CHIPS } from '@/services/aiAssistantService'

/**
 * Render đoạn text có đánh dấu in đậm **...** và in nghiêng *...* an toàn bằng React elements.
 */
function renderFormattedMessage(text = '') {
  const lines = String(text).split('\n')
  return lines.map((rawLine, lineIdx) => {
    const line = rawLine.replace(/^\s*[-*]\s+/, '• ')
    const tokens = line.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g)
    return (
      <React.Fragment key={`line-${lineIdx}`}>
        {tokens.map((token, tokenIdx) => {
          if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
            return <strong key={`tok-${lineIdx}-${tokenIdx}`} className="font-semibold">{token.slice(2, -2)}</strong>
          }
          if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
            return <em key={`tok-${lineIdx}-${tokenIdx}`} className="italic opacity-90">{token.slice(1, -1)}</em>
          }
          return <React.Fragment key={`tok-${lineIdx}-${tokenIdx}`}>{token}</React.Fragment>
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    )
  })
}

function createChatMessage(sender, text, isError = false) {
  return {
    id: `${sender}-${Date.now()}`,
    sender,
    text,
    timestamp: new Date(),
    isError
  }
}

const INITIAL_WELCOME_MESSAGE = {
  id: 'welcome',
  sender: 'bot',
  text: 'Xin chào! Tôi là Trợ lý AI SpendWise. Tôi có thể giúp bạn tra cứu chi tiêu, phân tích ngân sách hoặc tư vấn số tiền bạn có thể an toàn tiêu hôm nay.',
  timestamp: null
}

/**
 * Component Khung chat Trợ lý AI Gemini với 4 nút gợi ý nhanh (Quick Reply Chips)
 * Phụ trách: Leader (Phan Thanh Tùng) - Nhóm chức năng AIBOT (UC21)
 */
export const AiChatWidget = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState([INITIAL_WELCOME_MESSAGE])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    if (isOpen) {
      scrollToBottom()
    }
  }, [messages, isOpen])

  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyUp = (event) => {
      if (event.key === 'Escape' && !isLoading) {
        onClose?.()
      }
    }
    window.addEventListener('keydown', handleKeyUp)
    return () => window.removeEventListener('keydown', handleKeyUp)
  }, [isOpen, isLoading, onClose])

  if (!isOpen) return null

  const handleSend = async (textToSend) => {
    const prompt = (textToSend || inputValue).trim()
    if (!prompt || isLoading) return

    const userMessage = createChatMessage('user', prompt)

    setMessages((prev) => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const { reply, error } = await askGeminiAssistant(prompt)
      const botMessage = createChatMessage(
        'bot',
        reply || (error ? 'Đã xảy ra lỗi khi kết nối với Gemini AI.' : 'Không nhận được câu trả lời.'),
        !!error
      )
      setMessages((prev) => [...prev, botMessage])
    } catch {
      setMessages((prev) => [
        ...prev,
        createChatMessage('bot', 'Xin lỗi, tôi gặp sự cố khi xử lý câu hỏi của bạn. Vui lòng thử lại sau.', true)
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget && !isLoading) {
      onClose?.()
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-chat-title"
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm transition-all duration-300"
    >
      <div className="w-full sm:max-w-xl h-[85vh] sm:h-[650px] bg-white dark:bg-[#10171E] rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#0F1A17]/[0.1] dark:border-white/[0.1] flex flex-col overflow-hidden animate-slide-up">
        <div className="flex-1 bg-[#F4F5F0] dark:bg-[#090D11] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 bg-[#07221B] text-white border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/15 text-white flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-brass-400" strokeWidth={1.75} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 id="ai-chat-title" className="font-display font-bold text-white text-sm">
                    Trợ lý AI Gemini
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-200 font-semibold text-[10px] border border-brand-400/30">
                    Dữ liệu trực tiếp
                  </span>
                </div>
                <p className="text-[11px] text-emerald-100/70">Tư vấn tài chính cá nhân dựa trên sổ thu chi thực tế</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-100 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Đóng khung chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Reply Chips */}
          <div className="px-4 py-2.5 bg-white dark:bg-[#10171E] border-b border-[#0F1A17]/[0.07] dark:border-white/[0.07] flex items-center gap-2 overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-semibold text-[#52605B] dark:text-[#90A39C] whitespace-nowrap pl-0.5">Hỏi nhanh:</span>
            {QUICK_REPLY_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                disabled={isLoading}
                className="whitespace-nowrap px-3 py-1.5 rounded-xl bg-[#F4F5F0] dark:bg-[#16202A] hover:bg-[#07221B] dark:hover:bg-brand-600 hover:text-white text-[#23332E] dark:text-[#D5DFDB] text-xs font-medium border border-[#0F1A17]/[0.08] dark:border-white/[0.08] transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Messages list */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                    msg.sender === 'user'
                      ? 'bg-brand-600 text-white'
                      : 'bg-[#07221B] dark:bg-[#16202A] text-brass-400'
                  }`}
                >
                  {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </div>

                <div
                  className={`max-w-[82%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-soft-sm ${
                    msg.sender === 'user'
                      ? 'bg-[#07221B] dark:bg-brand-600 text-white rounded-tr-sm'
                      : msg.isError
                      ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-800/70 rounded-tl-sm'
                      : 'bg-white dark:bg-[#10171E] text-[#0F1A17] dark:text-[#F1F5F3] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] rounded-tl-sm'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{renderFormattedMessage(msg.text)}</div>
                  <div
                    className={`mt-1 text-[10px] num-tabular ${
                      msg.sender === 'user' ? 'text-emerald-200/80 text-right' : 'text-[#7B8A84] dark:text-[#7D918A]'
                    }`}
                  >
                    {msg.timestamp
                      ? new Date(msg.timestamp).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
                      : 'Sẵn sàng'}
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-start gap-2.5">
                <div className="w-7 h-7 rounded-xl bg-[#07221B] dark:bg-[#16202A] text-brass-400 flex items-center justify-center shrink-0">
                  <Bot className="w-3.5 h-3.5" />
                </div>
                <div className="bg-white dark:bg-[#10171E] border border-[#0F1A17]/[0.08] dark:border-white/[0.08] rounded-2xl rounded-tl-sm px-4 py-3 shadow-soft-sm flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-brand-600 dark:text-brand-400" />
                  <span className="text-xs text-[#52605B] dark:text-[#90A39C]">AI đang phân tích tài chính của bạn...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <div className="p-3 bg-white dark:bg-[#10171E] border-t border-[#0F1A17]/[0.08] dark:border-white/[0.08] flex items-center gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Hỏi Gemini về chi tiêu, ngân sách, số dư..."
              disabled={isLoading}
              className="flex-1 bg-[#F4F5F0] dark:bg-[#16202A] border border-[#0F1A17]/[0.1] dark:border-white/[0.1] rounded-xl px-4 py-2.5 text-xs sm:text-sm text-[#0F1A17] dark:text-[#F1F5F3] placeholder:text-[#7B8A84] focus:outline-none focus:ring-2 focus:ring-brand-500/25 focus:border-brand-600 transition-all"
            />

            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!inputValue.trim() || isLoading}
              className="w-10 h-10 rounded-xl bg-[#07221B] dark:bg-brand-600 hover:bg-[#0B3328] dark:hover:bg-brand-500 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white flex items-center justify-center shadow-soft-sm transition-colors active:scale-95 shrink-0 cursor-pointer"
              aria-label="Gửi tin nhắn"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
