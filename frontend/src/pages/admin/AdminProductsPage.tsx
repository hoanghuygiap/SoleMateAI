
import { useEffect, useMemo, useState } from 'react'
import {
  Search,
  Plus,
  RefreshCw,
  Edit,
  Trash2,
  Package,
  X,
  Star,
  Layers,
  Boxes,
  Eye,
  Save,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react'

import api from '../../services/api'

// =====================================================
// TYPES
// =====================================================

type Category = {
  category_id: number
  name: string
}

type Variant = {
  variant_id: number
  product_id: number
  size: string
  color: string
  sku: string
  stock_quantity: number
  price_override: number | string | null
  image_url?: string | null
  is_active?: boolean
}

type Product = {
  product_id: number
  category_id: number | null
  category_name?: string
  name: string
  brand: string
  image_url?: string | null
  description?: string
  base_price: number | string
  is_featured: boolean
  is_active: boolean
  created_at?: string
  variants?: Variant[]
}

type Pagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

type ProductForm = {
  categoryId: string
  name: string
  brand: string
  description: string
  basePrice: string
  imageUrl: string
  isFeatured: boolean
}

type VariantForm = {
  size: string
  color: string
  sku: string
  stockQuantity: string
  priceOverride: string
  imageUrl: string
}

const emptyProductForm: ProductForm = {
  categoryId: '',
  name: '',
  brand: '',
  description: '',
  basePrice: '',
  imageUrl: '',
  isFeatured: false,
}

const emptyVariantForm: VariantForm = {
  size: '',
  color: '',
  sku: '',
  stockQuantity: '0',
  priceOverride: '',
  imageUrl: '',
}

// =====================================================
// HELPERS
// =====================================================

const formatCurrency = (value: number | string | null | undefined) =>
  Number(value || 0).toLocaleString('vi-VN') + 'đ'

const getErrorMessage = (error: any) =>
  error?.response?.data?.message ||
  error?.message ||
  'Đã xảy ra lỗi. Vui lòng thử lại.'

// =====================================================
// COMPONENT
// =====================================================

function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  })

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [productForm, setProductForm] = useState<ProductForm>(
    emptyProductForm
  )

  // Variant modal
  const [variantModalOpen, setVariantModalOpen] = useState(false)
  const [variantProduct, setVariantProduct] = useState<Product | null>(null)
  const [variants, setVariants] = useState<Variant[]>([])
  const [variantLoading, setVariantLoading] = useState(false)
  const [variantFormOpen, setVariantFormOpen] = useState(false)
  const [editingVariant, setEditingVariant] = useState<Variant | null>(null)
  const [variantForm, setVariantForm] = useState<VariantForm>(
    emptyVariantForm
  )

  // =====================================================
  // LOAD CATEGORIES
  // =====================================================

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories')
      setCategories(response.data.data || [])
    } catch (err) {
      console.error('Lỗi tải danh mục:', err)
    }
  }

  // =====================================================
  // LOAD PRODUCTS
  // =====================================================

  const fetchProducts = async (page = pagination.page) => {
    setLoading(true)
    setError('')

    try {
      const params: Record<string, any> = {
        page,
        limit: pagination.limit,
        sort: 'newest',
      }

      if (search.trim()) {
        params.keyword = search.trim()
      }

      if (categoryFilter !== 'all') {
        params.categoryId = categoryFilter
      }

      const response = await api.get('/products', { params })

      setProducts(response.data.data || [])

      if (response.data.pagination) {
        setPagination(response.data.pagination)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchProducts(1)
    }, 300)

    return () => window.clearTimeout(timer)
  }, [search, categoryFilter])

  useEffect(() => {
    fetchProducts(pagination.page)
  }, [pagination.page])

  // =====================================================
  // PRODUCT MODAL
  // =====================================================

  const openCreateProduct = () => {
    setEditingProduct(null)
    setProductForm(emptyProductForm)
    setProductModalOpen(true)
    setError('')
  }

  const openEditProduct = (product: Product) => {
    setEditingProduct(product)

    setProductForm({
      categoryId: product.category_id
        ? String(product.category_id)
        : '',
      name: product.name,
      brand: product.brand,
      description: product.description || '',
      basePrice: String(product.base_price),
      imageUrl: product.image_url || '',
      isFeatured: product.is_featured,
    })

    setProductModalOpen(true)
    setError('')
  }

  const handleProductSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const payload = {
        categoryId: productForm.categoryId
          ? Number(productForm.categoryId)
          : null,
        name: productForm.name.trim(),
        brand: productForm.brand.trim(),
        description: productForm.description.trim(),
        basePrice: Number(productForm.basePrice),
        imageUrl: productForm.imageUrl.trim(),
        isFeatured: productForm.isFeatured,
      }

      if (editingProduct) {
        await api.put(
          `/products/${editingProduct.product_id}`,
          payload
        )

        setSuccess('Cập nhật sản phẩm thành công.')
      } else {
        await api.post('/products', payload)
        setSuccess('Thêm sản phẩm thành công.')
      }

      setProductModalOpen(false)
      await fetchProducts(1)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  // =====================================================
  // HIDE PRODUCT
  // =====================================================

  const handleHideProduct = async (product: Product) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn ẩn sản phẩm "${product.name}"?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await api.delete(`/products/${product.product_id}`)

      setSuccess('Đã ẩn sản phẩm thành công.')
      await fetchProducts(1)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  // =====================================================
  // VARIANT MANAGEMENT
  // =====================================================

  const fetchVariants = async (productId: number) => {
    setVariantLoading(true)

    try {
      const response = await api.get(
        `/products/${productId}/variants`
      )

      setVariants(response.data.data || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setVariantLoading(false)
    }
  }

  const openVariantManager = async (product: Product) => {
    setVariantProduct(product)
    setVariantModalOpen(true)
    setVariantFormOpen(false)
    setEditingVariant(null)
    setError('')

    await fetchVariants(product.product_id)
  }

  const resetVariantForm = () => {
    setVariantForm(emptyVariantForm)
    setEditingVariant(null)
    setVariantFormOpen(false)
  }

  const openCreateVariant = () => {
    setEditingVariant(null)
    setVariantForm(emptyVariantForm)
    setVariantFormOpen(true)
  }

  const openEditVariant = (variant: Variant) => {
    setEditingVariant(variant)

    setVariantForm({
      size: variant.size,
      color: variant.color,
      sku: variant.sku,
      stockQuantity: String(variant.stock_quantity),
      priceOverride:
        variant.price_override === null
          ? ''
          : String(variant.price_override),
      imageUrl: variant.image_url || '',
    })

    setVariantFormOpen(true)
  }

  const handleVariantSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    if (!variantProduct) return

    setSaving(true)
    setError('')

    try {
      const payload = {
        size: variantForm.size.trim(),
        color: variantForm.color.trim(),
        sku: variantForm.sku.trim(),
        stockQuantity: Number(variantForm.stockQuantity),
        priceOverride: variantForm.priceOverride.trim()
          ? Number(variantForm.priceOverride)
          : null,
        imageUrl: variantForm.imageUrl.trim() || null,
      }

      if (editingVariant) {
        await api.put(
          `/variants/${editingVariant.variant_id}`,
          payload
        )
        setSuccess('Cập nhật biến thể thành công.')
      } else {
        await api.post(
          `/products/${variantProduct.product_id}/variants`,
          payload
        )
        setSuccess('Thêm biến thể thành công.')
      }

      resetVariantForm()
      await fetchVariants(variantProduct.product_id)
      await fetchProducts()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteVariant = async (variant: Variant) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa biến thể ${variant.size} - ${variant.color}?`
    )

    if (!confirmed || !variantProduct) return

    setError('')

    try {
      await api.delete(`/variants/${variant.variant_id}`)

      setSuccess('Đã xóa biến thể thành công.')
      await fetchVariants(variantProduct.product_id)
      await fetchProducts()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const handleUpdateStock = async (variant: Variant) => {
    const newStock = window.prompt(
      `Nhập số lượng tồn kho mới cho ${variant.size} - ${variant.color}:`,
      String(variant.stock_quantity)
    )

    if (newStock === null) return

    const stock = Number(newStock)

    if (!Number.isInteger(stock) || stock < 0) {
      setError('Tồn kho phải là số nguyên không âm.')
      return
    }

    try {
      await api.put(`/variants/${variant.variant_id}/stock`, {
        stockQuantity: stock,
      })

      setSuccess('Cập nhật tồn kho thành công.')

      if (variantProduct) {
        await fetchVariants(variantProduct.product_id)
      }

      await fetchProducts()
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  // =====================================================
  // SUMMARY
  // =====================================================

  const totalVariants = useMemo(
    () =>
      products.reduce(
        (sum, product) => sum + (product.variants?.length || 0),
        0
      ),
    [products]
  )

  const totalStock = useMemo(
    () =>
      products.reduce(
        (sum, product) =>
          sum +
          (product.variants || []).reduce(
            (variantSum, variant) =>
              variantSum + Number(variant.stock_quantity || 0),
            0
          ),
        0
      ),
    [products]
  )

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Quản lý sản phẩm
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Quản lý sản phẩm, biến thể và tồn kho SoleMate AI.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fetchProducts()}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Làm mới
          </button>

          <button
            type="button"
            onClick={openCreateProduct}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
          >
            <Plus size={18} />
            Thêm sản phẩm
          </button>
        </div>
      </div>

      {/* ALERT */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>

          <button type="button" onClick={() => setError('')}>
            <X size={18} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <span>{success}</span>

          <button type="button" onClick={() => setSuccess('')}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Package size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Sản phẩm trong trang
              </p>
              <p className="text-2xl font-bold text-slate-800">
                {pagination.total}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-600">
              <Layers size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Biến thể trên trang
              </p>
              <p className="text-2xl font-bold text-slate-800">
                {totalVariants}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <Boxes size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Tồn kho trên trang
              </p>
              <p className="text-2xl font-bold text-slate-800">
                {totalStock.toLocaleString('vi-VN')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PRODUCT TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* FILTER */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-bold text-slate-800">
              Danh sách sản phẩm
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Tìm kiếm, chỉnh sửa và quản lý sản phẩm.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3">
              <Search size={18} className="text-slate-400" />

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPagination((prev) => ({ ...prev, page: 1 }))
                }}
                placeholder="Tìm tên hoặc thương hiệu..."
                className="w-full py-2.5 text-sm outline-none sm:w-64"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPagination((prev) => ({ ...prev, page: 1 }))
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
            >
              <option value="all">Tất cả danh mục</option>

              {categories.map((category) => (
                <option
                  key={category.category_id}
                  value={category.category_id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Sản phẩm</th>
                <th className="px-5 py-4">Danh mục</th>
                <th className="px-5 py-4">Giá bán</th>
                <th className="px-5 py-4">Biến thể</th>
                <th className="px-5 py-4">Tồn kho</th>
                <th className="px-5 py-4">Trạng thái</th>
                <th className="px-5 py-4 text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-500">
                    <RefreshCw
                      size={25}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Đang tải sản phẩm...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-500">
                    <Package
                      size={35}
                      className="mx-auto mb-2 text-slate-300"
                    />
                    Không tìm thấy sản phẩm.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const stock = (product.variants || []).reduce(
                    (sum, variant) =>
                      sum + Number(variant.stock_quantity || 0),
                    0
                  )

                  return (
                    <tr
                      key={product.product_id}
                      className="border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-400">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="h-full w-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none'
                                }}
                              />
                            ) : (
                              <ImageIcon size={22} />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800">
                              {product.name}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {product.brand}
                            </p>

                            {product.is_featured && (
                              <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-orange-500">
                                <Star size={12} fill="currentColor" />
                                Nổi bật
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {product.category_name || 'Chưa phân loại'}
                      </td>

                      <td className="px-5 py-4 font-bold text-slate-800">
                        {formatCurrency(product.base_price)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {product.variants?.length || 0}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`font-semibold ${
                            stock === 0
                              ? 'text-red-600'
                              : stock < 10
                                ? 'text-orange-600'
                                : 'text-green-600'
                          }`}
                        >
                          {stock}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
                          Đang bán
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            title="Quản lý biến thể"
                            onClick={() => openVariantManager(product)}
                            className="rounded-lg bg-purple-50 p-2 text-purple-600 hover:bg-purple-100"
                          >
                            <Layers size={17} />
                          </button>

                          <button
                            type="button"
                            title="Chỉnh sửa"
                            onClick={() => openEditProduct(product)}
                            className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                          >
                            <Edit size={17} />
                          </button>

                          <button
                            type="button"
                            title="Ẩn sản phẩm"
                            onClick={() => handleHideProduct(product)}
                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500">
            Tổng cộng {pagination.total} sản phẩm
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loading}
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  page: prev.page - 1,
                }))
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Trước
            </button>

            <span className="text-sm text-slate-600">
              Trang {pagination.page} / {pagination.totalPages}
            </span>

            <button
              type="button"
              disabled={
                pagination.page >= pagination.totalPages || loading
              }
              onClick={() =>
                setPagination((prev) => ({
                  ...prev,
                  page: prev.page + 1,
                }))
              }
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        </div>
      </div>

      {/* =================================================
          PRODUCT MODAL
      ================================================= */}

      {productModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setProductModalOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Nhập thông tin sản phẩm.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Tên sản phẩm *
                </label>

                <input
                  required
                  value={productForm.name}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      name: e.target.value,
                    })
                  }
                  placeholder="Ví dụ: Nike Air Zoom Pegasus 41"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Thương hiệu *
                  </label>

                  <input
                    required
                    value={productForm.brand}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        brand: e.target.value,
                      })
                    }
                    placeholder="Nike, Adidas..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Giá bán *
                  </label>

                  <input
                    required
                    type="number"
                    min="0"
                    step="1000"
                    value={productForm.basePrice}
                    onChange={(e) =>
                      setProductForm({
                        ...productForm,
                        basePrice: e.target.value,
                      })
                    }
                    placeholder="2500000"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              {/* ẢNH ĐẠI DIỆN SẢN PHẨM */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Ảnh đại diện sản phẩm *
                </label>

                <input
                  required
                  type="url"
                  value={productForm.imageUrl}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      imageUrl: e.target.value,
                    })
                  }
                  placeholder="Dán URL ảnh trực tiếp (https://...)"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />

                {productForm.imageUrl && (
                  <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <p className="mb-2 text-xs font-semibold text-slate-500">
                      XEM TRƯỚC ẢNH SẢN PHẨM
                    </p>
                    <img
                      src={productForm.imageUrl}
                      alt="Ảnh xem trước sản phẩm"
                      className="h-48 w-full rounded-lg object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                      onLoad={(e) => {
                        e.currentTarget.style.display = 'block'
                      }}
                    />
                  </div>
                )}
                <p className="mt-1 text-xs text-slate-500">
                  Nhập URL ảnh trực tiếp. Ảnh này là ảnh đại diện, không phụ thuộc biến thể size/màu.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Danh mục
                </label>

                <select
                  value={productForm.categoryId}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      categoryId: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-500"
                >
                  <option value="">Chọn danh mục</option>

                  {categories.map((category) => (
                    <option
                      key={category.category_id}
                      value={category.category_id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Mô tả sản phẩm
                </label>

                <textarea
                  rows={4}
                  value={productForm.description}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Nhập mô tả sản phẩm..."
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-500"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-orange-50 p-4">
                <input
                  type="checkbox"
                  checked={productForm.isFeatured}
                  onChange={(e) =>
                    setProductForm({
                      ...productForm,
                      isFeatured: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-orange-500"
                />

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Sản phẩm nổi bật
                  </p>
                  <p className="text-xs text-slate-500">
                    Hiển thị trong khu vực sản phẩm nổi bật.
                  </p>
                </div>
              </label>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                >
                  <Save size={17} />
                  {saving ? 'Đang lưu...' : 'Lưu sản phẩm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================
          VARIANT MODAL
      ================================================= */}

      {variantModalOpen && variantProduct && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            setVariantModalOpen(false)
            resetVariantForm()
          }}
        >
          <div
            className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Quản lý biến thể
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {variantProduct.name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setVariantModalOpen(false)
                  resetVariantForm()
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-5">

              {/* ADD BUTTON */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Danh sách size và màu sắc
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Quản lý từng biến thể của sản phẩm.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={openCreateVariant}
                  className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  <Plus size={17} />
                  Thêm biến thể
                </button>
              </div>

              {/* VARIANT FORM */}
              {variantFormOpen && (
                <form
                  onSubmit={handleVariantSubmit}
                  className="space-y-4 rounded-2xl border border-orange-200 bg-orange-50/50 p-5"
                >
                  <h3 className="font-bold text-slate-800">
                    {editingVariant ? 'Chỉnh sửa biến thể' : 'Thêm biến thể mới'}
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Size *
                      </label>

                      <input
                        required
                        value={variantForm.size}
                        onChange={(e) =>
                          setVariantForm({
                            ...variantForm,
                            size: e.target.value,
                          })
                        }
                        placeholder="41"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Màu sắc *
                      </label>

                      <input
                        required
                        value={variantForm.color}
                        onChange={(e) =>
                          setVariantForm({
                            ...variantForm,
                            color: e.target.value,
                          })
                        }
                        placeholder="Đen Trắng"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        SKU *
                      </label>

                      <input
                        required
                        value={variantForm.sku}
                        onChange={(e) =>
                          setVariantForm({
                            ...variantForm,
                            sku: e.target.value,
                          })
                        }
                        placeholder="NIKE-PEG41-BLK-41"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Số lượng tồn kho *
                      </label>

                      <input
                        required
                        type="number"
                        min="0"
                        step="1"
                        value={variantForm.stockQuantity}
                        onChange={(e) =>
                          setVariantForm({
                            ...variantForm,
                            stockQuantity: e.target.value,
                          })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Giá riêng
                      </label>

                      <input
                        type="number"
                        min="0"
                        value={variantForm.priceOverride}
                        onChange={(e) =>
                          setVariantForm({
                            ...variantForm,
                            priceOverride: e.target.value,
                          })
                        }
                        placeholder="Để trống nếu dùng giá gốc"
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        URL ảnh biến thể
                      </label>

                      <input
                        value={variantForm.imageUrl}
                        onChange={(e) =>
                          setVariantForm({
                            ...variantForm,
                            imageUrl: e.target.value,
                          })
                        }
                        placeholder="https://..."
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={resetVariantForm}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600"
                    >
                      Hủy
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-50"
                    >
                      <Save size={17} />
                      {saving ? 'Đang lưu...' : 'Lưu biến thể'}
                    </button>
                  </div>
                </form>
              )}

              {/* VARIANT LIST */}
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Biến thể</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Giá riêng</th>
                      <th className="px-4 py-3">Tồn kho</th>
                      <th className="px-4 py-3 text-center">Thao tác</th>
                    </tr>
                  </thead>

                  <tbody>
                    {variantLoading ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-slate-500"
                        >
                          <RefreshCw
                            size={22}
                            className="mx-auto mb-2 animate-spin"
                          />
                          Đang tải biến thể...
                        </td>
                      </tr>
                    ) : variants.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-slate-500"
                        >
                          Chưa có biến thể. Hãy thêm size và màu sắc.
                        </td>
                      </tr>
                    ) : (
                      variants.map((variant) => (
                        <tr
                          key={variant.variant_id}
                          className="border-t border-slate-100"
                        >
                          <td className="px-4 py-4">
                            <p className="font-semibold text-slate-800">
                              Size {variant.size}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {variant.color}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {variant.sku}
                          </td>

                          <td className="px-4 py-4 text-slate-600">
                            {variant.price_override !== null
                              ? formatCurrency(variant.price_override)
                              : 'Dùng giá gốc'}
                          </td>

                          <td className="px-4 py-4">
                            <span
                              className={`font-bold ${
                                Number(variant.stock_quantity) <= 0
                                  ? 'text-red-600'
                                  : Number(variant.stock_quantity) < 10
                                    ? 'text-orange-600'
                                    : 'text-green-600'
                              }`}
                            >
                              {variant.stock_quantity}
                            </span>
                          </td>

                          <td className="px-4 py-4">
                            <div className="flex justify-center gap-2">
                              <button
                                type="button"
                                title="Cập nhật tồn kho"
                                onClick={() => handleUpdateStock(variant)}
                                className="rounded-lg bg-green-50 p-2 text-green-600 hover:bg-green-100"
                              >
                                <Boxes size={16} />
                              </button>

                              <button
                                type="button"
                                title="Chỉnh sửa biến thể"
                                onClick={() => openEditVariant(variant)}
                                className="rounded-lg bg-blue-50 p-2 text-blue-600 hover:bg-blue-100"
                              >
                                <Edit size={16} />
                              </button>

                              <button
                                type="button"
                                title="Xóa biến thể"
                                onClick={() => handleDeleteVariant(variant)}
                                className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setVariantModalOpen(false)
                    resetVariantForm()
                    fetchProducts()
                  }}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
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

export default AdminProductsPage
