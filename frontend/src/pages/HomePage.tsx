
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Sparkles,
  Footprints,
  Dumbbell,
  Heart,
  ShoppingBag,
  Star,
} from 'lucide-react'

import api from '../services/api'

interface Category {
  category_id: number
  name: string
  slug: string
  description?: string
  image_url?: string | null
  is_active: boolean
}

interface Product {
  product_id: number
  name: string
  brand: string
  base_price: number
  is_featured: boolean
  category_name?: string
  variants?: {
    image_url?: string | null
  }[]
}

const fallbackImage =
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff'

const formatPrice = (price: number) =>
  Number(price || 0).toLocaleString('vi-VN') + 'đ'

const getCategoryIcon = (name: string) => {
  const value = name.toLowerCase()

  if (value.includes('chạy') || value.includes('run')) {
    return Footprints
  }

  if (value.includes('gym') || value.includes('tập')) {
    return Dumbbell
  }

  return ShoppingBag
}

function HomePage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [loadingProducts, setLoadingProducts] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories')
        const data = response.data?.data || []

        setCategories(
          data.filter((item: Category) => item.is_active !== false)
        )
      } catch (error) {
        console.error('Lỗi lấy danh mục:', error)
      } finally {
        setLoadingCategories(false)
      }
    }

    const fetchFeaturedProducts = async () => {
      try {
        const response = await api.get('/products/featured', {
          params: { limit: 6 },
        })

        setProducts(response.data?.data || [])
      } catch (error) {
        console.error('Lỗi lấy sản phẩm nổi bật:', error)
      } finally {
        setLoadingProducts(false)
      }
    }

    fetchCategories()
    fetchFeaturedProducts()
  }, [])

  return (
    <div className="bg-[#F8F7F3] text-gray-900">

      {/* BANNER */}
      <section className="max-w-7xl mx-auto px-5 py-12">
        <div className="grid md:grid-cols-2 gap-8 items-center
          bg-[#E8EFFF] rounded-[32px] p-8 md:p-14 overflow-hidden">

          <div>
            <span className="inline-flex items-center gap-2
              bg-white text-blue-600 px-4 py-2 rounded-full
              text-sm font-bold">
              <Sparkles size={16} />
              PHONG CÁCH MỚI 2026
            </span>

            <h1 className="text-4xl md:text-6xl font-black
              leading-tight mt-6">
              BỨT PHÁ
              <span className="block text-blue-600">
                PHONG CÁCH.
              </span>
              TỰ TIN TỪNG BƯỚC.
            </h1>

            <p className="text-gray-600 mt-5 text-lg">
              Khám phá những đôi giày phù hợp với cá tính,
              phong cách và đôi chân của bạn.
            </p>

            <div className="flex flex-wrap gap-4 mt-8">
              <Link
                to="/products"
                className="inline-flex items-center gap-3
                  bg-blue-600 text-white px-7 py-4 rounded-full
                  font-bold hover:bg-blue-700 transition"
              >
                Khám phá bộ sưu tập
                <ArrowRight size={20} />
              </Link>

              <Link
                to="/ai-chat"
                className="inline-flex items-center gap-3
                  bg-white text-blue-600 px-7 py-4 rounded-full
                  font-bold border-2 border-blue-600
                  hover:bg-blue-50 transition"
              >
                <Sparkles size={19} />
                Tư vấn cùng AI
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-5 bg-orange-300
              rounded-full blur-3xl opacity-40" />

            <img
              src={fallbackImage}
              alt="Giày thể thao nổi bật"
              className="relative w-full h-80 object-contain
                rounded-2xl hover:scale-105 transition duration-500"
            />

            <div className="absolute bottom-3 right-0
              bg-white rounded-2xl p-4 shadow-lg">
              <p className="text-sm text-gray-500">
                Phong cách của bạn
              </p>
              <p className="font-black text-blue-600">
                Không giới hạn!
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* DANH MỤC */}
      <section className="max-w-7xl mx-auto px-5 py-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-black">
              Khám phá theo phong cách
            </h2>

            <p className="text-gray-500 mt-2">
              Chọn phong cách phù hợp với bạn
            </p>
          </div>
        </div>

        {loadingCategories ? (
          <p className="text-gray-500">Đang tải danh mục...</p>
        ) : categories.length === 0 ? (
          <p className="text-gray-500">
            Chưa có danh mục sản phẩm.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {categories.map((category, index) => {
              const Icon = getCategoryIcon(category.name)

              return (
                <Link
                  to={`/products?categoryId=${category.category_id}`}
                  key={category.category_id}
                  className={`rounded-3xl p-8 flex items-center
                    justify-between hover:-translate-y-1
                    transition duration-300 ${
                      index % 3 === 0
                        ? 'bg-blue-100'
                        : index % 3 === 1
                        ? 'bg-orange-100'
                        : 'bg-green-100'
                    }`}
                >
                  <div>
                    <h3 className="font-bold text-xl">
                      {category.name}
                    </h3>

                    <p className="text-gray-500 text-sm mt-2">
                      Khám phá ngay →
                    </p>
                  </div>

                  <Icon size={45} strokeWidth={1.5} />
                </Link>
              )
            })}
          </div>
        )}
      </section>

      {/* SẢN PHẨM NỔI BẬT */}
      <section className="max-w-7xl mx-auto px-5 py-12">
        <div className="flex justify-between items-end mb-8">
          <div>
            <span className="text-blue-600 font-bold">
              LỰA CHỌN CỦA GIỚI TRẺ
            </span>

            <h2 className="text-3xl font-black mt-2">
              Sản phẩm nổi bật
            </h2>
          </div>

          <Link
            to="/products"
            className="text-blue-600 font-bold flex items-center gap-2"
          >
            Xem tất cả
            <ArrowRight size={18} />
          </Link>
        </div>

        {loadingProducts ? (
          <p className="text-gray-500">Đang tải sản phẩm...</p>
        ) : products.length === 0 ? (
          <p className="text-gray-500">
            Chưa có sản phẩm nổi bật.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2
            lg:grid-cols-3 gap-6">

            {products.map((product) => {
              const image =
                product.variants?.find((v) => v.image_url)?.image_url ||
                fallbackImage

              return (
                <div
                  key={product.product_id}
                  className="bg-white rounded-3xl p-4
                    shadow-sm hover:shadow-xl transition"
                >
                  <div className="relative bg-gray-100 rounded-2xl
                    overflow-hidden">

                    <img
                      src={image}
                      alt={product.name}
                      className="w-full h-64 object-cover"
                    />

                    <span className="absolute top-4 left-4
                      bg-white rounded-full px-3 py-2
                      text-xs font-bold">
                      Nổi bật
                    </span>

                    <button
                      type="button"
                      aria-label="Thêm vào yêu thích"
                      className="absolute top-4 right-4 bg-white
                        rounded-full p-3 hover:text-red-500"
                    >
                      <Heart size={19} />
                    </button>
                  </div>

                  <div className="pt-5">
                    <p className="text-xs text-gray-400 font-bold">
                      {product.brand}
                    </p>

                    <h3 className="font-bold text-lg mt-2">
                      {product.name}
                    </h3>

                    <div className="flex items-center gap-1 mt-2
                      text-orange-400">
                      {[1, 2, 3, 4, 5].map((item) => (
                        <Star
                          key={item}
                          size={15}
                          fill="currentColor"
                        />
                      ))}

                      <span className="text-gray-400 text-xs ml-1">
                        Sản phẩm nổi bật
                      </span>
                    </div>

                    <div className="flex items-center
                      justify-between mt-5">

                      <span className="text-blue-600
                        font-black text-xl">
                        {formatPrice(product.base_price)}
                      </span>

                      <Link
                        to={`/products/${product.product_id}`}
                        className="bg-gray-900 text-white
                          p-3 rounded-xl hover:bg-blue-600 transition"
                        aria-label="Xem sản phẩm"
                      >
                        <ShoppingBag size={20} />
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* KHU VỰC AI */}
      <section className="max-w-7xl mx-auto px-5 py-12">
        <div className="bg-gray-950 text-white rounded-[32px]
          p-8 md:p-14 relative overflow-hidden">

          <div className="absolute w-72 h-72 bg-blue-600
            rounded-full blur-[120px] right-0 top-0 opacity-40" />

          <div className="relative max-w-2xl">
            <span className="text-blue-400 font-bold
              flex items-center gap-2">
              <Sparkles size={18} />
              TRỢ LÝ AI SOLEMATE
            </span>

            <h2 className="text-3xl md:text-5xl
              font-black mt-5 leading-tight">
              Chọn đúng giày.
              <span className="block text-blue-400">
                Chuẩn từng bước chân.
              </span>
            </h2>

            <p className="text-gray-300 mt-5 text-lg">
              Để SoleMate AI giúp bạn tìm đôi giày phù hợp
              với kích thước bàn chân, sở thích và phong cách.
            </p>

            <Link
              to="/ai-chat"
              className="inline-flex items-center gap-3
                bg-blue-600 px-7 py-4 rounded-full
                font-bold mt-8 hover:bg-blue-500 transition"
            >
              <Sparkles size={20} />
              Khám phá tư vấn AI
              <ArrowRight size={20} />
            </Link>
          </div>
        </div>
      </section>

    </div>
  )
}

export default HomePage
