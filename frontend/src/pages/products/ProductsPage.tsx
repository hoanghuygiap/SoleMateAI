
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Search,
  SlidersHorizontal,
  Heart,
  ShoppingBag,
  Star,
  RotateCcw,
  X,
} from 'lucide-react'

import useWishlist from '../../hooks/useWishlist'
import api from '../../services/api'

interface Category {
  category_id: number
  name: string
  slug: string
  is_active: boolean
}

interface ApiProduct {
  product_id: number
  category_id: number | null
  category_name?: string
  name: string
  brand: string
  base_price: number
  is_featured: boolean
  variants?: {
    variant_id: number
    size: string | number
    color?: string
    stock_quantity: number
    price_override?: number | null
    image_url?: string | null
  }[]
}

interface Product {
  id: number
  name: string
  brand: string
  category: string
  categoryId: number | null
  price: number
  sizes: number[]
  image: string
  tag: string
}

const fallbackImage =
  'https://images.unsplash.com/photo-1542291026-7eec264c27ff'

const formatPrice = (price: number) =>
  price.toLocaleString('vi-VN') + 'đ'

const mapProduct = (item: ApiProduct): Product => {
  const variants = item.variants || []

  const sizes = variants
    .filter((variant) => Number(variant.stock_quantity) > 0)
    .map((variant) => Number(variant.size))
    .filter((size) => Number.isFinite(size))

  const image =
    variants.find((variant) => variant.image_url)?.image_url ||
    fallbackImage

  return {
    id: item.product_id,
    name: item.name,
    brand: item.brand,
    category: item.category_name || 'Chưa phân loại',
    categoryId: item.category_id,
    price: Number(item.base_price || 0),
    sizes: [...new Set(sizes)].sort((a, b) => a - b),
    image,
    tag: item.is_featured ? 'Nổi bật' : 'Sản phẩm',
  }
}

function ProductsPage() {
  const {
    toggleWishlist,
    isFavorite,
    items,
  } = useWishlist()

  const [searchParams, setSearchParams] = useSearchParams()

  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])

  const [categoryId, setCategoryId] = useState(
    searchParams.get('categoryId') || 'Tất cả'
  )

  const [search, setSearch] = useState('')
  const [brand, setBrand] = useState('Tất cả')
  const [size, setSize] = useState('Tất cả')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sort, setSort] = useState('newest')
  const [showFilters, setShowFilters] = useState(false)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // LẤY DANH MỤC TỪ BACKEND
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories')
        const data = response.data?.data || []

        setCategories(
          data.filter((item: Category) => item.is_active !== false)
        )
      } catch (err) {
        console.error('Lỗi lấy danh mục:', err)
      }
    }

    fetchCategories()
  }, [])

  // ĐỒNG BỘ DANH MỤC TRÊN URL
  useEffect(() => {
    const urlCategoryId = searchParams.get('categoryId') || 'Tất cả'
    setCategoryId(urlCategoryId)
  }, [searchParams])

  // LẤY SẢN PHẨM VÀ LỌC TỪ BACKEND
  useEffect(() => {
    let cancelled = false

    const fetchProducts = async () => {
      setLoading(true)
      setError('')

      try {
        const params: Record<string, string | number> = {
          page: 1,
          limit: 100,
          sort,
        }

        if (search.trim()) {
          params.keyword = search.trim()
        }

        if (categoryId !== 'Tất cả') {
          params.categoryId = Number(categoryId)
        }

        if (brand !== 'Tất cả') {
          params.brand = brand
        }

        if (size !== 'Tất cả') {
          params.size = size
        }

        if (minPrice !== '') {
          params.minPrice = Number(minPrice)
        }

        if (maxPrice !== '') {
          params.maxPrice = Number(maxPrice)
        }

        const response = await api.get('/products', { params })

        if (cancelled) return

        const data: ApiProduct[] = response.data?.data || []
        setProducts(data.map(mapProduct))
      } catch (err) {
        console.error('Lỗi lấy sản phẩm:', err)

        if (!cancelled) {
          setError('Không thể tải danh sách sản phẩm. Vui lòng thử lại.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    fetchProducts()

    return () => {
      cancelled = true
    }
  }, [search, categoryId, brand, size, minPrice, maxPrice, sort])

  // CHỌN DANH MỤC
  const selectCategory = (id: string) => {
    setCategoryId(id)

    if (id === 'Tất cả') {
      setSearchParams({})
    } else {
      setSearchParams({ categoryId: id })
    }
  }

  // XÓA BỘ LỌC
  const resetFilters = () => {
    setCategoryId('Tất cả')
    setSearch('')
    setBrand('Tất cả')
    setSize('Tất cả')
    setMinPrice('')
    setMaxPrice('')
    setSort('newest')
    setSearchParams({})
  }

  return (
    <div className="min-h-screen bg-[#F8F7F3]">

      {/* TIÊU ĐỀ */}
      <section className="max-w-7xl mx-auto px-5 pt-12 pb-8">
        <span className="text-blue-600 font-bold text-sm">
          BỘ SƯU TẬP SOLEMATE
        </span>

        <h1 className="text-4xl font-black mt-3">
          Khám phá giày của bạn
        </h1>

        <p className="text-gray-500 mt-3">
          Tìm kiếm đôi giày phù hợp với phong cách riêng của bạn.
        </p>
      </section>

      {/* THANH TÌM KIẾM */}
      <section className="max-w-7xl mx-auto px-5">
        <div className="bg-white rounded-2xl p-4 flex items-center
          gap-3 shadow-sm">

          <Search className="text-gray-400 shrink-0" />

          <input
            type="text"
            placeholder="Tìm tên giày hoặc thương hiệu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 min-w-0 outline-none"
          />

          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl
              font-semibold transition ${
                showFilters
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-600'
              }`}
          >
            <SlidersHorizontal size={19} />
            <span className="hidden sm:inline">Bộ lọc</span>
          </button>
        </div>
      </section>

      {/* BỘ LỌC NÂNG CAO */}
      {showFilters && (
        <section className="max-w-7xl mx-auto px-5 pt-5">
          <div className="bg-white rounded-2xl p-6 shadow-sm">

            <div className="flex justify-between items-center mb-6">
              <h2 className="font-black text-xl">
                Bộ lọc sản phẩm
              </h2>

              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="text-gray-400 hover:text-gray-700"
                aria-label="Đóng bộ lọc"
              >
                <X />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2
              lg:grid-cols-4 gap-6">

              {/* THƯƠNG HIỆU */}
              <div>
                <label className="font-bold text-sm">
                  Thương hiệu
                </label>

                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-2 outline-none
                    focus:border-blue-600"
                >
                  <option value="Tất cả">Tất cả thương hiệu</option>
                  <option value="Nike">Nike</option>
                  <option value="Adidas">Adidas</option>
                  <option value="ASICS">ASICS</option>
                  <option value="Puma">Puma</option>
                </select>
              </div>

              {/* SIZE */}
              <div>
                <label className="font-bold text-sm">
                  Kích cỡ giày
                </label>

                <select
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-2 outline-none
                    focus:border-blue-600"
                >
                  <option value="Tất cả">Tất cả kích cỡ</option>

                  {[38, 39, 40, 41, 42, 43].map((item) => (
                    <option key={item} value={item}>
                      Size {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* GIÁ THẤP NHẤT */}
              <div>
                <label className="font-bold text-sm">
                  Giá thấp nhất (VNĐ)
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="Ví dụ: 1000000"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-2 outline-none
                    focus:border-blue-600"
                />
              </div>

              {/* GIÁ CAO NHẤT */}
              <div>
                <label className="font-bold text-sm">
                  Giá cao nhất (VNĐ)
                </label>

                <input
                  type="number"
                  min="0"
                  placeholder="Ví dụ: 4000000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full border rounded-xl p-3 mt-2 outline-none
                    focus:border-blue-600"
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-2 px-5 py-3
                  rounded-xl border font-semibold hover:bg-gray-50"
              >
                <RotateCcw size={17} />
                Xóa bộ lọc
              </button>

              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="bg-blue-600 text-white px-6 py-3
                  rounded-xl font-bold hover:bg-blue-700"
              >
                Đóng bộ lọc
              </button>
            </div>
          </div>
        </section>
      )}

      {/* DANH MỤC */}
      <section className="max-w-7xl mx-auto px-5 py-8">
        <div className="flex flex-wrap gap-3">

          <button
            type="button"
            onClick={() => selectCategory('Tất cả')}
            className={`px-6 py-3 rounded-full font-semibold
              transition ${
                categoryId === 'Tất cả'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-blue-50'
              }`}
          >
            Tất cả
          </button>

          {categories.map((item) => (
            <button
              type="button"
              key={item.category_id}
              onClick={() => selectCategory(String(item.category_id))}
              className={`px-6 py-3 rounded-full font-semibold
                transition ${
                  categoryId === String(item.category_id)
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-blue-50'
                }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </section>

      {/* DANH SÁCH SẢN PHẨM */}
      <section className="max-w-7xl mx-auto px-5 pb-16">

        <div className="flex flex-wrap justify-between
          items-center gap-4 mb-7">

          <div>
            <h2 className="text-2xl font-black">
              {categoryId === 'Tất cả'
                ? 'Tất cả sản phẩm'
                : categories.find(
                    (item) => String(item.category_id) === categoryId
                  )?.name || 'Sản phẩm theo danh mục'}
            </h2>

            <span className="text-gray-500 text-sm">
              {loading
                ? 'Đang tải sản phẩm...'
                : `Tìm thấy ${products.length} sản phẩm`}
              {' · '}
              {items.length} sản phẩm yêu thích
            </span>
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-white border rounded-xl px-4 py-3
              outline-none focus:border-blue-600"
          >
            <option value="newest">Mới nhất</option>
            <option value="oldest">Cũ nhất</option>
            <option value="price_asc">Giá thấp đến cao</option>
            <option value="price_desc">Giá cao đến thấp</option>
            <option value="name_asc">Tên sản phẩm A - Z</option>
            <option value="name_desc">Tên sản phẩm Z - A</option>
          </select>
        </div>

        {/* ĐANG TẢI */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <p className="text-gray-500">Đang tải danh sách sản phẩm...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <p className="text-red-500">{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 bg-blue-600 text-white
                px-6 py-3 rounded-xl font-bold"
            >
              Tải lại trang
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <ShoppingBag
              size={45}
              className="mx-auto text-gray-300 mb-4"
            />

            <h3 className="font-bold text-xl">
              Không tìm thấy sản phẩm
            </h3>

            <p className="text-gray-500 mt-2">
              Hãy thử thay đổi từ khóa hoặc bộ lọc của bạn.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 bg-blue-600 text-white
                px-6 py-3 rounded-xl font-bold"
            >
              Xóa tất cả bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2
            lg:grid-cols-3 gap-7">

            {products.map((product) => {
              const favorite = isFavorite(product.id)

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl p-4
                    shadow-sm hover:shadow-xl transition"
                >

                  {/* HÌNH ẢNH */}
                  <div className="relative overflow-hidden
                    rounded-2xl bg-gray-100">

                    <Link
                      to={`/products/${product.id}`}
                      className="block"
                      aria-label={`Xem chi tiết ${product.name}`}
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-64 object-cover
                          hover:scale-105 transition duration-500 cursor-pointer"
                      />
                    </Link>

                    <span className="absolute top-4 left-4
                      bg-white px-3 py-2 rounded-full text-xs font-bold">
                      {product.tag}
                    </span>

                    {/* NÚT YÊU THÍCH */}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product)}
                      aria-label={
                        favorite
                          ? 'Bỏ khỏi danh sách yêu thích'
                          : 'Thêm vào danh sách yêu thích'
                      }
                      title={
                        favorite
                          ? 'Bỏ yêu thích'
                          : 'Thêm vào yêu thích'
                      }
                      className={`absolute top-4 right-4
                        bg-white p-3 rounded-full shadow-sm
                        transition ${
                          favorite
                            ? 'text-red-500'
                            : 'text-gray-600 hover:text-red-500'
                        }`}
                    >
                      <Heart
                        size={19}
                        fill={favorite ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>

                  {/* THÔNG TIN SẢN PHẨM */}
                  <div className="pt-5">

                    <p className="text-xs text-gray-400 font-bold">
                      {product.brand}
                    </p>

                    <Link to={`/products/${product.id}`}>
                      <h3 className="font-bold text-lg mt-2
                        hover:text-blue-600 cursor-pointer transition">
                        {product.name}
                      </h3>
                    </Link>

                    <p className="text-gray-400 text-xs mt-1">
                      {product.category}
                      {product.sizes.length > 0
                        ? ` · Size ${product.sizes.join(', ')}`
                        : ''}
                    </p>

                    <div className="flex items-center gap-1
                      text-orange-400 mt-2">

                      {[1, 2, 3, 4, 5].map((item) => (
                        <Star
                          key={item}
                          size={15}
                          fill="currentColor"
                        />
                      ))}
                    </div>

                    <div className="flex justify-between
                      items-center mt-5">

                      <span className="text-xl font-black
                        text-blue-600">
                        {formatPrice(product.price)}
                      </span>

                      <Link
                        to={`/products/${product.id}`}
                        className="bg-gray-900 text-white p-3
                          rounded-xl hover:bg-blue-600 transition"
                        aria-label="Xem chi tiết"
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
    </div>
  )
}

export default ProductsPage
