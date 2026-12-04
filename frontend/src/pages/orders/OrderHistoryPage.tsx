
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Package,
  ShoppingBag,
  Eye,
  XCircle,
  RefreshCw,
  CalendarDays,
} from 'lucide-react'
import api from '../../services/api'

type Order = {
  order_id: number
  total_amount: number | string
  shipping_fee: number | string
  status: string
  total_items: number
  recipient_name?: string
  shipping_address?: string
  created_at: string
}

type OrderItem = {
  order_item_id: number
  product_name: string
  brand?: string
  size: string | number
  color: string
  quantity: number
  unit_price: number | string
  subtotal: number | string
}

type OrderDetail = Order & {
  items: OrderItem[]
}

const statusConfig: Record<string, { label: string; className: string }> = {
  pending: {
    label: 'Chờ xác nhận',
    className: 'bg-yellow-100 text-yellow-700',
  },
  confirmed: {
    label: 'Đã xác nhận',
    className: 'bg-blue-100 text-blue-700',
  },
  shipping: {
    label: 'Đang giao hàng',
    className: 'bg-purple-100 text-purple-700',
  },
  completed: {
    label: 'Hoàn thành',
    className: 'bg-green-100 text-green-700',
  },
  cancelled: {
    label: 'Đã hủy',
    className: 'bg-red-100 text-red-700',
  },
}

function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedOrder, setSelectedOrder] =
    useState<OrderDetail | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [processingId, setProcessingId] = useState<number | null>(null)

  const formatPrice = (price: number | string) =>
    Number(price || 0).toLocaleString('vi-VN') + 'đ'

  const formatDate = (date: string) => {
    if (!date) return 'Chưa có thông tin'

    return new Date(date).toLocaleString('vi-VN')
  }

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/orders')
      setOrders(response.data?.data || [])
    } catch (err: any) {
      console.error('Lỗi lấy lịch sử đơn hàng:', err)

      setError(
        err.response?.data?.message ||
        'Không thể tải lịch sử đơn hàng.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [fetchOrders])

  const handleViewDetail = async (orderId: number) => {
    try {
      setDetailLoading(true)

      const response = await api.get(`/orders/${orderId}`)

      setSelectedOrder(response.data.data)
    } catch (err) {
      console.error('Lỗi lấy chi tiết đơn hàng:', err)
      alert('Không thể tải chi tiết đơn hàng.')
    } finally {
      setDetailLoading(false)
    }
  }

  const handleCancelOrder = async (orderId: number) => {
    const confirmed = window.confirm(
      `Bạn có chắc chắn muốn hủy đơn hàng #${orderId} không?`
    )

    if (!confirmed) return

    try {
      setProcessingId(orderId)

      await api.put(`/orders/${orderId}/cancel`)

      alert('Hủy đơn hàng thành công!')

      if (selectedOrder?.order_id === orderId) {
        setSelectedOrder(null)
      }

      await fetchOrders()
    } catch (err: any) {
      console.error('Lỗi hủy đơn hàng:', err)

      alert(
        err.response?.data?.message ||
        'Không thể hủy đơn hàng. Vui lòng thử lại.'
      )
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F7F3]">
      <div className="max-w-6xl mx-auto px-5 py-12">

        <div className="mb-9">
          <span className="text-blue-600 font-bold text-sm">
            SOLEMATE AI / ĐƠN HÀNG
          </span>

          <h1 className="text-4xl font-black mt-3">
            Lịch sử đơn hàng
          </h1>

          <p className="text-gray-500 mt-3">
            Theo dõi và quản lý những đơn hàng bạn đã đặt.
          </p>
        </div>

        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-500">
                Bạn có <strong className="text-blue-600">{orders.length}</strong> đơn hàng
          </p>

          <button
            type="button"
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center gap-2 text-blue-600 font-semibold hover:text-blue-700"
          >
            <RefreshCw size={17} />
            Làm mới
          </button>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center">
            <p className="text-gray-500">
              Đang tải đơn hàng...
            </p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-3xl p-10 text-center">
            <p className="text-red-500">{error}</p>

            <button
              onClick={fetchOrders}
              className="mt-5 bg-blue-600 text-white px-6 py-3 rounded-xl font-bold"
            >
              Thử lại
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center">
            <ShoppingBag
              size={60}
              className="mx-auto text-gray-300"
            />

            <h2 className="text-2xl font-bold mt-5">
              Bạn chưa có đơn hàng nào
            </h2>

            <p className="text-gray-500 mt-3">
              Hãy chọn một đôi giày yêu thích và bắt đầu mua sắm.
            </p>

            <Link
              to="/products"
              className="inline-block bg-blue-600 text-white px-7 py-4 rounded-xl font-bold mt-7"
            >
              Khám phá sản phẩm
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const status =
                statusConfig[order.status] || {
                  label: order.status,
                  className: 'bg-gray-100 text-gray-700',
                }

              return (
                <div
                  key={order.order_id}
                  className="bg-white rounded-3xl p-6 shadow-sm"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                    <div>
                      <p className="font-black text-lg">
                        Đơn hàng #{order.order_id}
                      </p>

                      <p className="flex items-center gap-2 text-sm text-gray-500 mt-2">
                        <CalendarDays size={16} />
                        {formatDate(order.created_at)}
                      </p>

                      <p className="text-sm text-gray-500 mt-2">
                        {order.total_items || 0} sản phẩm
                      </p>
                    </div>

                    <div className="flex flex-col md:items-end gap-3">
                      <span
                        className={`inline-flex w-fit px-3 py-2 rounded-full text-xs font-bold ${status.className}`}
                      >
                        {status.label}
                      </span>

                      <p className="text-xl font-black text-blue-600">
                        {formatPrice(order.total_amount)}
                      </p>
                    </div>
                  </div>

                  <div className="border-t mt-5 pt-5 flex flex-wrap gap-3">

                    <button
                      type="button"
                      onClick={() => handleViewDetail(order.order_id)}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-gray-200 font-semibold hover:border-blue-600 hover:text-blue-600"
                    >
                      <Eye size={17} />
                      Xem chi tiết
                    </button>

                    {['pending', 'confirmed'].includes(order.status) && (
                      <button
                        type="button"
                        disabled={processingId === order.order_id}
                        onClick={() => handleCancelOrder(order.order_id)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-red-50 text-red-600 font-semibold hover:bg-red-100 disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        {processingId === order.order_id
                          ? 'Đang hủy...'
                          : 'Hủy đơn hàng'}
                      </button>
                    )}

                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* MODAL CHI TIẾT ĐƠN HÀNG */}
        {(selectedOrder || detailLoading) && (
          <div
            className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-4"
            onClick={() => setSelectedOrder(null)}
          >
            <div
              className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black">
                  Chi tiết đơn hàng
                </h2>

                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="text-gray-400 hover:text-red-500"
                  aria-label="Đóng"
                >
                  <XCircle size={24} />
                </button>
              </div>

              {detailLoading ? (
                <p className="text-gray-500">
                  Đang tải chi tiết...
                </p>
              ) : selectedOrder ? (
                <>
                  <p className="font-bold text-blue-600 mb-4">
                    Đơn hàng #{selectedOrder.order_id}
                  </p>

                  <div className="bg-gray-50 rounded-2xl p-5 mb-6">
                    <p className="font-bold mb-2">
                      Thông tin giao hàng
                    </p>

                    <p className="text-sm text-gray-600">
                      {selectedOrder.recipient_name}
                    </p>

                    <p className="text-sm text-gray-600 mt-1">
                      {selectedOrder.shipping_address}
                    </p>
                  </div>

                  <h3 className="font-bold mb-4">
                    Sản phẩm
                  </h3>

                  <div className="space-y-4">
                    {selectedOrder.items?.map((item) => (
                      <div
                        key={item.order_item_id}
                        className="flex justify-between gap-4 border-b pb-4"
                      >
                        <div>
                          <p className="font-semibold">
                            {item.product_name}
                          </p>

                          <p className="text-sm text-gray-500 mt-1">
                            Size: {item.size} · Màu: {item.color}
                          </p>

                          <p className="text-sm text-gray-500 mt-1">
                            Số lượng: {item.quantity}
                          </p>
                        </div>

                        <p className="font-bold text-blue-600 whitespace-nowrap">
                          {formatPrice(item.subtotal)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t mt-5 pt-5 flex justify-between font-black text-lg">
                    <span>Tổng thanh toán</span>

                    <span className="text-blue-600">
                      {formatPrice(selectedOrder.total_amount)}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default OrderHistoryPage
