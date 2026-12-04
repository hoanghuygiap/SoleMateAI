
import { useEffect, useState } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  ShoppingCart,
  Search,
  User,
  Sparkles,
  Heart,
  LogOut,
  UserCircle,
  ClipboardList,
} from 'lucide-react'

import useWishlist from '../../hooks/useWishlist'
import useCart from '../../hooks/useCart'

import {
  getMe,
  getStoredUser,
  isAuthenticated,
  logout,
} from '../../services/authService'

type CurrentUser = {
  full_name?: string
  fullName?: string
  name?: string
  email: string
  phone?: string
}

function getCurrentUser(): CurrentUser | null {
  return isAuthenticated()
    ? (getStoredUser() as CurrentUser | null)
    : null
}

function Header() {
  const { items: wishlistItems } = useWishlist()
  const { totalItems } = useCart()

  const location = useLocation()
  const navigate = useNavigate()

  const [currentUser, setCurrentUser] =
    useState<CurrentUser | null>(getCurrentUser)

  useEffect(() => {
    let active = true

    const syncUser = () => {
      if (active) {
        setCurrentUser(getCurrentUser())
      }
    }

    syncUser()

    if (isAuthenticated()) {
      getMe()
        .then(syncUser)
        .catch(() => {
          localStorage.removeItem('solemate_token')
          localStorage.removeItem('solemate_current_user')
          syncUser()
        })
    }

    window.addEventListener('storage', syncUser)
    window.addEventListener('solemate-auth-updated', syncUser)

    return () => {
      active = false

      window.removeEventListener('storage', syncUser)
      window.removeEventListener(
        'solemate-auth-updated',
        syncUser
      )
    }
  }, [location.pathname])

  const handleLogout = async () => {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn đăng xuất không?'
    )

    if (!confirmed) return

    try {
      await logout()
    } catch {
      // Token vẫn được xóa ở phía client trong logout().
    }

    setCurrentUser(null)
    navigate('/')
  }

  return (
    <header className="bg-white border-b shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        <Link to="/" className="text-2xl font-bold">
          SoleMate<span className="text-blue-600"> AI</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 font-medium text-gray-700">

          <Link to="/" className="hover:text-blue-600 transition">
            Trang chủ
          </Link>

          <Link
            to="/products"
            className="hover:text-blue-600 transition"
          >
            Sản phẩm
          </Link>

          <Link
            to="/ai-chat"
            className="flex items-center gap-2 text-blue-600 font-bold hover:text-blue-700 transition"
          >
            <Sparkles size={18} />
            AI tư vấn
          </Link>

          {!currentUser && (
            <>
              <Link
                to="/login"
                className="hover:text-blue-600 transition"
              >
                Đăng nhập
              </Link>

              <Link
                to="/register"
                className="bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition"
              >
                Đăng ký
              </Link>
            </>
          )}

        </nav>

        <div className="flex items-center gap-5">

          <Link
            to="/products"
            title="Tìm kiếm sản phẩm"
            className="hover:text-blue-600 transition"
          >
            <Search size={21} />
          </Link>

          <Link
            to="/ai-chat"
            title="Tư vấn AI"
            className="text-blue-600 hover:text-blue-700 transition"
          >
            <Sparkles size={21} />
          </Link>

          <Link
            to="/wishlist"
            title="Sản phẩm yêu thích"
            className="relative hover:text-red-500 transition"
          >
            <Heart size={21} />

            {wishlistItems.length > 0 && (
              <span className="absolute -top-2 -right-2 min-w-4 h-4 px-1 flex items-center justify-center rounded-full bg-red-500 text-white text-[10px] font-bold">
                {wishlistItems.length}
              </span>
            )}
          </Link>

          {currentUser ? (
            <div className="flex items-center gap-3">

              <Link
                to="/profile"
                title="Hồ sơ cá nhân"
                className="flex items-center gap-2 hover:text-blue-600 transition"
              >
                <UserCircle size={22} />

                <span className="hidden lg:inline max-w-32 truncate font-semibold text-sm">
                  {currentUser.full_name ||
                    currentUser.fullName ||
                    currentUser.name ||
                    currentUser.email}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                title="Đăng xuất"
                aria-label="Đăng xuất"
                className="text-gray-500 hover:text-red-500 transition"
              >
                <LogOut size={21} />
              </button>

            </div>
          ) : (
            <Link
              to="/login"
              title="Đăng nhập tài khoản"
              className="hover:text-blue-600 transition"
            >
              <User size={21} />
            </Link>
          )}

          {/* LỊCH SỬ ĐƠN HÀNG */}
          {currentUser && (
            <Link
              to="/orders"
              title="Lịch sử đơn hàng"
              aria-label="Lịch sử đơn hàng"
              className={`relative transition ${
                location.pathname.startsWith('/orders')
                  ? 'text-blue-600'
                  : 'hover:text-blue-600'
              }`}
            >
              <ClipboardList size={21} />
            </Link>
          )}

          {/* GIỎ HÀNG */}
          <Link
            to="/cart"
            title="Giỏ hàng"
            className="relative hover:text-blue-600 transition"
          >
            <ShoppingCart size={21} />

            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 min-w-4 h-4 px-1 flex items-center justify-center rounded-full bg-blue-600 text-white text-[10px] font-bold">
                {totalItems}
              </span>
            )}
          </Link>

        </div>
      </div>
    </header>
  )
}

export default Header
