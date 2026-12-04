
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  MapPin,
  Phone,
  User,
  CreditCard,
  Wallet,
  ShieldCheck,
  ShoppingBag,
  Plus,
} from 'lucide-react'

import useCart from '../../hooks/useCart'
import api from '../../services/api'

type Address = {
  address_id: number
  recipient_name: string
  phone: string
  province: string
  district: string | null
  ward: string | null
  street_address: string
  is_default: boolean
}

function CheckoutPage() {
  const navigate = useNavigate()

  const {
    items: orderItems,
    clearCart,
    loading: cartLoading,
  } = useCart()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState('')

  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [showAddressForm, setShowAddressForm] = useState(false)

  const [recipientName, setRecipientName] = useState('')
  const [phone, setPhone] = useState('')
  const [province, setProvince] = useState('')
  const [district, setDistrict] = useState('')
  const [ward, setWard] = useState('')
  const [streetAddress, setStreetAddress] = useState('')
  const [note, setNote] = useState('')

  const [submitting, setSubmitting] = useState(false)

  const formatPrice = (price: number) =>
    Number(price || 0).toLocaleString('vi-VN') + 'đ'

  const subtotal = orderItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  // Hiện tại backend đang đặt shippingFee = 0.
  // Khi sửa phí vận chuyển trong orderModel, cập nhật giá trị này tương ứng.
  const shipping = 0
  const total = subtotal + shipping

  // Lấy địa chỉ từ PostgreSQL
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const response = await api.get('/addresses')

        const list: Address[] = response.data?.data || []

        setAddresses(list)

        const defaultAddress = list.find(
          (address) => address.is_default
        )

        if (defaultAddress) {
          setSelectedAddressId(
            String(defaultAddress.address_id)
          )
        } else if (list.length > 0) {
          setSelectedAddressId(
            String(list[0].address_id)
          )
        } else {
          setShowAddressForm(true)
        }
      } catch (error) {
        console.error('Lỗi lấy địa chỉ:', error)
        alert('Không thể tải địa chỉ giao hàng. Vui lòng tải lại trang.')
      }
    }

    fetchAddresses()
  }, [])

  // Thêm địa chỉ mới
  const handleCreateAddress = async () => {
    if (
      !recipientName.trim() ||
      !phone.trim() ||
      !province.trim() ||
      !streetAddress.trim()
    ) {
      alert('Vui lòng nhập đầy đủ thông tin địa chỉ.')
      return null
    }

    const response = await api.post('/addresses', {
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      province: province.trim(),
      district: district.trim(),
      ward: ward.trim(),
      streetAddress: streetAddress.trim(),
      isDefault: addresses.length === 0,
    })

    const newAddress: Address = response.data.data

    setAddresses((previous) => [...previous, newAddress])
    setSelectedAddressId(String(newAddress.address_id))
    setShowAddressForm(false)

    return newAddress.address_id
  }

  // XÁC NHẬN ĐẶT HÀNG
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    if (orderItems.length === 0) {
      alert('Giỏ hàng của bạn đang trống!')
      return
    }

    if (submitting) return

    setSubmitting(true)

    try {
      let addressId = selectedAddressId

      // Nếu đang nhập địa chỉ mới thì lưu địa chỉ trước
      if (showAddressForm || !addressId) {
        const newAddressId = await handleCreateAddress()

        if (!newAddressId) {
          setSubmitting(false)
          return
        }

        addressId = String(newAddressId)
      }

      // Tạo đơn hàng trong PostgreSQL
      const response = await api.post('/orders', {
        addressId: Number(addressId),
        note: note.trim(),
      })

      if (!response.data?.success) {
        throw new Error(
          response.data?.message || 'Đặt hàng thất bại'
        )
      }

      const order = response.data.data

      // Lưu đơn vừa đặt để trang thành công sử dụng
      localStorage.setItem(
        'solemate_last_order',
        JSON.stringify({
          ...order,
          paymentMethod,
        })
      )

      // Backend đã xóa cart_items khi đặt hàng thành công.
      // Cập nhật lại trạng thái frontend.
      await clearCart()

      navigate('/order-success', {
        state: { order },
      })
    } catch (error: any) {
      console.error('Lỗi đặt hàng:', error)

      const message =
        error.response?.data?.message ||
        error.message ||
        'Không thể đặt hàng. Vui lòng thử lại.'

      alert(message)
    } finally {
      setSubmitting(false)
    }
  }

  if (cartLoading) {
    return (
      <div className="min-h-screen bg-[#F8F7F3] flex items-center justify-center">
        <p className="text-gray-500">Đang tải thông tin...</p>
      </div>
    )
  }

  if (orderItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8F7F3] flex items-center justify-center px-5">
        <div className="bg-white rounded-3xl p-10 text-center max-w-lg w-full">
          <ShoppingBag
            size={60}
            className="mx-auto text-gray-300"
          />

          <h2 className="text-2xl font-black mt-5">
            Giỏ hàng đang trống
          </h2>

          <p className="text-gray-500 mt-3">
            Bạn cần thêm sản phẩm trước khi tiến hành thanh toán.
          </p>

          <Link
            to="/products"
            className="inline-block bg-blue-600 text-white px-7 py-4 rounded-xl font-bold mt-7"
          >
            Khám phá sản phẩm
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8F7F3]">
      <div className="max-w-7xl mx-auto px-5 py-12">

        <div className="mb-10">
          <span className="text-blue-600 font-bold text-sm">
            SOLEMATE AI / THANH TOÁN
          </span>

          <h1 className="text-4xl font-black mt-3">
            Hoàn tất đơn hàng
          </h1>

          <p className="text-gray-500 mt-3">
            Chỉ còn một bước nữa để sở hữu đôi giày yêu thích!
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-3 gap-8">

            {/* THÔNG TIN GIAO HÀNG */}
            <div className="lg:col-span-2 space-y-7">

              <section className="bg-white rounded-3xl p-7 shadow-sm">
                <div className="flex items-center gap-3 mb-7">
                  <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                    <MapPin />
                  </div>

                  <div>
                    <h2 className="text-xl font-black">
                      Địa chỉ giao hàng
                    </h2>

                    <p className="text-gray-500 text-sm">
                      Chọn địa chỉ nhận hàng của bạn
                    </p>
                  </div>
                </div>

                {/* DANH SÁCH ĐỊA CHỈ */}
                {addresses.length > 0 && (
                  <div className="space-y-3 mb-6">
                    {addresses.map((address) => (
                      <label
                        key={address.address_id}
                        className={`block border rounded-2xl p-5 cursor-pointer transition ${
                          selectedAddressId === String(address.address_id)
                            ? 'border-blue-600 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="address"
                            checked={
                              selectedAddressId ===
                              String(address.address_id)
                            }
                            onChange={() => {
                              setSelectedAddressId(
                                String(address.address_id)
                              )
                              setShowAddressForm(false)
                            }}
                            className="mt-1 accent-blue-600"
                          />

                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold">
                                {address.recipient_name}
                              </span>

                              {address.is_default && (
                                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full">
                                  Mặc định
                                </span>
                              )}
                            </div>

                            <p className="text-gray-500 text-sm mt-2">
                              {address.phone}
                            </p>

                            <p className="text-gray-500 text-sm mt-1">
                              {[
                                address.street_address,
                                address.ward,
                                address.district,
                                address.province,
                              ]
                                .filter(Boolean)
                                .join(', ')}
                            </p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setShowAddressForm(!showAddressForm)
                    setSelectedAddressId('')
                  }}
                  className="inline-flex items-center gap-2 text-blue-600 font-bold hover:underline"
                >
                  <Plus size={18} />
                  Thêm địa chỉ mới
                </button>

                {/* FORM ĐỊA CHỈ MỚI */}
                {showAddressForm && (
                  <div className="mt-6 border-t pt-6">
                    <h3 className="font-bold text-lg mb-5">
                      Nhập địa chỉ giao hàng mới
                    </h3>

                    <div className="grid md:grid-cols-2 gap-5">

                      <div>
                        <label className="font-semibold text-sm">
                          Họ và tên người nhận *
                        </label>

                        <div className="flex items-center border rounded-xl px-4 mt-2">
                          <User size={19} className="text-gray-400" />

                          <input
                            value={recipientName}
                            onChange={(e) =>
                              setRecipientName(e.target.value)
                            }
                            placeholder="Nguyễn Văn A"
                            required
                            className="w-full p-4 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="font-semibold text-sm">
                          Số điện thoại *
                        </label>

                        <div className="flex items-center border rounded-xl px-4 mt-2">
                          <Phone size={19} className="text-gray-400" />

                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) =>
                              setPhone(e.target.value)
                            }
                            placeholder="0123456789"
                            pattern="0[0-9]{9}"
                            required
                            className="w-full p-4 outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="font-semibold text-sm">
                          Tỉnh / Thành phố *
                        </label>

                        <input
                          value={province}
                          onChange={(e) =>
                            setProvince(e.target.value)
                          }
                          placeholder="Hà Nội"
                          required
                          className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                        />
                      </div>

                      <div>
                        <label className="font-semibold text-sm">
                          Quận / Huyện
                        </label>

                        <input
                          value={district}
                          onChange={(e) =>
                            setDistrict(e.target.value)
                          }
                          placeholder="Quận / Huyện"
                          className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                        />
                      </div>

                      <div>
                        <label className="font-semibold text-sm">
                          Phường / Xã
                        </label>

                        <input
                          value={ward}
                          onChange={(e) =>
                            setWard(e.target.value)
                          }
                          placeholder="Phường / Xã"
                          className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                        />
                      </div>

                      <div>
                        <label className="font-semibold text-sm">
                          Địa chỉ cụ thể *
                        </label>

                        <input
                          value={streetAddress}
                          onChange={(e) =>
                            setStreetAddress(e.target.value)
                          }
                          placeholder="Số nhà, tên đường..."
                          required
                          className="w-full border rounded-xl p-4 mt-2 outline-none focus:border-blue-600"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* PHƯƠNG THỨC THANH TOÁN */}
              <section className="bg-white rounded-3xl p-7 shadow-sm">
                <div className="flex items-center gap-3 mb-7">
                  <div className="bg-orange-100 text-orange-600 p-3 rounded-xl">
                    <CreditCard />
                  </div>

                  <div>
                    <h2 className="text-xl font-black">
                      Phương thức thanh toán
                    </h2>

                    <p className="text-gray-500 text-sm">
                      Lựa chọn cách thanh toán
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <label
                    className={`flex items-center gap-4 p-5 border rounded-2xl cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value)
                      }
                      className="w-5 h-5 accent-blue-600"
                    />

                    <div className="bg-white p-3 rounded-xl">
                      <Wallet className="text-blue-600" />
                    </div>

                    <div className="flex-1">
                      <p className="font-bold">
                        Thanh toán khi nhận hàng (COD)
                      </p>

                      <p className="text-gray-500 text-sm mt-1">
                        Thanh toán trực tiếp cho nhân viên giao hàng.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-center gap-4 p-5 border rounded-2xl cursor-pointer ${
                      paymentMethod === 'bank'
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="bank"
                      checked={paymentMethod === 'bank'}
                      onChange={(e) =>
                        setPaymentMethod(e.target.value)
                      }
                      className="w-5 h-5 accent-blue-600"
                    />

                    <div className="bg-white p-3 rounded-xl">
                      <CreditCard className="text-blue-600" />
                    </div>

                    <div className="flex-1">
                      <p className="font-bold">
                        Chuyển khoản ngân hàng
                      </p>

                      <p className="text-gray-500 text-sm mt-1">
                        Phương thức đang ở chế độ minh họa.
                      </p>
                    </div>
                  </label>
                </div>

                {paymentMethod === 'bank' && (
                  <div className="mt-5 p-4 bg-orange-50 border border-orange-200 rounded-xl text-sm text-orange-800">
                    Backend hiện chưa tích hợp cổng thanh toán hoặc lưu giao dịch chuyển khoản.
                  </div>
                )}
              </section>

              {/* GHI CHÚ */}
              <section className="bg-white rounded-3xl p-7 shadow-sm">
                <label className="font-bold text-lg">
                  Ghi chú đơn hàng
                </label>

                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Giao hàng vào buổi chiều..."
                  rows={4}
                  className="w-full border rounded-xl p-4 mt-4 outline-none resize-none focus:border-blue-600"
                />
              </section>
            </div>

            {/* TÓM TẮT ĐƠN HÀNG */}
            <div>
              <section className="bg-white rounded-3xl p-7 shadow-sm sticky top-6">
                <h2 className="text-xl font-black">
                  Đơn hàng của bạn
                </h2>

                <div className="space-y-5 mt-7">
                  {orderItems.map((item) => (
                    <div
                      key={item.cartItemId}
                      className="flex gap-4"
                    >
                      <div className="w-20 h-20 rounded-xl bg-gray-100 overflow-hidden flex items-center justify-center">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <ShoppingBag className="text-gray-300" />
                        )}
                      </div>

                      <div className="flex-1">
                        <h3 className="font-bold text-sm">
                          {item.name}
                        </h3>

                        <p className="text-gray-500 text-xs mt-2">
                          Size: {item.size} · Màu: {item.color}
                        </p>

                        <p className="text-gray-500 text-xs mt-1">
                          Số lượng: {item.quantity}
                        </p>

                        <p className="text-blue-600 font-bold mt-2">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t my-7" />

                <div className="flex justify-between mb-4">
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

                <div className="border-t my-6" />

                <div className="flex justify-between items-center">
                  <span className="font-bold">
                    Tổng thanh toán
                  </span>

                  <span className="text-2xl text-blue-600 font-black">
                    {formatPrice(total)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold mt-7 hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting
                    ? 'Đang xử lý đơn hàng...'
                    : 'Xác nhận đặt hàng'}
                </button>

                <Link
                  to="/cart"
                  className="flex justify-center text-gray-500 text-sm mt-5 hover:text-blue-600"
                >
                  Quay lại giỏ hàng
                </Link>

                <div className="flex items-center justify-center gap-2 text-gray-400 mt-7 text-xs">
                  <ShieldCheck size={17} />
                  Thông tin được bảo vệ
                </div>
              </section>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CheckoutPage
