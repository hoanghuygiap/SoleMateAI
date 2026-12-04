
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  RefreshCw,
  CreditCard,
  Banknote,
  Wallet,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  Eye,
  X,
  User,
  Mail,
  Calendar,
  Hash,
  Receipt,
  AlertCircle,
} from 'lucide-react'
import api from '../../services/api'

type Payment = {
  payment_id: number
  order_id: number
  user_id: number
  payment_method: string
  payment_status: string
  amount: number | string
  payment_provider?: string
  transaction_code?: string | null
  paid_at?: string | null
  created_at: string
  full_name?: string
  email?: string
  order_status?: string
}

const statusLabels: Record<string, string> = {
  unpaid: 'Chưa thanh toán',
  pending: 'Đang chờ thanh toán',
  paid: 'Đã thanh toán',
  failed: 'Thất bại',
  refunded: 'Đã hoàn tiền',
}

const statusStyles: Record<string, string> = {
  unpaid: 'bg-slate-100 text-slate-700',
  pending: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  refunded: 'bg-purple-100 text-purple-700',
}

const methodLabels: Record<string, string> = {
  cod: 'Thanh toán khi nhận hàng (COD)',
  bank_transfer: 'Chuyển khoản ngân hàng',
  vnpay: 'VNPay',
  momo: 'MoMo',
}

const formatCurrency = (value: number | string | undefined) =>
  `${Number(value || 0).toLocaleString('vi-VN')} ₫`

const formatDate = (value?: string | null) => {
  if (!value) return '—'

  return new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getErrorMessage = (error: any) =>
  error?.response?.data?.message ||
  error?.message ||
  'Đã xảy ra lỗi. Vui lòng thử lại.'

function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState<number | null>(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')

  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null)

  const [transactionCode, setTransactionCode] = useState('')
  const [confirmingPayment, setConfirmingPayment] =
    useState<Payment | null>(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchPayments = async () => {
    setLoading(true)
    setError('')

    try {
      const response = await api.get('/admin/payments')
      setPayments(response.data.data || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchPayments()
  }, [])

  const filteredPayments = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return payments.filter((payment) => {
      const matchesSearch =
        !keyword ||
        String(payment.payment_id).includes(keyword) ||
        String(payment.order_id).includes(keyword) ||
        (payment.full_name || '').toLowerCase().includes(keyword) ||
        (payment.email || '').toLowerCase().includes(keyword) ||
        (payment.transaction_code || '').toLowerCase().includes(keyword)

      const matchesStatus =
        statusFilter === 'all' ||
        payment.payment_status === statusFilter

      const matchesMethod =
        methodFilter === 'all' ||
        payment.payment_method === methodFilter

      return matchesSearch && matchesStatus && matchesMethod
    })
  }, [payments, search, statusFilter, methodFilter])

  const statistics = useMemo(() => {
    return {
      total: payments.length,
      paid: payments.filter(
        (item) => item.payment_status === 'paid'
      ).length,
      pending: payments.filter(
        (item) =>
          item.payment_status === 'pending' ||
          item.payment_status === 'unpaid'
      ).length,
      refunded: payments.filter(
        (item) => item.payment_status === 'refunded'
      ).length,
      revenue: payments
        .filter((item) => item.payment_status === 'paid')
        .reduce((sum, item) => sum + Number(item.amount || 0), 0),
    }
  }, [payments])

  const handleConfirmPayment = async () => {
    if (!confirmingPayment) return

    setProcessingId(confirmingPayment.payment_id)
    setError('')
    setSuccess('')

    try {
      const response = await api.post(
        `/payments/${confirmingPayment.payment_id}/confirm`,
        {
          transactionCode: transactionCode.trim() || null,
        }
      )

      setSuccess(
        response.data.message || 'Xác nhận thanh toán thành công.'
      )

      setConfirmingPayment(null)
      setSelectedPayment(null)
      setTransactionCode('')

      await fetchPayments()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setProcessingId(null)
    }
  }

  const handleRefund = async (payment: Payment) => {
    const accepted = window.confirm(
      `Bạn có chắc muốn cập nhật thanh toán #${payment.payment_id} thành đã hoàn tiền?`
    )

    if (!accepted) return

    setProcessingId(payment.payment_id)
    setError('')
    setSuccess('')

    try {
      const response = await api.post(
        `/payments/${payment.payment_id}/refund`
      )

      setSuccess(
        response.data.message || 'Cập nhật hoàn tiền thành công.'
      )

      setSelectedPayment(null)
      await fetchPayments()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setProcessingId(null)
    }
  }

  const statCards = [
    {
      title: 'Tổng giao dịch',
      value: statistics.total,
      icon: Receipt,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Đã thanh toán',
      value: statistics.paid,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Chờ thanh toán',
      value: statistics.pending,
      icon: Clock,
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      title: 'Đã hoàn tiền',
      value: statistics.refunded,
      icon: RotateCcw,
      color: 'bg-purple-100 text-purple-600',
    },
  ]

  return (
    <div className="space-y-6">
      {/* TIÊU ĐỀ */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Quản lý thanh toán
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Theo dõi giao dịch, xác nhận thanh toán và xử lý hoàn tiền.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPayments}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          Làm mới
        </button>
      </div>

      {/* THÔNG BÁO */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-start gap-2">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>

          <button type="button" onClick={() => setError('')}>
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <div className="flex items-start gap-2">
            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>

          <button type="button" onClick={() => setSuccess('')}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* THỐNG KÊ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon size={22} />
              </div>

              <p className="mt-4 text-sm text-slate-500">
                {item.title}
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-800">
                {item.value.toLocaleString('vi-VN')}
              </p>
            </div>
          )
        })}
      </div>

      {/* DOANH THU */}
      <div className="flex items-center gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
          <CreditCard size={24} />
        </div>

        <div>
          <p className="text-sm font-medium text-orange-700">
            Tổng tiền giao dịch đã thanh toán
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-800">
            {formatCurrency(statistics.revenue)}
          </p>
        </div>
      </div>

      {/* DANH SÁCH GIAO DỊCH */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-slate-800">
              Danh sách giao dịch
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Tìm kiếm, lọc và quản lý các giao dịch thanh toán.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
              <Search size={18} className="shrink-0 text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Mã giao dịch, mã đơn, khách hàng..."
                className="w-full min-w-0 py-2.5 text-sm outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="unpaid">Chưa thanh toán</option>
              <option value="pending">Đang chờ thanh toán</option>
              <option value="paid">Đã thanh toán</option>
              <option value="failed">Thất bại</option>
              <option value="refunded">Đã hoàn tiền</option>
            </select>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            >
              <option value="all">Tất cả phương thức</option>
              <option value="cod">COD</option>
              <option value="bank_transfer">Chuyển khoản</option>
              <option value="vnpay">VNPay</option>
              <option value="momo">MoMo</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Mã giao dịch</th>
                <th className="px-5 py-4">Mã đơn hàng</th>
                <th className="px-5 py-4">Khách hàng</th>
                <th className="px-5 py-4">Phương thức</th>
                <th className="px-5 py-4">Số tiền</th>
                <th className="px-5 py-4">Trạng thái</th>
                <th className="px-5 py-4">Ngày tạo</th>
                <th className="px-5 py-4 text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-16 text-center text-slate-500"
                  >
                    <RefreshCw
                      size={25}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Đang tải giao dịch...
                  </td>
                </tr>
              ) : filteredPayments.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-16 text-center text-slate-500"
                  >
                    <CreditCard
                      size={35}
                      className="mx-auto mb-2 text-slate-300"
                    />
                    Không tìm thấy giao dịch nào.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((payment) => (
                  <tr
                    key={payment.payment_id}
                    className="border-t border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-bold text-orange-600">
                      #{payment.payment_id}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-700">
                      #{payment.order_id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {payment.full_name || 'Khách hàng'}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {payment.email || '—'}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {methodLabels[payment.payment_method] ||
                        payment.payment_method}
                    </td>

                    <td className="px-5 py-4 font-bold text-slate-800">
                      {formatCurrency(payment.amount)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[payment.payment_status] ||
                          'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {statusLabels[payment.payment_status] ||
                          payment.payment_status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {formatDate(payment.created_at)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title="Xem chi tiết"
                          onClick={() => setSelectedPayment(payment)}
                          className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                        >
                          <Eye size={17} />
                        </button>

                        {(payment.payment_status === 'pending' ||
                          payment.payment_status === 'unpaid') && (
                          <button
                            type="button"
                            disabled={processingId === payment.payment_id}
                            onClick={() => {
                              setConfirmingPayment(payment)
                              setTransactionCode('')
                            }}
                            title="Xác nhận thanh toán"
                            className="rounded-lg bg-green-50 p-2 text-green-600 hover:bg-green-100 disabled:opacity-50"
                          >
                            <CheckCircle2 size={17} />
                          </button>
                        )}

                        {payment.payment_status === 'paid' && (
                          <button
                            type="button"
                            disabled={processingId === payment.payment_id}
                            onClick={() => handleRefund(payment)}
                            title="Hoàn tiền"
                            className="rounded-lg bg-purple-50 p-2 text-purple-600 hover:bg-purple-100 disabled:opacity-50"
                          >
                            <RotateCcw size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
          Hiển thị {filteredPayments.length} / {payments.length} giao dịch
        </div>
      </section>

      {/* MODAL XÁC NHẬN THANH TOÁN */}
      {confirmingPayment && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                Xác nhận thanh toán
              </h2>

              <button
                type="button"
                onClick={() => setConfirmingPayment(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
              <p>
                Mã giao dịch:{' '}
                <strong>#{confirmingPayment.payment_id}</strong>
              </p>

              <p>
                Mã đơn hàng:{' '}
                <strong>#{confirmingPayment.order_id}</strong>
              </p>

              <p>
                Số tiền:{' '}
                <strong className="text-orange-600">
                  {formatCurrency(confirmingPayment.amount)}
                </strong>
              </p>
            </div>

            <label className="mt-5 block text-sm font-semibold text-slate-700">
              Mã giao dịch ngân hàng (không bắt buộc)
            </label>

            <input
              type="text"
              value={transactionCode}
              onChange={(e) => setTransactionCode(e.target.value)}
              placeholder="Nhập mã giao dịch nếu có..."
              className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
            />

            <p className="mt-2 text-xs text-slate-400">
              Chỉ xác nhận sau khi đã kiểm tra tiền thực tế nhận được.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmingPayment(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>

              <button
                type="button"
                disabled={processingId === confirmingPayment.payment_id}
                onClick={handleConfirmPayment}
                className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
              >
                {processingId === confirmingPayment.payment_id
                  ? 'Đang xử lý...'
                  : 'Xác nhận đã nhận tiền'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CHI TIẾT */}
      {selectedPayment && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Chi tiết thanh toán #{selectedPayment.payment_id}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Giao dịch đơn hàng #{selectedPayment.order_id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="rounded-xl bg-orange-50 p-5 text-center">
                <p className="text-sm text-orange-700">
                  Số tiền thanh toán
                </p>

                <p className="mt-2 text-3xl font-bold text-orange-600">
                  {formatCurrency(selectedPayment.amount)}
                </p>

                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                    statusStyles[selectedPayment.payment_status] ||
                    'bg-slate-100 text-slate-600'
                  }`}
                >
                  {statusLabels[selectedPayment.payment_status] ||
                    selectedPayment.payment_status}
                </span>
              </div>

              <div>
                <h3 className="mb-3 font-bold text-slate-800">
                  Thông tin khách hàng
                </h3>

                <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                  <p className="flex items-center gap-2 text-slate-700">
                    <User size={16} className="text-slate-400" />
                    {selectedPayment.full_name || '—'}
                  </p>

                  <p className="flex items-center gap-2 text-slate-700">
                    <Mail size={16} className="text-slate-400" />
                    {selectedPayment.email || '—'}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-3 font-bold text-slate-800">
                  Thông tin giao dịch
                </h3>

                <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">
                      Mã thanh toán
                    </span>
                    <strong>#{selectedPayment.payment_id}</strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Mã đơn hàng</span>
                    <strong>#{selectedPayment.order_id}</strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Phương thức</span>
                    <strong className="text-right">
                      {methodLabels[selectedPayment.payment_method] ||
                        selectedPayment.payment_method}
                    </strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Nhà cung cấp</span>
                    <strong>
                      {selectedPayment.payment_provider || '—'}
                    </strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">
                      Mã giao dịch ngân hàng
                    </span>
                    <strong className="break-all text-right">
                      {selectedPayment.transaction_code || '—'}
                    </strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Trạng thái đơn</span>
                    <strong>
                      {selectedPayment.order_status || '—'}
                    </strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Ngày tạo</span>
                    <strong className="text-right">
                      {formatDate(selectedPayment.created_at)}
                    </strong>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">
                      Ngày thanh toán
                    </span>
                    <strong className="text-right">
                      {formatDate(selectedPayment.paid_at)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                {(selectedPayment.payment_status === 'pending' ||
                  selectedPayment.payment_status === 'unpaid') && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmingPayment(selectedPayment)
                      setSelectedPayment(null)
                      setTransactionCode('')
                    }}
                    className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700"
                  >
                    Xác nhận thanh toán
                  </button>
                )}

                {selectedPayment.payment_status === 'paid' && (
                  <button
                    type="button"
                    onClick={() => handleRefund(selectedPayment)}
                    className="rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
                  >
                    Hoàn tiền
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedPayment(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPaymentsPage
