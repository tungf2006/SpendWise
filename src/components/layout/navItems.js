import {
  BarChart3,
  LayoutDashboard,
  PieChart,
  QrCode,
  ReceiptText,
  Repeat,
  Tags,
  Target,
  WalletCards,
} from 'lucide-react'

export const NAV_GROUPS = [
  {
    id: 'core',
    label: 'Tài chính cốt lõi',
    items: [
      { path: '/', label: 'Tổng quan', icon: LayoutDashboard },
      { path: '/transactions', label: 'Giao dịch', icon: ReceiptText },
      { path: '/wallets', label: 'Ví tiền', icon: WalletCards },
      { path: '/categories', label: 'Danh mục', icon: Tags },
    ],
  },
  {
    id: 'planning',
    label: 'Kế hoạch & Tiện ích',
    items: [
      { path: '/budgets', label: 'Ngân sách', icon: PieChart },
      { path: '/reports', label: 'Báo cáo', icon: BarChart3 },
      { path: '/goals', label: 'Tiết kiệm', icon: Target },
      { path: '/recurring', label: 'Định kỳ', icon: Repeat },
      { path: '/bill-split', label: 'Chia tiền QR', icon: QrCode },
    ],
  },
]

export const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items)
