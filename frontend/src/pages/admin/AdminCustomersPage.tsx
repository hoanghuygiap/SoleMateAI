
import { useCallback, useEffect, useState } from 'react'
import {
  Search,
  RefreshCw,
  Users,
  UserCheck,
  UserX,
  Eye,
  Lock,
  Unlock,
  X,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone,
  CalendarDays,
  Pencil,
  Ruler,
  Save,
} from 'lucide-react'
import api from '../../services/api'

interface Customer {
  user_id: number
  email: string
  full_name: string | null
  phone: string | null
  gender: string | null
  role: string
  avatar_url: string | null
  is_active: boolean
  created_at: string
}

interface CustomerDetail extends Customer {
  foot_length_cm?: number | null
  foot_width_cm?: number | null
  preferred_size?: string | null
  style_preference?: Record<string, unknown> | null
  updated_at?: string
}

interface CustomerListResponse {
  users: Customer[]
  total: number
  page: number
  limit: number
}

interface CustomerForm {
  fullName: string
  phone: string
  gender: string
}

function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [total, setTotal] = useState(0)

  const [page, setPage] = useState(1)
  const limit = 10

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerDetail | null>(null)

  const [showDetail, setShowDetail] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState<CustomerForm>({
    fullName: '',
    phone: '',
    gender: '',
  })

  const totalPages = Math.max(1, Math.ceil(total / limit))

  // ==========================================
  // LẤY DANH SÁCH KHÁCH HÀNG
  // ==========================================

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/users/admin', {
        params: {
          page,
          limit,
          search,
        },
      })

      const result: CustomerListResponse = response.data.data

      setCustomers(result.users || [])
      setTotal(result.total || 0)
    } catch (err: any) {
      console.error('Load customers error:', err)

      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách khách hàng!'
      )
    } finally {
      setLoading(false)
    }
  }, [page, search])

  useEffect(() => {
    loadCustomers()
  }, [loadCustomers])

  // ==========================================
  // TÌM KIẾM
  // ==========================================

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1)
      setSearch(searchInput.trim())
    }, 400)

    return () => window.clearTimeout(timer)
  }, [searchInput])

  // ==========================================
  // ĐỊNH DẠNG DỮ LIỆU
  // ==========================================

  const formatDate = (date?: string) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('vi-VN')
  }

  const formatGender = (gender: string | null) => {
    if (gender === 'Nam') return 'Nam'
    if (gender === 'Nu') return 'Nữ'
    if (gender === 'Khac') return 'Khác'
    return 'Chưa cập nhật'
  }

  const getInitial = (customer: Customer) => {
    return (
      customer.full_name ||
      customer.email ||
      'K'
    ).charAt(0).toUpperCase()
  }

  // ==========================================
  // XEM CHI TIẾT KHÁCH HÀNG
  // ==========================================

  const handleViewDetail = async (customerId: number) => {
    try {
      setDetailLoading(true)
      setShowDetail(true)
      setSelectedCustomer(null)

      const response = await api.get(
        `/users/admin/${customerId}`
      )

      setSelectedCustomer(response.data.data)
    } catch (err: any) {
      console.error('Get customer detail error:', err)

      alert(
        err.response?.data?.message ||
        'Không thể tải thông tin khách hàng!'
      )

      setShowDetail(false)
    } finally {
      setDetailLoading(false)
    }
  }

  // ==========================================
  // MỞ FORM CHỈNH SỬA
  // ==========================================

  const openEditModal = (customer: CustomerDetail) => {
    setForm({
      fullName: customer.full_name || '',
      phone: customer.phone || '',
      gender: customer.gender || '',
    })

    setShowDetail(false)
    setShowEdit(true)
  }

  // ==========================================
  // CẬP NHẬT KHÁCH HÀNG
  // ==========================================

  const handleUpdateCustomer = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    if (!selectedCustomer) return

    if (!form.fullName.trim()) {
      alert('Vui lòng nhập họ tên khách hàng!')
      return
    }

    if (form.fullName.trim().length > 150) {
      alert('Họ tên không được vượt quá 150 ký tự!')
      return
    }

    if (form.phone.trim().length > 20) {
      alert('Số điện thoại không được vượt quá 20 ký tự!')
      return
    }

    try {
      setSaving(true)

      const response = await api.put(
        `/users/admin/${selectedCustomer.user_id}`,
        {
          fullName: form.fullName.trim(),
          phone: form.phone.trim() || null,
          gender: form.gender || null,
        }
      )

      const updated = response.data.data

      setSelectedCustomer((current) =>
        current
          ? {
              ...current,
              ...updated,
            }
          : current
      )

      setShowEdit(false)
      setShowDetail(true)

      await loadCustomers()

      alert('Cập nhật thông tin khách hàng thành công!')
    } catch (err: any) {
      console.error('Update customer error:', err)

      alert(
        err.response?.data?.message ||
        'Không thể cập nhật khách hàng!'
      )
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // KHÓA / MỞ KHÓA TÀI KHOẢN
  // ==========================================

  const handleToggleStatus = async (customer: Customer) => {
    const nextStatus = !customer.is_active

    const confirmed = window.confirm(
      nextStatus
        ? `Bạn có chắc muốn mở khóa tài khoản ${customer.email}?`
        : `Bạn có chắc muốn khóa tài khoản ${customer.email}?`
    )

    if (!confirmed) return

    try {
      const response = await api.patch(
        `/users/admin/${customer.user_id}/status`,
        {
          isActive: nextStatus,
        }
      )

      const updated = response.data.data

      setCustomers((current) =>
        current.map((item) =>
          item.user_id === customer.user_id
            ? {
                ...item,
                is_active: updated.is_active,
              }
            : item
        )
      )

      setSelectedCustomer((current) =>
        current?.user_id === customer.user_id
          ? {
              ...current,
              is_active: updated.is_active,
            }
          : current
      )

      alert(
        nextStatus
          ? 'Mở khóa tài khoản thành công!'
          : 'Khóa tài khoản thành công!'
      )
    } catch (err: any) {
      console.error('Update customer status error:', err)

      alert(
        err.response?.data?.message ||
        'Không thể cập nhật trạng thái tài khoản!'
      )
    }
  }

  // ==========================================
  // THỐNG KÊ
  // ==========================================

  const activeCount = customers.filter(
    (customer) => customer.is_active
  ).length

  const lockedCount = customers.filter(
    (customer) => !customer.is_active
  ).length

  // ==========================================
  // GIAO DIỆN
  // ==========================================

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Quản lý khách hàng
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Quản lý tài khoản và thông tin khách hàng SoleMate AI.
          </p>
        </div>

        <button
          onClick={loadCustomers}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          Làm mới
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Users size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Tổng khách hàng
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {total}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <UserCheck size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Đang hoạt động
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {activeCount}
              </p>

              <p className="text-xs text-slate-400">
                Trong trang hiện tại
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <UserX size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Đã khóa
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {lockedCount}
              </p>

              <p className="text-xs text-slate-400">
                Trong trang hiện tại
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CUSTOMER TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* SEARCH */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              Danh sách khách hàng
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Tìm kiếm và quản lý tài khoản khách hàng.
            </p>
          </div>

          <div className="relative w-full sm:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Tìm tên, email hoặc số điện thoại..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Khách hàng</th>
                <th className="px-5 py-4">Số điện thoại</th>
                <th className="px-5 py-4">Giới tính</th>
                <th className="px-5 py-4">Ngày đăng ký</th>
                <th className="px-5 py-4">Trạng thái</th>
                <th className="px-5 py-4 text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Đang tải danh sách khách hàng...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Không tìm thấy khách hàng nào.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr
                    key={customer.user_id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* CUSTOMER */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">

                        {customer.avatar_url ? (
                          <img
                            src={customer.avatar_url}
                            alt={customer.full_name || 'Khách hàng'}
                            className="h-11 w-11 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                            {getInitial(customer)}
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-slate-800">
                            {customer.full_name || 'Chưa cập nhật'}
                          </p>

                          <p className="text-xs text-slate-500">
                            {customer.email}
                          </p>

                          <p className="text-xs text-slate-400">
                            ID: #{customer.user_id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* PHONE */}
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {customer.phone || 'Chưa cập nhật'}
                    </td>

                    {/* GENDER */}
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatGender(customer.gender)}
                    </td>

                    {/* DATE */}
                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatDate(customer.created_at)}
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-4">
                      {customer.is_active ? (
                        <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
                          Hoạt động
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700">
                          Đã khóa
                        </span>
                      )}
                    </td>

                    {/* ACTIONS */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">

                        <button
                          onClick={() => handleViewDetail(customer.user_id)}
                          title="Xem chi tiết"
                          className="rounded-lg bg-slate-100 p-2 text-slate-600 transition hover:bg-blue-100 hover:text-blue-600"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => handleToggleStatus(customer)}
                          title={
                            customer.is_active
                              ? 'Khóa tài khoản'
                              : 'Mở khóa tài khoản'
                          }
                          className={`rounded-lg p-2 transition ${
                            customer.is_active
                              ? 'bg-red-50 text-red-600 hover:bg-red-100'
                              : 'bg-green-50 text-green-600 hover:bg-green-100'
                          }`}
                        >
                          {customer.is_active ? (
                            <Lock size={17} />
                          ) : (
                            <Unlock size={17} />
                          )}
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">

          <p className="text-sm text-slate-500">
            Tổng cộng <strong>{total}</strong> khách hàng
          </p>

          <div className="flex items-center gap-3">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="text-sm text-slate-600">
              Trang {page} / {totalPages}
            </span>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* ======================================
          MODAL CHI TIẾT KHÁCH HÀNG
      ====================================== */}

      {showDetail && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowDetail(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold text-slate-800">
                Chi tiết khách hàng
              </h2>

              <button
                onClick={() => setShowDetail(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {detailLoading ? (
              <div className="p-10 text-center text-slate-500">
                Đang tải thông tin khách hàng...
              </div>
            ) : selectedCustomer ? (
              <div className="space-y-5 p-6">

                <div className="flex flex-col items-center text-center">
                  {selectedCustomer.avatar_url ? (
                    <img
                      src={selectedCustomer.avatar_url}
                      alt="Avatar"
                      className="h-20 w-20 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 text-3xl font-bold text-orange-600">
                      {getInitial(selectedCustomer)}
                    </div>
                  )}

                  <h3 className="mt-3 text-lg font-bold text-slate-800">
                    {selectedCustomer.full_name || 'Chưa cập nhật'}
                  </h3>

                  <p className="text-sm text-slate-500">
                    {selectedCustomer.email}
                  </p>

                  <span
                    className={`mt-2 rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedCustomer.is_active
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {selectedCustomer.is_active
                      ? 'Đang hoạt động'
                      : 'Đã khóa'}
                  </span>
                </div>

                <div className="space-y-4 rounded-xl bg-slate-50 p-4">

                  <div className="flex items-center gap-3">
                    <Mail size={18} className="text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-500">Email</p>
                      <p className="text-sm font-medium text-slate-800">
                        {selectedCustomer.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone size={18} className="text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-500">
                        Số điện thoại
                      </p>
                      <p className="text-sm font-medium text-slate-800">
                        {selectedCustomer.phone || 'Chưa cập nhật'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <CalendarDays size={18} className="text-slate-400" />
                    <div>
                      <p className="text-xs text-slate-500">
                        Ngày đăng ký
                      </p>
                      <p className="text-sm font-medium text-slate-800">
                        {formatDate(selectedCustomer.created_at)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Giới tính</p>
                    <p className="text-sm font-medium text-slate-800">
                      {formatGender(selectedCustomer.gender)}
                    </p>
                  </div>

                  <div className="border-t border-slate-200 pt-4">
                    <div className="mb-3 flex items-center gap-2">
                      <Ruler size={18} className="text-orange-500" />
                      <p className="font-semibold text-slate-800">
                        Thông số bàn chân
                      </p>
                    </div>

                    <p className="text-sm text-slate-600">
                      Chiều dài:{' '}
                      {selectedCustomer.foot_length_cm ?? 'Chưa cập nhật'} cm
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      Chiều rộng:{' '}
                      {selectedCustomer.foot_width_cm ?? 'Chưa cập nhật'} cm
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                      Size giày:{' '}
                      {selectedCustomer.preferred_size || 'Chưa cập nhật'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">

                  <button
                    onClick={() => openEditModal(selectedCustomer)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                  >
                    <Pencil size={17} />
                    Chỉnh sửa
                  </button>

                  <button
                    onClick={() => handleToggleStatus(selectedCustomer)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition ${
                      selectedCustomer.is_active
                        ? 'bg-red-500 hover:bg-red-600'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    {selectedCustomer.is_active ? (
                      <>
                        <Lock size={17} />
                        Khóa tài khoản
                      </>
                    ) : (
                      <>
                        <Unlock size={17} />
                        Mở khóa tài khoản
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* ======================================
          MODAL CHỈNH SỬA KHÁCH HÀNG
      ====================================== */}

      {showEdit && selectedCustomer && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowEdit(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Chỉnh sửa khách hàng
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  ID khách hàng: #{selectedCustomer.user_id}
                </p>
              </div>

              <button
                onClick={() => setShowEdit(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleUpdateCustomer}
              className="space-y-5 p-6"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Họ và tên
                </label>

                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      fullName: e.target.value,
                    })
                  }
                  maxLength={150}
                  required
                  placeholder="Nhập họ tên khách hàng"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email
                </label>

                <input
                  type="email"
                  value={selectedCustomer.email}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Email không thể thay đổi tại chức năng này.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Số điện thoại
                </label>

                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      phone: e.target.value,
                    })
                  }
                  maxLength={20}
                  placeholder="Nhập số điện thoại"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Giới tính
                </label>

                <select
                  value={form.gender}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      gender: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                >
                  <option value="">Chưa cập nhật</option>
                  <option value="Nam">Nam</option>
                  <option value="Nu">Nữ</option>
                  <option value="Khac">Khác</option>
                </select>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setShowEdit(false)}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                  <Save size={17} />
                  {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default AdminCustomersPage
