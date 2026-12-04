
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  AlertCircle,
} from 'lucide-react'

import {
  getApiError,
  login,
} from '../../services/authService'

function LoginPage() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()
    setError('')

    const normalizedEmail = email.trim().toLowerCase()

    if (!normalizedEmail || !password) {
      setError('Vui lòng nhập đầy đủ email và mật khẩu.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Địa chỉ email không hợp lệ.')
      return
    }

    setLoading(true)

    try {
      const user = await login(normalizedEmail, password)

      // Điều hướng theo quyền tài khoản
      if (String(user.role || '').toLowerCase() === 'admin') {
        navigate('/admin', { replace: true })
      } else {
        navigate('/', { replace: true })
      }

    } catch (err) {
      setError(
        getApiError(
          err,
          'Đăng nhập thất bại. Vui lòng thử lại.'
        )
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex items-center justify-center px-5 py-12">
      <div className="bg-white w-full max-w-md rounded-3xl p-8 md:p-10 shadow-lg">

        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-black">
            SoleMate <span className="text-blue-600">AI.</span>
          </Link>

          <h2 className="text-2xl font-bold mt-7">
            Chào mừng bạn trở lại!
          </h2>

          <p className="text-gray-500 mt-2">
            Đăng nhập để tiếp tục mua sắm nhé.
          </p>
        </div>

        <form onSubmit={handleLogin}>
          <label className="font-semibold text-sm">
            Địa chỉ email
          </label>

          <div className="flex items-center border rounded-xl px-4 mt-2 mb-5 focus-within:border-blue-600 transition">
            <Mail className="text-gray-400 shrink-0" size={19} />

            <input
              type="email"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 outline-none"
              autoComplete="email"
              required
            />
          </div>

          <label className="font-semibold text-sm">
            Mật khẩu
          </label>

          <div className="flex items-center border rounded-xl px-4 mt-2 focus-within:border-blue-600 transition">
            <Lock className="text-gray-400 shrink-0" size={19} />

            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Nhập mật khẩu"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 outline-none"
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-blue-600 transition"
              aria-label={
                showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
              }
            >
              {showPassword
                ? <EyeOff size={19} />
                : <Eye size={19} />}
            </button>
          </div>

          <div className="text-right mt-3">
            <Link
              to="#"
              onClick={(e) => {
                e.preventDefault()
                setError(
                  'Chức năng quên mật khẩu sẽ được phát triển sau.'
                )
              }}
              className="text-blue-600 text-sm font-semibold"
            >
              Quên mật khẩu?
            </Link>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 text-red-600 p-3 rounded-xl mt-5 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold mt-7 hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <p className="text-center text-gray-500 mt-7">
          Bạn chưa có tài khoản?

          <Link
            to="/register"
            className="text-blue-600 font-bold ml-2"
          >
            Đăng ký ngay
          </Link>
        </p>

        <div className="text-center mt-5">
          <Link
            to="/"
            className="text-sm text-gray-400 hover:text-blue-600 transition"
          >
            ← Quay về trang chủ
          </Link>
        </div>

      </div>
    </div>
  )
}

export default LoginPage
