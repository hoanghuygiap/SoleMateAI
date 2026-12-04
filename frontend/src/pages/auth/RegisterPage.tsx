
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import {
  User,
  Mail,
  Lock,
  Phone,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

import {
  getApiError,
  register,
} from '../../services/authService'

function RegisterPage() {
  const navigate = useNavigate()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    const normalizedName = fullName.trim()
    const normalizedEmail = email.trim().toLowerCase()
    const normalizedPhone = phone.trim()

    if (
      !normalizedName ||
      !normalizedEmail ||
      !password ||
      !confirmPassword
    ) {
      setError('Vui lòng nhập đầy đủ các thông tin bắt buộc.')
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError('Địa chỉ email không hợp lệ.')
      return
    }

    if (password.length < 8) {
      setError('Mật khẩu phải có ít nhất 8 ký tự.')
      return
    }

    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }

    if (
      normalizedPhone &&
      !/^[0-9]{9,11}$/.test(normalizedPhone)
    ) {
      setError('Số điện thoại phải gồm 9 đến 11 chữ số.')
      return
    }

    setLoading(true)

    try {
      await register({
        full_name: normalizedName,
        email: normalizedEmail,
        password,
        ...(normalizedPhone
          ? { phone: normalizedPhone }
          : {}),
      })

      setSuccess(
        'Đăng ký tài khoản thành công! Đang chuyển đến trang đăng nhập...'
      )

      window.setTimeout(() => {
        navigate('/login', {
          state: { email: normalizedEmail },
        })
      }, 1200)
    } catch (err) {
      setError(
        getApiError(
          err,
          'Đăng ký thất bại. Vui lòng thử lại.'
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
            Tạo tài khoản mới
          </h2>

          <p className="text-gray-500 mt-2">
            Tham gia cộng đồng yêu giày cùng SoleMate AI.
          </p>
        </div>

        <form onSubmit={handleRegister}>
          <label className="font-semibold text-sm">
            Họ và tên
          </label>

          <div className="flex items-center border rounded-xl px-4 mt-2 mb-5 focus-within:border-blue-600 transition">
            <User className="text-gray-400 shrink-0" size={19} />

            <input
              type="text"
              placeholder="Nhập họ và tên"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full p-4 outline-none"
              autoComplete="name"
              required
            />
          </div>

          <label className="font-semibold text-sm">
            Email
          </label>

          <div className="flex items-center border rounded-xl px-4 mt-2 mb-5 focus-within:border-blue-600 transition">
            <Mail className="text-gray-400 shrink-0" size={19} />

            <input
              type="email"
              placeholder="Nhập email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-4 outline-none"
              autoComplete="email"
              required
            />
          </div>

          <label className="font-semibold text-sm">
            Số điện thoại
            <span className="text-gray-400 font-normal">
              {' '}(Không bắt buộc)
            </span>
          </label>

          <div className="flex items-center border rounded-xl px-4 mt-2 mb-5 focus-within:border-blue-600 transition">
            <Phone className="text-gray-400 shrink-0" size={19} />

            <input
              type="tel"
              placeholder="Nhập số điện thoại"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-4 outline-none"
              autoComplete="tel"
            />
          </div>

          <label className="font-semibold text-sm">
            Mật khẩu
          </label>

          <div className="flex items-center border rounded-xl px-4 mt-2 focus-within:border-blue-600 transition">
            <Lock className="text-gray-400 shrink-0" size={19} />

            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Tạo mật khẩu (ít nhất 8 ký tự)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 outline-none"
              autoComplete="new-password"
              minLength={8}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-blue-600"
              aria-label={
                showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
              }
            >
              {showPassword
                ? <EyeOff size={19} />
                : <Eye size={19} />}
            </button>
          </div>

          <label className="font-semibold text-sm block mt-5">
            Xác nhận mật khẩu
          </label>

          <div className="flex items-center border rounded-xl px-4 mt-2 focus-within:border-blue-600 transition">
            <Lock className="text-gray-400 shrink-0" size={19} />

            <input
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Nhập lại mật khẩu"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-4 outline-none"
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(!showConfirmPassword)
              }
              className="text-gray-400 hover:text-blue-600"
              aria-label={
                showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
              }
            >
              {showConfirmPassword
                ? <EyeOff size={19} />
                : <Eye size={19} />}
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 text-red-600 p-3 rounded-xl mt-5 text-sm">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2 bg-green-50 text-green-700 p-3 rounded-xl mt-5 text-sm">
              <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
              <p>{success}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold mt-7 hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
          </button>
        </form>

        <p className="text-center text-gray-500 mt-7">
          Đã có tài khoản?

          <Link
            to="/login"
            className="text-blue-600 font-bold ml-2"
          >
            Đăng nhập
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

export default RegisterPage
