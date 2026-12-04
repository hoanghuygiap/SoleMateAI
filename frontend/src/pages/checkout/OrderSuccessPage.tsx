
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  CheckCircle,
  ShoppingBag,
  Package,
  MapPin,
  ClipboardList,
} from 'lucide-react'
import api from '../../services/api'

type OrderItem = {
  product_id: number
  product_name: string
  brand?: string
  variant_id: number
  size: string | number
  color: string
  quantity: number
  unit_price: number | string
  subtotal: number | string
}

type Order = {
  order_id: number
  total_amount: number | string
  shipping_fee?: number | string
  discount_amount?: number | string
  status: string
  recipient_name?: string
  recipient_phone?: string
  shipping_address?: string
  note?: string
  created_at?: string
  items?: OrderItem[]
}

function OrderSuccessPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const [order, setOrder] = useState<Order | null>(
    location.state?.order || null
  )

  const [loading, setLoading] = useState(false)

  const formatPrice = (price: number | string) =>
    Number(price || 0).toLocaleString('vi-VN') + 'đ'

  useEffect(() => {
    const loadOrder = async () => {
      let currentOrder: Order | null = order

      // Lấy đơn hàng từ localStorage nếu không có dữ liệu từ navigate
      if (!currentOrder) {
        try {
          const savedOrder = localStorage.getItem(
            'solemate_last_order'
          )

          currentOrder = savedOrder
            ? JSON.parse(savedOrder)
            : null
        } catch {
          currentOrder = null
        }
      }

      if (!currentOrder?.order_id) {
        navigate('/orders', { replace: true })
        return
      }

      setOrder(currentOrder)

      // Lấy chi tiết mới nhất từ PostgreSQL
      try {
        setLoading(true)

        const response = await api.get(
          `/orders/${currentOrder.order_id}`
        )

        if (response.data?.success) {
          setOrder(response.data.data)
        }
      } catch (error) {
        console.error('Lỗi lấy chi tiết đơn hàng:', error)
      } finally {
        setLoading(false)
      }
    }

    loadOrder()
  }, [])

  const statusLabels: Record<string, string> = {
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    shipping: 'Đang giao hàng',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#F8F7F3] flex items-center justify-center px-5">
        <div className="bg-white rounded-3xl p-10 text-center">
          <h1 className="text-2xl font-black">
            Đang tải thông tin đơn hàng...
          </h1>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8F7F3] flex items-center justify-center px-5 py-12">
      <div className="max-w-2xl w-full bg-white rounded-3xl p-8 md:p-10 shadow-sm">

        <div className="text-center">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={48} />
          </div>

          <h1 className="text-3xl font-black mt-7">
            Đặt hàng thành công!
          </h1>

          <p className="text-gray-500 mt-3">
            Cảm ơn bạn đã mua sắm tại SoleMate AI.
            Đơn hàng của bạn đã được ghi nhận.
          </p>
        </div>

        <div className="bg-gray-50 rounded-2xl p-5 mt-8 space-y-4">

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Mã đơn hàng</span>
            <span className="font-bold text-blue-600">
              #{order.order_id}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Người nhận</span>
            <span className="font-semibold text-right">
              {order.recipient_name || 'Chưa cập nhật'}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Số điện thoại</span>
            <span className="font-semibold">
              {order.recipient_phone || 'Chưa cập nhật'}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Số sản phẩm</span>
            <span className="font-semibold">
              {(order.items || []).reduce(
                (sum, item) => sum + Number(item.quantity || 0),
                0
              )}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Trạng thái</span>
            <span className="text-orange-600 font-bold">
              {statusLabels[order.status] || order.status}
            </span>
          </div>

          <div className="border-t pt-4 flex justify-between gap-3">
            <span className="font-bold">Tổng thanh toán</span>
            <span className="font-black text-blue-600 text-xl">
              {formatPrice(order.total_amount)}
            </span>
          </div>
        </div>

        <div className="mt-7">
          <div className="flex items-center gap-2 font-bold text-lg mb-4">
            <Package className="text-blue-600" />
            Sản phẩm đã đặt
          </div>

          {loading && (
            <p className="text-sm text-gray-400 mb-3">
              Đang cập nhật thông tin...
            </p>
          )}

          {(order.items || []).length === 0 ? (
            <p className="text-gray-500 text-sm">
              Chưa có thông tin sản phẩm.
              Bạn có thể xem lại trong lịch sử đơn hàng.
            </p>
          ) : (
            <div className="space-y-4">
              {order.items?.map((item, index) => (
                <div
                  key={`${item.variant_id}-${index}`}
                  className="flex justify-between gap-4 border-b pb-4"
                >
                  <div>
                    <p className="font-bold">
                      {item.product_name}
                    </p>

                    <p className="text-gray-500 text-sm mt-1">
                      Kích cỡ: {item.size} · Màu: {item.color}
                    </p>

                    <p className="text-gray-500 text-sm mt-1">
                      Số lượng: {item.quantity}
                    </p>
                  </div>

                  <p className="font-bold text-blue-600 whitespace-nowrap">
                    {formatPrice(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t mt-6 pt-5 space-y-3">
          <div className="flex justify-between text-gray-500">
            <span>Phí vận chuyển</span>
            <span>{formatPrice(order.shipping_fee || 0)}</span>
          </div>

          <div className="flex justify-between text-gray-500">
            <span>Giảm giá</span>
            <span>{formatPrice(order.discount_amount || 0)}</span>
          </div>

          <div className="flex justify-between font-black text-lg">
            <span>Tổng cộng</span>
            <span className="text-blue-600">
              {formatPrice(order.total_amount)}
            </span>
          </div>
        </div>

        <div className="border rounded-2xl p-5 mt-7">
          <div className="flex items-center gap-2 font-bold mb-3">
            <MapPin size={20} className="text-blue-600" />
            Địa chỉ giao hàng
          </div>

          <p className="font-semibold">
            {order.recipient_name}
          </p>

          <p className="text-gray-500 text-sm mt-2">
            {order.recipient_phone}
          </p>

          <p className="text-gray-500 text-sm mt-2">
            {order.shipping_address}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-8">

          <Link
            to="/products"
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition"
          >
            <ShoppingBag size={19} />
            Tiếp tục mua sắm
          </Link>

          <Link
            to="/orders"
            className="flex-1 flex items-center justify-center gap-2 border py-4 rounded-xl font-bold hover:bg-gray-50 transition"
          >
            <ClipboardList size={19} />
            Lịch sử đơn hàng
          </Link>

        </div>

      </div>
    </div>
  )
}

export default OrderSuccessPage
