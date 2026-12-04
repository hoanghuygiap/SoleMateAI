
import { useEffect, useState } from 'react'
import {
  Store,
  Truck,
  Package,
  Percent,
  Save,
  RotateCcw,
  CheckCircle,
  Settings,
} from 'lucide-react'

type StoreSettings = {
  storeName: string
  email: string
  phone: string
  address: string
  shippingFee: number
  freeShippingThreshold: number
  lowStockThreshold: number
  defaultDiscount: number
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'SoleMate AI',
  email: 'support@solemate.ai',
  phone: '0123456789',
  address: 'Hà Nội, Việt Nam',
  shippingFee: 30000,
  freeShippingThreshold: 500000,
  lowStockThreshold: 5,
  defaultDiscount: 0,
}

const STORAGE_KEY = 'solemate_admin_settings'

function AdminSettingsPage() {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)

      if (stored) {
        const parsed = JSON.parse(stored)
        setSettings({ ...DEFAULT_SETTINGS, ...parsed })
      }
    } catch {
      setSettings(DEFAULT_SETTINGS)
    }
  }, [])

  const handleChange = (
    field: keyof StoreSettings,
    value: string | number
  ) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }))
    setSaved(false)
  }

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    setSaved(true)
  }

  const handleReset = () => {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn khôi phục cài đặt mặc định?'
    )

    if (!confirmed) return

    setSettings(DEFAULT_SETTINGS)
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(DEFAULT_SETTINGS)
    )
    setSaved(true)
  }

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat('vi-VN').format(value) + ' đ'

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
            <Settings size={16} />
            <span>Quản trị hệ thống</span>
            <span>/</span>
            <span>Cài đặt</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-800">
            Cài đặt hệ thống
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Quản lý thông tin cửa hàng và cấu hình hoạt động
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw size={17} />
            Khôi phục
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600"
          >
            <Save size={17} />
            Lưu cài đặt
          </button>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
          <CheckCircle size={19} />
          Cài đặt đã được lưu thành công!
        </div>
      )}

      {/* STORE INFORMATION */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <Store size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Thông tin cửa hàng
            </h2>
            <p className="text-sm text-slate-500">
              Thông tin cơ bản của cửa hàng SoleMate AI
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Tên cửa hàng
            </label>
            <input
              type="text"
              value={settings.storeName}
              onChange={(e) =>
                handleChange('storeName', e.target.value)
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              placeholder="Nhập tên cửa hàng"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email liên hệ
            </label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) =>
                handleChange('email', e.target.value)
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              placeholder="Nhập email"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Số điện thoại
            </label>
            <input
              type="tel"
              value={settings.phone}
              onChange={(e) =>
                handleChange('phone', e.target.value)
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              placeholder="Nhập số điện thoại"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Địa chỉ cửa hàng
            </label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) =>
                handleChange('address', e.target.value)
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              placeholder="Nhập địa chỉ"
            />
          </div>
        </div>
      </section>

      {/* SHIPPING SETTINGS */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Truck size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Cấu hình vận chuyển
            </h2>
            <p className="text-sm text-slate-500">
              Thiết lập phí giao hàng cho đơn hàng
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Phí vận chuyển mặc định (VNĐ)
            </label>
            <input
              type="number"
              min="0"
              value={settings.shippingFee}
              onChange={(e) =>
                handleChange(
                  'shippingFee',
                  Math.max(0, Number(e.target.value))
                )
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
            <p className="mt-2 text-xs text-slate-500">
              Hiện tại: {formatCurrency(settings.shippingFee)}
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Miễn phí vận chuyển từ (VNĐ)
            </label>
            <input
              type="number"
              min="0"
              value={settings.freeShippingThreshold}
              onChange={(e) =>
                handleChange(
                  'freeShippingThreshold',
                  Math.max(0, Number(e.target.value))
                )
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
            <p className="mt-2 text-xs text-slate-500">
              Hiện tại:{' '}
              {formatCurrency(settings.freeShippingThreshold)}
            </p>
          </div>
        </div>
      </section>

      {/* PRODUCT SETTINGS */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 p-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
            <Package size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-800">
              Cấu hình sản phẩm
            </h2>
            <p className="text-sm text-slate-500">
              Quản lý cảnh báo tồn kho và khuyến mãi
            </p>
          </div>
        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Ngưỡng cảnh báo tồn kho
            </label>
            <input
              type="number"
              min="0"
              value={settings.lowStockThreshold}
              onChange={(e) =>
                handleChange(
                  'lowStockThreshold',
                  Math.max(0, Number(e.target.value))
                )
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
            <p className="mt-2 text-xs text-slate-500">
              Cảnh báo khi số lượng sản phẩm không vượt quá giá trị này.
            </p>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Percent size={16} />
              Giảm giá mặc định (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={settings.defaultDiscount}
              onChange={(e) =>
                handleChange(
                  'defaultDiscount',
                  Math.min(100, Math.max(0, Number(e.target.value)))
                )
              }
              className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
            <p className="mt-2 text-xs text-slate-500">
              Giá trị giảm giá mặc định khi thiết lập khuyến mãi.
            </p>
          </div>
        </div>
      </section>

      {/* BOTTOM ACTION */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-orange-100 bg-orange-50 p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-bold text-slate-800">
            Hoàn tất cấu hình?
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Hãy lưu lại để áp dụng cấu hình trên trình duyệt hiện tại.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
        >
          <Save size={18} />
          Lưu thay đổi
        </button>
      </div>
    </div>
  )
}

export default AdminSettingsPage
