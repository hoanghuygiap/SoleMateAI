
import { Link } from 'react-router-dom'
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
} from 'lucide-react'

import useWishlist from '../hooks/useWishlist'

function WishlistPage() {
  const {
    items,
    toggleWishlist,
    clearWishlist,
  } = useWishlist()

  const formatPrice = (price: number) =>
    price.toLocaleString('vi-VN') + 'đ'

  return (
    <div className="min-h-screen bg-[#F8F7F3]">

      {/* TIÊU ĐỀ */}
      <section className="max-w-7xl mx-auto px-5 pt-12 pb-8">

        <div className="flex items-center gap-3">
          <div className="bg-red-100 text-red-500 p-3 rounded-xl">
            <Heart size={25} fill="currentColor" />
          </div>

          <div>
            <span className="text-blue-600 font-bold text-sm">
              BỘ SƯU TẬP CỦA BẠN
            </span>

            <h1 className="text-3xl md:text-4xl font-black mt-1">
              Sản phẩm yêu thích
            </h1>
          </div>
        </div>

        <p className="text-gray-500 mt-4">
          Những đôi giày bạn đã lưu để xem lại sau này.
        </p>

      </section>

      {/* DANH SÁCH */}
      <section className="max-w-7xl mx-auto px-5 pb-16">

        <div className="flex flex-wrap items-center
          justify-between gap-4 mb-7">

          <p className="text-gray-500">
            Bạn đang có{' '}
            <span className="font-bold text-blue-600">
              {items.length}
            </span>{' '}
            sản phẩm yêu thích
          </p>

          {items.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Bạn có chắc muốn xóa toàn bộ danh sách yêu thích?')) {
                  clearWishlist()
                }
              }}
              className="flex items-center gap-2 text-red-500
                hover:text-red-700 font-semibold text-sm"
            >
              <Trash2 size={17} />
              Xóa tất cả
            </button>
          )}

        </div>

        {/* DANH SÁCH RỖNG */}
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 md:p-16
            text-center shadow-sm">

            <div className="w-20 h-20 bg-red-50 text-red-400
              rounded-full flex items-center justify-center
              mx-auto mb-6">
              <Heart size={38} />
            </div>

            <h2 className="text-2xl font-black">
              Danh sách yêu thích đang trống
            </h2>

            <p className="text-gray-500 mt-3">
              Hãy khám phá cửa hàng và lưu lại những đôi giày
              bạn yêu thích nhé!
            </p>

            <Link
              to="/products"
              className="inline-flex items-center gap-2
                bg-blue-600 text-white px-7 py-4 rounded-full
                font-bold mt-7 hover:bg-blue-700 transition"
            >
              Khám phá sản phẩm
              <ArrowRight size={19} />
            </Link>

          </div>
        ) : (

          /* CÁC SẢN PHẨM ĐÃ YÊU THÍCH */
          <div className="grid grid-cols-1 sm:grid-cols-2
            lg:grid-cols-3 gap-7">

            {items.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-3xl p-4
                  shadow-sm hover:shadow-xl transition"
              >

                <div className="relative overflow-hidden
                  rounded-2xl bg-gray-100">

                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-64 object-cover
                      hover:scale-105 transition duration-500"
                  />

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    aria-label="Bỏ yêu thích"
                    title="Bỏ yêu thích"
                    className="absolute top-4 right-4
                      bg-white text-red-500 p-3 rounded-full
                      shadow-sm hover:bg-red-50 transition"
                  >
                    <Heart size={19} fill="currentColor" />
                  </button>

                </div>

                <div className="pt-5">

                  <p className="text-xs text-gray-400 font-bold">
                    {product.brand}
                  </p>

                  <h3 className="font-bold text-lg mt-2">
                    {product.name}
                  </h3>

                  <p className="text-xl font-black
                    text-blue-600 mt-4">
                    {formatPrice(product.price)}
                  </p>

                  <div className="flex gap-3 mt-5">

                    <Link
                      to={`/products/${product.id}`}
                      className="flex-1 flex items-center
                        justify-center gap-2 bg-gray-900
                        text-white py-3 rounded-xl font-bold
                        hover:bg-blue-600 transition"
                    >
                      <ShoppingBag size={18} />
                      Xem sản phẩm
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      className="border border-gray-200
                        text-red-500 p-3 rounded-xl
                        hover:bg-red-50 transition"
                      aria-label="Xóa sản phẩm"
                      title="Xóa sản phẩm"
                    >
                      <Trash2 size={19} />
                    </button>

                  </div>

                </div>
              </div>
            ))}

          </div>
        )}

      </section>
    </div>
  )
}

export default WishlistPage
