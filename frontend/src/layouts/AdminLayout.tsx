
import { useState } from 'react'
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Users,
  Tags,
  Star,
  BarChart3,
  CreditCard,
  Settings,
  LogOut,
  Menu,
  X,
  Store,
  ChevronRight,
} from 'lucide-react'

const menuItems = [
  { label: 'Tổng quan', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Sản phẩm', path: '/admin/products', icon: ShoppingBag },
  { label: 'Đơn hàng', path: '/admin/orders', icon: ClipboardList },
  { label: 'Thanh toán', path: '/admin/payments', icon: CreditCard },
  { label: 'Khách hàng', path: '/admin/customers', icon: Users },
  { label: 'Danh mục', path: '/admin/categories', icon: Tags },
  { label: 'Đánh giá', path: '/admin/reviews', icon: Star },
  { label: 'Thống kê', path: '/admin/statistics', icon: BarChart3 },
  { label: 'Cài đặt', path: '/admin/settings', icon: Settings },
]

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()

  const token = localStorage.getItem('solemate_token')
  let currentUser: any = null

  try {
    const savedUser = localStorage.getItem('solemate_current_user')
    currentUser = savedUser ? JSON.parse(savedUser) : null
  } catch {
    currentUser = null
  }

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (currentUser?.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  const handleLogout = () => {
    localStorage.removeItem('solemate_token')
    localStorage.removeItem('solemate_current_user')
    localStorage.removeItem('solemate_is_logged_in')
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Đóng menu"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-950 text-white transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500">
              <Store size={22} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-wide">
                SoleMate AI
              </h1>
              <p className="text-xs text-slate-400">
                ADMINISTRATION
              </p>
            </div>
          </div>

          <button
            type="button"
            className="text-slate-400 hover:text-white lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={22} />
          </button>
        </div>

        <div className="px-5 pb-3 pt-7">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            Menu quản lý
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3">
          {menuItems.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                      : 'text-slate-400 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
                <ChevronRight size={15} className="ml-auto opacity-60" />
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut size={19} />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Trang quản trị
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Quản lý hệ thống SoleMate AI
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {currentUser?.full_name || 'Quản trị viên'}
              </p>
              <p className="text-xs text-slate-500">
                Administrator
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
              {(currentUser?.full_name || 'A')
                .charAt(0)
                .toUpperCase()}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
