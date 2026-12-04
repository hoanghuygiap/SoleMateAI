
import { Link } from 'react-router-dom'
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowLeft,
  Tag,
} from 'lucide-react'

import useCart from '../../hooks/useCart'

function CartPage() {
  const {
    items: cart,
    loading,
    updateQuantity,
    removeItem,
  } = useCart()

  const formatPrice = (price: number) =>
    Number(price || 0).toLocaleString('vi-VN') + 'đ'

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  // Phải thống nhất với phí vận chuyển trong backend
  const shipping = subtotal > 0 ? 30000 : 0
  const total = subtotal + shipping

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F7F3] flex items-center justify-center">
        <p className="text-gray-500">Đang tải giỏ hàng...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8F7F3]">
      <div className="max-w-7xl mx-auto px-5 py-12">

        <div className="mb-10">
          <span className="text-blue-600 font-bold text-sm">
            SOLEMATE AI / GIỎ HÀNG
          </span>

          <h1 className="text-4xl font-black mt-3">
            Giỏ hàng của bạn
          </h1>

          <p className="text-gray-500 mt-3">
            Kiểm tra lại những đôi giày bạn đã lựa chọn nhé!
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center">
            <ShoppingBag
              size={60}
              className="mx-auto text-gray-300"
            />

            <h2 className="text-2xl font-bold mt-5">
              Giỏ hàng đang trống
            </h2>

            <p className="text-gray-500 mt-3">
              Hãy khám phá và chọn cho mình những đôi giày yêu thích.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-7 py-4 rounded-xl font-bold mt-7 hover:bg-blue-700"
            >
              Khám phá sản phẩm
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">

            <div className="lg:col-span-2 space-y-5">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="bg-white rounded-3xl p-5 flex flex-col sm:flex-row gap-5"
                >
                  <div className="w-full sm:w-40 h-40 bg-gray-100 rounded-2xl overflow-hidden flex items-center justify-center">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ShoppingBag className="text-gray-300" size={40} />
                    )}
                  </div>

                  <div className="flex-1">
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-blue-600">
                          {item.brand}
                        </p>

                        <h3 className="font-bold text-lg mt-2">
                          {item.name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await removeItem(
                              item.id,
                              item.size,
                              item.color,
                              item.variantId
                            )
                          } catch {
                            alert('Không thể xóa sản phẩm. Vui lòng thử lại.')
                          }
                        }}
                        className="text-gray-400 hover:text-red-500"
                        aria-label="Xóa sản phẩm"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    <p className="text-gray-500 text-sm mt-3">
                      Kích cỡ: {item.size} · Màu sắc: {item.color}
                    </p>

                    <div className="flex flex-wrap justify-between items-center gap-4 mt-6">
                      <div className="flex items-center border rounded-xl">
                        <button
                          type="button"
                          disabled={item.quantity <= 1}
                          onClick={async () => {
                            try {
                              await updateQuantity(
                                item.id,
                                item.size,
                                -1,
                                item.color,
                                item.variantId
                              )
                            } catch {
                              alert('Không thể cập nhật số lượng.')
                            }
                          }}
                          className="p-3 hover:text-blue-600 disabled:opacity-40"
                          aria-label="Giảm số lượng"
                        >
                          <Minus size={16} />
                        </button>

                        <span className="font-bold px-3">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await updateQuantity(
                                item.id,
                                item.size,
                                1,
                                item.color,
                                item.variantId
                              )
                            } catch {
                              alert('Không thể cập nhật số lượng.')
                            }
                          }}
                          className="p-3 hover:text-blue-600"
                          aria-label="Tăng số lượng"
                        >
                          <Plus size={16} />
                        </button>
                      </div>

                      <span className="text-blue-600 font-black text-lg">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <Link
                to="/products"
                className="inline-flex items-center gap-2 text-blue-600 font-bold hover:underline"
              >
                <ArrowLeft size={18} />
                Tiếp tục mua sắm
              </Link>
            </div>

            <div>
              <div className="bg-white rounded-3xl p-7 shadow-sm sticky top-6">
                <h2 className="text-xl font-black">
                  Tổng đơn hàng
                </h2>

                <div className="border-b my-6" />

                <div className="flex justify-between mb-5">
                  <span className="text-gray-500">Tạm tính</span>
                  <span className="font-semibold">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between mb-5">
                  <span className="text-gray-500">Phí vận chuyển</span>
                  <span className="font-semibold">
                    {formatPrice(shipping)}
                  </span>
                </div>

                <div className="border-b my-6" />

                <div className="flex justify-between items-center">
                  <span className="font-bold">Tổng cộng</span>
                  <span className="text-2xl font-black text-blue-600">
                    {formatPrice(total)}
                  </span>
                </div>

                <p className="text-xs text-gray-400 mt-3">
                  Phí vận chuyển cần được xác nhận theo chính sách cửa hàng.
                </p>

                <Link
                  to="/checkout"
                  className="flex justify-center items-center gap-2 w-full bg-blue-600 text-white py-4 rounded-xl font-bold mt-7 hover:bg-blue-700"
                >
                  Tiến hành thanh toán
                </Link>

                <div className="flex items-center justify-center gap-2 text-gray-400 mt-5 text-sm">
                  <Tag size={16} />
                  Mua sắm an tâm cùng SoleMate AI
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  )
}

export default CartPage
