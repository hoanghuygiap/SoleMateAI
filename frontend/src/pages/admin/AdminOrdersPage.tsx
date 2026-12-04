
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  RefreshCw,
  ShoppingCart,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  Eye,
  X,
  DollarSign,
  Package,
  User,
  MapPin,
  Phone,
  Mail,
  FileText,
  Tag,
  Hash,
} from 'lucide-react'

import api from '../../services/api'

// =====================================================
// TYPES
// =====================================================

type OrderItem = {
  order_item_id: number
  product_id: number
  variant_id: number
  product_name: string
  brand?: string
  size?: string
  color?: string
  sku?: string
  quantity: number
  unit_price: number | string
  subtotal: number | string
}

type Order = {
  order_id: number
  user_id: number
  full_name: string
  email: string
  total_amount: number | string
  shipping_fee: number | string
  discount_amount: number | string
  total_items: number
  status: string
  recipient_name: string
  recipient_phone: string
  shipping_address: string
  note?: string
  created_at: string
  updated_at?: string
  items?: OrderItem[]
}

type OrderStatistics = {
  total_orders: number
  pending_orders: number
  confirmed_orders: number
  shipping_orders: number
  completed_orders: number
  cancelled_orders: number
  completed_revenue: number | string
}

// =====================================================
// CONSTANTS
// =====================================================

const statusLabels: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
}

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  shipping: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

// =====================================================
// HELPERS
// =====================================================

const formatCurrency = (
  value: number | string | undefined
) => {
  return Number(value || 0).toLocaleString('vi-VN') + 'đ'
}

const formatDate = (value: string) => {
  if (!value) return '—'

  return new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const getErrorMessage = (error: any) => {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'Đã xảy ra lỗi. Vui lòng thử lại.'
  )
}

// =====================================================
// COMPONENT
// =====================================================

function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [statistics, setStatistics] =
    useState<OrderStatistics | null>(null)

  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)

  const [updatingId, setUpdatingId] = useState<number | null>(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // =====================================================
  // LẤY DANH SÁCH ĐƠN HÀNG VÀ THỐNG KÊ
  // =====================================================

  const fetchData = async () => {
    setLoading(true)
    setError('')

    try {
      const params =
        statusFilter !== 'all'
          ? { status: statusFilter }
          : {}

      const [ordersResponse, statisticsResponse] =
        await Promise.all([
          api.get('/admin/orders', { params }),
          api.get('/admin/orders/statistics'),
        ])

      setOrders(ordersResponse.data.data || [])
      setStatistics(statisticsResponse.data.data || null)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [statusFilter])

  // =====================================================
  // TÌM KIẾM ĐƠN HÀNG
  // =====================================================

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    if (!keyword) return orders

    return orders.filter((order) => {
      return (
        String(order.order_id).includes(keyword) ||
        (order.full_name || '').toLowerCase().includes(keyword) ||
        (order.email || '').toLowerCase().includes(keyword) ||
        (order.recipient_name || '').toLowerCase().includes(keyword)
      )
    })
  }, [orders, search])

  // =====================================================
  // LẤY CHI TIẾT ĐƠN HÀNG
  // =====================================================

  const handleViewDetail = async (orderId: number) => {
    setDetailLoading(true)
    setError('')
    setSelectedOrder(null)

    try {
      const response = await api.get(
        `/admin/orders/${orderId}`
      )

      setSelectedOrder(response.data.data)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setDetailLoading(false)
    }
  }

  // =====================================================
  // XÁC ĐỊNH TRẠNG THÁI TIẾP THEO
  // =====================================================

  const getNextStatus = (status: string) => {
    const transitions: Record<string, string> = {
      pending: 'confirmed',
      confirmed: 'shipping',
      shipping: 'completed',
    }

    return transitions[status] || null
  }

  // =====================================================
  // CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG
  // =====================================================

  const handleUpdateStatus = async (
    order: Order,
    newStatus: string
  ) => {
    const message =
      newStatus === 'cancelled'
        ? `Bạn có chắc muốn hủy đơn hàng #${order.order_id}? Tồn kho sản phẩm sẽ được hoàn lại.`
        : `Bạn có chắc muốn chuyển đơn hàng #${order.order_id} sang "${statusLabels[newStatus]}"?`

    if (!window.confirm(message)) return

    setUpdatingId(order.order_id)
    setError('')
    setSuccess('')

    try {
      await api.put(
        `/admin/orders/${order.order_id}/status`,
        {
          status: newStatus,
        }
      )

      setSuccess(
        `Đã cập nhật đơn hàng #${order.order_id} thành công.`
      )

      setSelectedOrder(null)

      await fetchData()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setUpdatingId(null)
    }
  }

  // =====================================================
  // THỐNG KÊ
  // =====================================================

  const statsCards = [
    {
      title: 'Tổng đơn hàng',
      value: statistics?.total_orders ?? 0,
      icon: ShoppingCart,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Chờ xác nhận',
      value: statistics?.pending_orders ?? 0,
      icon: Clock,
      color: 'bg-yellow-100 text-yellow-600',
    },
    {
      title: 'Đang giao',
      value: statistics?.shipping_orders ?? 0,
      icon: Truck,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      title: 'Hoàn thành',
      value: statistics?.completed_orders ?? 0,
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Đã hủy',
      value: statistics?.cancelled_orders ?? 0,
      icon: XCircle,
      color: 'bg-red-100 text-red-600',
    },
  ]

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="space-y-6">

      {/* TIÊU ĐỀ */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Quản lý đơn hàng
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Theo dõi và xử lý đơn hàng của khách hàng.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchData}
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
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError('')}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess('')}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* THỐNG KÊ */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statsCards.map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={21} />
                </div>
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
          <DollarSign size={25} />
        </div>

        <div>
          <p className="text-sm font-medium text-orange-700">
            Tổng doanh thu từ đơn hoàn thành
          </p>

          <p className="mt-1 text-2xl font-bold text-slate-800">
            {formatCurrency(statistics?.completed_revenue)}
          </p>
        </div>
      </div>

      {/* BẢNG ĐƠN HÀNG */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* BỘ LỌC */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-slate-800">
              Danh sách đơn hàng
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Tìm kiếm và quản lý đơn hàng.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
              <Search size={18} className="text-slate-400" />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã đơn, khách hàng..."
                className="w-full min-w-0 py-2.5 text-sm outline-none sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="pending">Chờ xác nhận</option>
              <option value="confirmed">Đã xác nhận</option>
              <option value="shipping">Đang giao</option>
              <option value="completed">Hoàn thành</option>
              <option value="cancelled">Đã hủy</option>
            </select>
          </div>
        </div>

        {/* BẢNG DỮ LIỆU */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Mã đơn</th>
                <th className="px-5 py-4">Khách hàng</th>
                <th className="px-5 py-4">Ngày đặt</th>
                <th className="px-5 py-4">Số sản phẩm</th>
                <th className="px-5 py-4">Tổng tiền</th>
                <th className="px-5 py-4">Trạng thái</th>
                <th className="px-5 py-4 text-center">
                  Thao tác
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-16 text-center text-slate-500"
                  >
                    <RefreshCw
                      size={25}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Đang tải đơn hàng...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-16 text-center text-slate-500"
                  >
                    <Package
                      size={35}
                      className="mx-auto mb-2 text-slate-300"
                    />
                    Không tìm thấy đơn hàng nào.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const nextStatus = getNextStatus(order.status)

                  return (
                    <tr
                      key={order.order_id}
                      className="border-t border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-bold text-orange-600">
                        #{order.order_id}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {order.full_name ||
                            order.recipient_name ||
                            'Khách hàng'}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {order.email}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {formatDate(order.created_at)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {order.total_items || 0}
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-800">
                        {formatCurrency(order.total_amount)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[order.status] ||
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {statusLabels[order.status] || order.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">

                          {/* XEM CHI TIẾT */}
                          <button
                            type="button"
                            title="Xem chi tiết đơn hàng"
                            disabled={detailLoading}
                            onClick={() =>
                              handleViewDetail(order.order_id)
                            }
                            className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 disabled:opacity-50"
                          >
                            <Eye size={17} />
                          </button>

                          {/* TRẠNG THÁI TIẾP THEO */}
                          {nextStatus && (
                            <button
                              type="button"
                              disabled={
                                updatingId === order.order_id
                              }
                              onClick={() =>
                                handleUpdateStatus(order, nextStatus)
                              }
                              className="whitespace-nowrap rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                            >
                              {updatingId === order.order_id
                                ? 'Đang xử lý'
                                : statusLabels[nextStatus]}
                            </button>
                          )}

                          {/* HỦY ĐƠN */}
                          {(order.status === 'pending' ||
                            order.status === 'confirmed') && (
                            <button
                              type="button"
                              disabled={
                                updatingId === order.order_id
                              }
                              onClick={() =>
                                handleUpdateStatus(order, 'cancelled')
                              }
                              className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                              title="Hủy đơn"
                            >
                              <XCircle size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-sm text-slate-500">
          Hiển thị {filteredOrders.length} / {orders.length} đơn hàng
        </div>
      </div>

      {/* =================================================
          MODAL CHI TIẾT ĐƠN HÀNG
      ================================================= */}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Chi tiết đơn hàng #{selectedOrder.order_id}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Đặt lúc {formatDate(selectedOrder.created_at)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-6 p-5">

              {/* THÔNG TIN KHÁCH HÀNG */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                  <User size={18} className="text-orange-500" />
                  Thông tin khách hàng
                </h3>

                <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                  <p className="font-semibold text-slate-800">
                    {selectedOrder.full_name || '—'}
                  </p>

                  <p className="flex items-center gap-2 text-slate-600">
                    <Mail size={16} />
                    {selectedOrder.email || '—'}
                  </p>
                </div>
              </div>

              {/* THÔNG TIN GIAO HÀNG */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                  <MapPin size={18} className="text-orange-500" />
                  Thông tin giao hàng
                </h3>

                <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                  <p className="font-semibold text-slate-800">
                    {selectedOrder.recipient_name || '—'}
                  </p>

                  <p className="flex items-center gap-2 text-slate-600">
                    <Phone size={16} />
                    {selectedOrder.recipient_phone || '—'}
                  </p>

                  <p className="text-slate-600">
                    {selectedOrder.shipping_address ||
                      'Chưa có địa chỉ'}
                  </p>
                </div>
              </div>

              {/* DANH SÁCH SẢN PHẨM */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 font-bold text-slate-800">
                    <Package
                      size={18}
                      className="text-orange-500"
                    />
                    Sản phẩm đã đặt
                  </h3>

                  <span className="text-xs text-slate-500">
                    {selectedOrder.items?.length || 0} dòng sản phẩm
                  </span>
                </div>

                {selectedOrder.items &&
                selectedOrder.items.length > 0 ? (
                  <div className="overflow-hidden rounded-xl border border-slate-200">
                    <div className="divide-y divide-slate-100">
                      {selectedOrder.items.map((item) => (
                        <div
                          key={item.order_item_id}
                          className="p-4 transition hover:bg-slate-50"
                        >
                          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">

                            {/* THÔNG TIN SẢN PHẨM */}
                            <div className="flex min-w-0 gap-3">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                                <Package size={23} />
                              </div>

                              <div className="min-w-0">
                                <p className="font-semibold text-slate-800">
                                  {item.product_name}
                                </p>

                                {item.brand && (
                                  <p className="mt-1 text-xs text-slate-500">
                                    Thương hiệu: {item.brand}
                                  </p>
                                )}

                                <div className="mt-2 flex flex-wrap gap-2">
                                  {item.size && (
                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                                      Size: {item.size}
                                    </span>
                                  )}

                                  {item.color && (
                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                                      Màu: {item.color}
                                    </span>
                                  )}
                                </div>

                                {item.sku && (
                                  <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                                    <Hash size={12} />
                                    SKU: {item.sku}
                                  </p>
                                )}

                                <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                                  <Tag size={13} />
                                  Biến thể ID: {item.variant_id}
                                </p>
                              </div>
                            </div>

                            {/* GIÁ VÀ SỐ LƯỢNG */}
                            <div className="shrink-0 sm:text-right">
                              <p className="text-xs text-slate-500">
                                Đơn giá
                              </p>

                              <p className="mt-1 font-medium text-slate-700">
                                {formatCurrency(item.unit_price)}
                              </p>

                              <p className="mt-2 text-xs text-slate-500">
                                Số lượng: {item.quantity}
                              </p>

                              <p className="mt-2 font-bold text-orange-600">
                                {formatCurrency(item.subtotal)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                    <Package
                      size={32}
                      className="mx-auto text-slate-300"
                    />

                    <p className="mt-2 text-sm text-slate-500">
                      Đơn hàng chưa có thông tin sản phẩm.
                    </p>
                  </div>
                )}
              </div>

              {/* TỔNG TIỀN */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                  <FileText
                    size={18}
                    className="text-orange-500"
                  />
                  Tổng kết đơn hàng
                </h3>

                <div className="space-y-3 rounded-xl bg-slate-50 p-4 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">
                      Tổng số lượng sản phẩm
                    </span>

                    <span className="font-semibold text-slate-800">
                      {selectedOrder.items?.reduce(
                        (sum, item) => sum + Number(item.quantity || 0),
                        0
                      ) ?? selectedOrder.total_items ?? 0}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">
                      Phí vận chuyển
                    </span>

                    <span className="font-semibold text-slate-800">
                      {formatCurrency(selectedOrder.shipping_fee)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">
                      Giảm giá
                    </span>

                    <span className="font-semibold text-slate-800">
                      {formatCurrency(selectedOrder.discount_amount)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 border-t border-slate-200 pt-3">
                    <span className="font-bold text-slate-800">
                      Tổng thanh toán
                    </span>

                    <span className="text-xl font-bold text-orange-600">
                      {formatCurrency(selectedOrder.total_amount)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">
                      Trạng thái đơn hàng
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        statusStyles[selectedOrder.status] ||
                        'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {statusLabels[selectedOrder.status] ||
                        selectedOrder.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* GHI CHÚ */}
              {selectedOrder.note && (
                <div>
                  <h3 className="mb-2 font-bold text-slate-800">
                    Ghi chú của khách hàng
                  </h3>

                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                    {selectedOrder.note}
                  </p>
                </div>
              )}

              {/* CẬP NHẬT TRẠNG THÁI */}
              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                {getNextStatus(selectedOrder.status) && (
                  <button
                    type="button"
                    disabled={
                      updatingId === selectedOrder.order_id
                    }
                    onClick={() =>
                      handleUpdateStatus(
                        selectedOrder,
                        getNextStatus(selectedOrder.status)!
                      )
                    }
                    className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                  >
                    {statusLabels[
                      getNextStatus(selectedOrder.status)!
                    ]}
                  </button>
                )}

                {(selectedOrder.status === 'pending' ||
                  selectedOrder.status === 'confirmed') && (
                  <button
                    type="button"
                    disabled={
                      updatingId === selectedOrder.order_id
                    }
                    onClick={() =>
                      handleUpdateStatus(
                        selectedOrder,
                        'cancelled'
                      )
                    }
                    className="rounded-xl bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    Hủy đơn hàng
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LOADING CHI TIẾT */}
      {detailLoading && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/30">
          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 shadow-xl">
            <RefreshCw
              size={21}
              className="animate-spin text-orange-500"
            />
            <span className="text-sm font-semibold text-slate-700">
              Đang tải chi tiết đơn hàng...
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminOrdersPage
