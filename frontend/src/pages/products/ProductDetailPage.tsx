
import { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Heart,
  ShoppingCart,
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  MessageCircle,
} from 'lucide-react'

import useWishlist from '../../hooks/useWishlist'
import useCart from '../../hooks/useCart'
import api from '../../services/api'

interface Product {
  product_id: number
  name: string
  brand: string
  description?: string
  base_price: number
  category_name?: string
  is_featured?: boolean
}

interface Variant {
  variant_id: number
  product_id: number
  size: string
  color: string
  sku: string
  stock_quantity: number
  price_override: number | null
  image_url: string | null
  is_active: boolean
}

const fallbackImage =
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff'

const formatPrice = (price: number) =>
  Number(price || 0).toLocaleString('vi-VN') + 'đ'

function ProductDetailPage() {
  const { id } = useParams()

  const { toggleWishlist, isFavorite } = useWishlist()
  const { addToCart } = useCart()

  const [product, setProduct] = useState<Product | null>(null)
  const [variants, setVariants] = useState<Variant[]>([])

  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [selectedColor, setSelectedColor] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // LẤY THÔNG TIN SẢN PHẨM VÀ BIẾN THỂ
  useEffect(() => {
    let cancelled = false

    const fetchProductDetail = async () => {
      setLoading(true)
      setError('')

      try {
        // Lấy thông tin sản phẩm trước để trang vẫn hiển thị
        // ngay cả khi API biến thể gặp lỗi quyền truy cập.
        const productResponse = await api.get(`/products/${id}`)

        if (cancelled) return

        const productData = productResponse.data?.data

        if (!productData) {
          setError('Không tìm thấy sản phẩm.')
          return
        }

        setProduct(productData)

        // API biến thể được gọi riêng; lỗi ở đây không làm mất
        // toàn bộ thông tin chi tiết sản phẩm.
        try {
          const variantResponse = await api.get(`/products/${id}/variants`)

          if (cancelled) return

          const variantData = variantResponse.data?.data || []

          const availableVariants = variantData.filter(
            (item: Variant) =>
              item.is_active !== false &&
              Number(item.stock_quantity) > 0
          )

          setVariants(availableVariants)

          if (availableVariants.length > 0) {
            setSelectedSize(String(availableVariants[0].size))
            setSelectedColor(availableVariants[0].color)
          }
        } catch (variantError) {
          console.error('Lỗi lấy biến thể sản phẩm:', variantError)
          setVariants([])
        }
      } catch (err) {
        console.error('Lỗi lấy chi tiết sản phẩm:', err)
        if (!cancelled) {
          setError(
            'Không thể tải thông tin sản phẩm. Vui lòng thử lại.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (id) fetchProductDetail()

    return () => {
      cancelled = true
    }
  }, [id])

  // DANH SÁCH SIZE VÀ MÀU
  const sizes = useMemo(
    () =>
      [...new Set(variants.map((item) => String(item.size)))].sort(
        (a, b) => Number(a) - Number(b)
      ),
    [variants]
  )

  const colors = useMemo(
    () => [
      ...new Set(
        variants
          .filter((item) => String(item.size) === selectedSize)
          .map((item) => item.color)
      ),
    ],
    [variants, selectedSize]
  )

  // BIẾN THỂ ĐANG CHỌN
  const selectedVariant = variants.find(
    (item) =>
      String(item.size) === selectedSize &&
      item.color === selectedColor
  )

  const displayImage =
    selectedVariant?.image_url || fallbackImage

  const displayPrice = selectedVariant?.price_override != null
    ? Number(selectedVariant.price_override)
    : Number(product?.base_price || 0)

  const favorite = product
    ? isFavorite(product.product_id)
    : false

  // ĐỔI SIZE
  const handleSelectSize = (size: string) => {
    setSelectedSize(size)
    setQuantity(1)

    const firstVariant = variants.find(
      (item) => String(item.size) === size
    )

    setSelectedColor(firstVariant?.color || null)
  }

  // ĐỔI MÀU
  const handleSelectColor = (color: string) => {
    setSelectedColor(color)
    setQuantity(1)
  }

  // THÊM VÀO GIỎ HÀNG
  const handleAddToCart = () => {
    if (!product || !selectedVariant) {
      alert('Vui lòng chọn size và màu sắc!')
      return
    }

    if (quantity > Number(selectedVariant.stock_quantity)) {
      alert('Số lượng vượt quá tồn kho!')
      return
    }

    addToCart({
      id: product.product_id,
      variantId: selectedVariant.variant_id,
      name: product.name,
      brand: product.brand,
      price: displayPrice,
      image: displayImage,
      size: Number(selectedVariant.size),
      color: selectedVariant.color,
      quantity,
    })

    alert('Đã thêm sản phẩm vào giỏ hàng thành công!')
  }

  // YÊU THÍCH
  const handleToggleFavorite = () => {
    if (!product) return

    toggleWishlist({
      id: product.product_id,
      name: product.name,
      brand: product.brand,
      price: Number(product.base_price),
      image: displayImage,
    })
  }

  // DỮ LIỆU GỬI CHO AI
  const aiProduct = product
    ? {
        id: product.product_id,
        name: product.name,
        brand: product.brand,
        price: displayPrice,
        description: product.description,
        selectedSize,
        selectedColor,
      }
    : null

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center
        bg-[#F8F7F3]">
        <p className="text-gray-500">Đang tải sản phẩm...</p>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center
        bg-[#F8F7F3]">
        <div className="text-center">
          <h1 className="text-2xl font-bold">
            {error || 'Không tìm thấy sản phẩm'}
          </h1>

          <Link
            to="/products"
            className="text-blue-600 mt-4 block"
          >
            Quay lại cửa hàng
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#F8F7F3] min-h-screen">
      <div className="max-w-7xl mx-auto px-5 py-10">

        <Link
          to="/products"
          className="text-gray-500 hover:text-blue-600"
        >
          ← Quay lại sản phẩm
        </Link>

        <div className="grid md:grid-cols-2 gap-12 mt-8">

          {/* HÌNH ẢNH */}
          <div className="bg-white rounded-3xl p-5">
            <img
              src={displayImage}
              alt={product.name}
              className="w-full h-[450px] object-cover rounded-2xl"
            />
          </div>

          {/* THÔNG TIN SẢN PHẨM */}
          <div>
            <p className="text-blue-600 font-bold">
              {product.brand}
            </p>

            <h1 className="text-3xl md:text-4xl font-black mt-3">
              {product.name}
            </h1>

            <div className="flex items-center gap-2 mt-4
              text-orange-400">
              {[1, 2, 3, 4, 5].map((item) => (
                <Star key={item} fill="currentColor" size={18} />
              ))}

              <span className="text-gray-500 text-sm">
                {product.is_featured
                  ? 'Sản phẩm nổi bật'
                  : 'Sản phẩm SoleMate'}
              </span>
            </div>

            <p className="text-3xl text-blue-600 font-black mt-6">
              {formatPrice(displayPrice)}
            </p>

            <p className="text-gray-600 mt-5 leading-7">
              {product.description || 'Chưa có mô tả sản phẩm.'}
            </p>

            {/* AI */}
            <div className="mt-7 bg-gradient-to-r from-blue-50
              to-indigo-50 border border-blue-100 rounded-2xl p-5">

              <div className="flex items-center gap-3">
                <div className="bg-blue-600 text-white p-3 rounded-xl">
                  <Sparkles size={23} />
                </div>

                <div>
                  <h3 className="font-black text-lg">
                    SoleMate AI tư vấn
                  </h3>

                  <p className="text-gray-500 text-sm mt-1">
                    Khám phá xem đôi giày này có phù hợp với bạn không.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-5">
                <div className="bg-white rounded-xl p-3
                  text-sm text-gray-600">
                  <Sparkles size={16}
                    className="text-blue-600 mb-2" />
                  Tư vấn chọn size
                </div>

                <div className="bg-white rounded-xl p-3
                  text-sm text-gray-600">
                  <Heart size={16}
                    className="text-pink-500 mb-2" />
                  Tư vấn phong cách
                </div>
              </div>

              <Link
                to="/ai-chat"
                state={{ product: aiProduct }}
                className="flex items-center justify-center gap-2
                  bg-blue-600 text-white w-full py-3.5 rounded-xl
                  font-bold mt-5 hover:bg-blue-700 transition"
              >
                <MessageCircle size={19} />
                Tư vấn đôi giày này với AI
                <Sparkles size={18} />
              </Link>
            </div>

            {/* SIZE */}
            <div className="mt-8">
              <h3 className="font-bold mb-4">
                Chọn kích cỡ
              </h3>

              {sizes.length === 0 ? (
                <p className="text-red-500">
                  Sản phẩm hiện không có size còn hàng.
                </p>
              ) : (
                <div className="flex flex-wrap gap-3">
                  {sizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => handleSelectSize(size)}
                      className={`w-14 h-12 rounded-xl border font-bold ${
                        selectedSize === size
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-gray-200 hover:border-blue-600'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* MÀU SẮC */}
            {selectedSize && colors.length > 0 && (
              <div className="mt-7">
                <h3 className="font-bold mb-4">
                  Chọn màu sắc
                </h3>

                <div className="flex flex-wrap gap-3">
                  {colors.map((color) => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => handleSelectColor(color)}
                      className={`px-5 py-3 rounded-xl border font-semibold ${
                        selectedColor === color
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-gray-200 hover:border-blue-600'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TỒN KHO */}
            {selectedVariant && (
              <p className="text-sm mt-4">
                {Number(selectedVariant.stock_quantity) > 0 ? (
                  <span className="text-green-600">
                    Còn {selectedVariant.stock_quantity} sản phẩm
                  </span>
                ) : (
                  <span className="text-red-500">
                    Hết hàng
                  </span>
                )}
              </p>
            )}

            {/* SỐ LƯỢNG */}
            <div className="mt-8">
              <h3 className="font-bold mb-4">
                Số lượng
              </h3>

              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-11 h-11 bg-white rounded-xl border"
                >
                  −
                </button>

                <span className="font-bold text-lg">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((current) =>
                      Math.min(
                        current + 1,
                        Number(selectedVariant?.stock_quantity || 1)
                      )
                    )
                  }
                  disabled={!selectedVariant}
                  className="w-11 h-11 bg-white rounded-xl border
                    disabled:opacity-50"
                >
                  +
                </button>
              </div>
            </div>

            {/* MUA HÀNG */}
            <div className="flex flex-wrap gap-3 mt-9">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!selectedVariant}
                className="flex-1 bg-blue-600 text-white rounded-xl
                  py-4 font-bold hover:bg-blue-700
                  disabled:opacity-50 disabled:cursor-not-allowed
                  transition"
              >
                <ShoppingCart className="inline mr-2" size={19} />
                Thêm vào giỏ hàng
              </button>

              <button
                type="button"
                onClick={handleToggleFavorite}
                title={favorite ? 'Bỏ yêu thích' : 'Thêm yêu thích'}
                className={`p-4 rounded-xl border transition ${
                  favorite
                    ? 'bg-red-50 text-red-500 border-red-200'
                    : 'bg-white hover:text-red-500'
                }`}
              >
                <Heart
                  fill={favorite ? 'currentColor' : 'none'}
                  size={22}
                />
              </button>
            </div>

            {/* CHÍNH SÁCH */}
            <div className="mt-10 space-y-4 border-t pt-6">
              <div className="flex items-center gap-3 text-gray-600">
                <Truck />
                <span>Hỗ trợ giao hàng toàn quốc</span>
              </div>

              <div className="flex items-center gap-3 text-gray-600">
                <ShieldCheck />
                <span>Cam kết sản phẩm chính hãng</span>
              </div>

              <div className="flex items-center gap-3 text-gray-600">
                <RotateCcw />
                <span>Hỗ trợ đổi trả theo chính sách</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage
