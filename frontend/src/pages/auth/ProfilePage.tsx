
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  User,
  Mail,
  Phone,
  Footprints,
  Heart,
  Save,
  LogOut,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react'

import {
  getApiError,
  getStoredUser,
  logout,
} from '../../services/authService'

import {
  getUserProfile,
  updateUserProfile,
  updateMeasurements,
  getUserPreferences,
  updateUserPreferences,
  type UserPreference,
} from '../../services/userService'

const STYLES = [
  'Năng động',
  'Thể thao',
  'Đường phố',
  'Tối giản',
  'Thanh lịch',
  'Casual',
]

function ProfilePage() {
  const navigate = useNavigate()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  const [footLength, setFootLength] = useState('')
  const [footWidth, setFootWidth] = useState('')
  const [shoeSize, setShoeSize] = useState('')

  const [style, setStyle] = useState('Năng động')
  const [brand, setBrand] = useState('')
  const [color, setColor] = useState('')
  const [purpose, setPurpose] = useState('')

  // Tải hồ sơ và sở thích từ Backend
  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        setLoading(true)
        setError('')

        const [profile, preferences] = await Promise.all([
          getUserProfile(),
          getUserPreferences(),
        ])

        if (!active) return

        // Hỗ trợ cả camelCase và snake_case
        setFullName(
          profile.fullName ||
          profile.full_name ||
          ''
        )

        setEmail(profile.email || '')
        setPhone(profile.phone || '')

        const length =
          profile.footLengthCm ?? profile.foot_length_cm

        const width =
          profile.footWidthCm ?? profile.foot_width_cm

        const size =
          profile.preferredSize ?? profile.preferred_size

        setFootLength(
          length != null ? String(length) : ''
        )

        setFootWidth(
          width != null ? String(width) : ''
        )

        setShoeSize(
          size != null ? String(size) : ''
        )

        // Đọc sở thích dạng mảng từ Backend
        const getPreference = (type: string) =>
          preferences.find(
            (item) => item.preferenceType === type
          )?.preferenceValue || ''

        setStyle(
          getPreference('style') || 'Năng động'
        )

        setBrand(getPreference('brand'))
        setColor(getPreference('color'))
        setPurpose(getPreference('purpose'))

        // Đồng bộ Header
        const storedUser = getStoredUser()

        if (storedUser) {
          localStorage.setItem(
            'solemate_current_user',
            JSON.stringify({
              ...storedUser,
              full_name: profile.fullName || profile.full_name,
              email: profile.email,
              phone: profile.phone,
            })
          )

          window.dispatchEvent(
            new Event('solemate-auth-updated')
          )
        }
      } catch (err) {
        if (active) {
          setError(
            getApiError(
              err,
              'Không thể tải hồ sơ người dùng.'
            )
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [])

  // Kiểm tra số đo
  const validateMeasurements = () => {
    const length = footLength.trim()
      ? Number(footLength)
      : undefined

    const width = footWidth.trim()
      ? Number(footWidth)
      : undefined

    const size = shoeSize.trim()
      ? shoeSize.trim()
      : undefined

    if (
      length !== undefined &&
      (!Number.isFinite(length) || length <= 0 || length > 50)
    ) {
      setError('Chiều dài bàn chân phải lớn hơn 0 và không quá 50 cm.')
      return null
    }

    if (
      width !== undefined &&
      (!Number.isFinite(width) || width <= 0 || width > 30)
    ) {
      setError('Chiều rộng bàn chân phải lớn hơn 0 và không quá 30 cm.')
      return null
    }

    if (
      size !== undefined &&
      !/^[0-9]{2}(\.[0-9])?$/.test(size)
    ) {
      setError('Size giày không hợp lệ.')
      return null
    }

    return {
      footLengthCm: length,
      footWidthCm: width,
      preferredSize: size,
    }
  }

  // Lưu hồ sơ
  const handleSave = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    setMessage('')
    setError('')

    if (!fullName.trim()) {
      setError('Vui lòng nhập họ và tên.')
      return
    }

    const measurements = validateMeasurements()

    if (!measurements) return

    setSaving(true)

    try {
      // 1. Cập nhật thông tin cá nhân
      await updateUserProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
      })

      // 2. Cập nhật số đo nếu có ít nhất một trường
      const measurementData = {
        ...(measurements.footLengthCm !== undefined
          ? { footLengthCm: measurements.footLengthCm }
          : {}),

        ...(measurements.footWidthCm !== undefined
          ? { footWidthCm: measurements.footWidthCm }
          : {}),

        ...(measurements.preferredSize !== undefined
          ? { preferredSize: measurements.preferredSize }
          : {}),
      }

      if (Object.keys(measurementData).length > 0) {
        await updateMeasurements(measurementData)
      }

      // 3. Tạo danh sách sở thích đúng cấu trúc Backend
      const preferences: UserPreference[] = [
        {
          preferenceType: 'style',
          preferenceValue: style,
          preferenceWeight: 1,
        },

        ...(brand.trim()
          ? [{
              preferenceType: 'brand',
              preferenceValue: brand.trim(),
              preferenceWeight: 1,
            }]
          : []),

        ...(color.trim()
          ? [{
              preferenceType: 'color',
              preferenceValue: color.trim(),
              preferenceWeight: 1,
            }]
          : []),

        ...(purpose.trim()
          ? [{
              preferenceType: 'purpose',
              preferenceValue: purpose.trim(),
              preferenceWeight: 1,
            }]
          : []),
      ]

      await updateUserPreferences(preferences)

      // 4. Cập nhật thông tin trên Header
      const storedUser = getStoredUser()

      if (storedUser) {
        localStorage.setItem(
          'solemate_current_user',
          JSON.stringify({
            ...storedUser,
            full_name: fullName.trim(),
            email,
            phone: phone.trim(),
          })
        )

        window.dispatchEvent(
          new Event('solemate-auth-updated')
        )
      }

      setMessage('Cập nhật hồ sơ thành công!')
    } catch (err) {
      setError(
        getApiError(
          err,
          'Cập nhật thất bại. Vui lòng thử lại.'
        )
      )
    } finally {
      setSaving(false)
    }
  }

  // Đăng xuất
  const handleLogout = async () => {
    const confirmed = window.confirm(
      'Bạn có chắc chắn muốn đăng xuất không?'
    )

    if (!confirmed) return

    try {
      await logout()
    } finally {
      navigate('/login')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F7F3] flex flex-col items-center justify-center">
        <Loader2
          className="animate-spin text-blue-600"
          size={40}
        />

        <p className="text-gray-500 mt-4">
          Đang tải thông tin tài khoản...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8F7F3]">
      <div className="max-w-7xl mx-auto px-5 py-12">

        <div className="mb-10">
          <span className="text-blue-600 font-bold text-sm">
            SOLEMATE AI / TÀI KHOẢN
          </span>

          <h1 className="text-4xl font-black mt-3">
            Hồ sơ của tôi
          </h1>

          <p className="text-gray-500 mt-3">
            Quản lý thông tin và cá nhân hóa trải nghiệm mua sắm.
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">

          {/* SIDEBAR */}
          <aside className="bg-white rounded-3xl p-6 shadow-sm h-fit">
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center mx-auto">
                <User size={45} className="text-blue-600" />
              </div>

              <h2 className="font-black text-xl mt-4">
                {fullName || 'Người dùng'}
              </h2>

              <p className="text-gray-500 text-sm mt-1">
                Thành viên SoleMate AI
              </p>
            </div>

            <div className="border-t my-6" />

            <nav className="space-y-3">
              <a
                href="#personal-info"
                className="flex items-center gap-3 p-3 rounded-xl bg-blue-50 text-blue-600 font-bold"
              >
                <User size={19} />
                Thông tin cá nhân
              </a>

              <a
                href="#foot-info"
                className="flex items-center gap-3 p-3 rounded-xl text-gray-500 hover:bg-gray-50"
              >
                <Footprints size={19} />
                Thông số bàn chân
              </a>

              <a
                href="#preferences"
                className="flex items-center gap-3 p-3 rounded-xl text-gray-500 hover:bg-gray-50"
              >
                <Heart size={19} />
                Sở thích của tôi
              </a>
            </nav>

            <div className="border-t my-6" />

            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 text-red-500 font-semibold p-3 hover:bg-red-50 rounded-xl w-full"
            >
              <LogOut size={19} />
              Đăng xuất
            </button>
          </aside>

          {/* MAIN CONTENT */}
          <div className="lg:col-span-3">

            {error && (
              <div className="flex items-start gap-3 bg-red-50 text-red-600 p-4 rounded-xl mb-6">
                <AlertCircle
                  size={20}
                  className="shrink-0 mt-0.5"
                />
                <p>{error}</p>
              </div>
            )}

            {message && (
              <div className="flex items-start gap-3 bg-green-50 text-green-700 p-4 rounded-xl mb-6">
                <CheckCircle2
                  size={20}
                  className="shrink-0 mt-0.5"
                />
                <p>{message}</p>
              </div>
            )}

            <form
              onSubmit={handleSave}
              className="space-y-7"
            >

              {/* THÔNG TIN CÁ NHÂN */}
              <section
                id="personal-info"
                className="bg-white rounded-3xl p-7 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-7">
                  <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                    <User />
                  </div>

                  <div>
                    <h2 className="text-xl font-black">
                      Thông tin cá nhân
                    </h2>

                    <p className="text-gray-500 text-sm">
                      Cập nhật thông tin tài khoản của bạn.
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="font-semibold text-sm">
                      Họ và tên
                    </label>

                    <div className="flex items-center border rounded-xl px-4 mt-2">
                      <User
                        size={19}
                        className="text-gray-400"
                      />

                      <input
                        value={fullName}
                        onChange={(e) =>
                          setFullName(e.target.value)
                        }
                        className="w-full p-4 outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-sm">
                      Email
                    </label>

                    <div className="flex items-center border rounded-xl px-4 mt-2 bg-gray-50">
                      <Mail
                        size={19}
                        className="text-gray-400"
                      />

                      <input
                        type="email"
                        value={email}
                        readOnly
                        className="w-full p-4 outline-none bg-transparent text-gray-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-sm">
                      Số điện thoại
                    </label>

                    <div className="flex items-center border rounded-xl px-4 mt-2">
                      <Phone
                        size={19}
                        className="text-gray-400"
                      />

                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) =>
                          setPhone(e.target.value)
                        }
                        className="w-full p-4 outline-none"
                        placeholder="Nhập số điện thoại"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* THÔNG SỐ BÀN CHÂN */}
              <section
                id="foot-info"
                className="bg-white rounded-3xl p-7 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-7">
                  <div className="bg-orange-100 text-orange-600 p-3 rounded-xl">
                    <Footprints />
                  </div>

                  <div>
                    <h2 className="text-xl font-black">
                      Thông số bàn chân
                    </h2>

                    <p className="text-gray-500 text-sm">
                      Giúp AI đề xuất size giày phù hợp.
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-5">
                  <div>
                    <label className="font-semibold text-sm">
                      Chiều dài (cm)
                    </label>

                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={footLength}
                      onChange={(e) =>
                        setFootLength(e.target.value)
                      }
                      className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                      placeholder="Ví dụ: 26"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-sm">
                      Chiều rộng (cm)
                    </label>

                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={footWidth}
                      onChange={(e) =>
                        setFootWidth(e.target.value)
                      }
                      className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                      placeholder="Ví dụ: 10"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-sm">
                      Size thường dùng
                    </label>

                    <select
                      value={shoeSize}
                      onChange={(e) =>
                        setShoeSize(e.target.value)
                      }
                      className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                    >
                      <option value="">Chọn size</option>

                      {Array.from(
                        { length: 15 },
                        (_, index) => index + 36
                      ).map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </section>

              {/* SỞ THÍCH */}
              <section
                id="preferences"
                className="bg-white rounded-3xl p-7 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-7">
                  <div className="bg-pink-100 text-pink-600 p-3 rounded-xl">
                    <Heart />
                  </div>

                  <div>
                    <h2 className="text-xl font-black">
                      Sở thích cá nhân
                    </h2>

                    <p className="text-gray-500 text-sm">
                      Giúp SoleMate AI hiểu phong cách của bạn.
                    </p>
                  </div>
                </div>

                <label className="font-semibold text-sm">
                  Phong cách yêu thích
                </label>

                <div className="grid sm:grid-cols-3 gap-3 mt-3">
                  {STYLES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setStyle(item)}
                      className={`p-4 rounded-xl border font-semibold transition ${
                        style === item
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white hover:border-blue-600'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <div className="grid sm:grid-cols-2 gap-5 mt-6">
                  <div>
                    <label className="font-semibold text-sm">
                      Thương hiệu yêu thích
                    </label>

                    <input
                      value={brand}
                      onChange={(e) =>
                        setBrand(e.target.value)
                      }
                      className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                      placeholder="Ví dụ: Nike, Adidas..."
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-sm">
                      Màu sắc yêu thích
                    </label>

                    <input
                      value={color}
                      onChange={(e) =>
                        setColor(e.target.value)
                      }
                      className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                      placeholder="Ví dụ: Đen, trắng..."
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-semibold text-sm">
                      Mục đích sử dụng
                    </label>

                    <input
                      value={purpose}
                      onChange={(e) =>
                        setPurpose(e.target.value)
                      }
                      className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                      placeholder="Ví dụ: Chạy bộ, đi học, đi làm..."
                    />
                  </div>
                </div>
              </section>

              {/* SAVE */}
              <div>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-3 bg-blue-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2
                      size={20}
                      className="animate-spin"
                    />
                  ) : (
                    <Save size={20} />
                  )}

                  {saving
                    ? 'Đang lưu...'
                    : 'Lưu thông tin'}
                </button>
              </div>

            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage
