
import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Search,
  RefreshCw,
  Tags,
  CheckCircle,
  XCircle,
  Plus,
  Pencil,
  Trash2,
  X,
  Image as ImageIcon,
  Save,
  Power,
  PowerOff,
} from 'lucide-react'
import api from '../../services/api'

interface Category {
  category_id: number
  name: string
  slug: string
  description: string | null
  image_url: string | null
  is_active: boolean
  created_at?: string
}

interface CategoryForm {
  name: string
  slug: string
  description: string
  imageUrl: string
}

const emptyForm: CategoryForm = {
  name: '',
  slug: '',
  description: '',
  imageUrl: '',
}

// Chuyển tên danh mục thành slug
const createSlug = (value: string) => {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null)

  const [form, setForm] = useState<CategoryForm>(emptyForm)
  const [saving, setSaving] = useState(false)
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false)

  // ==========================================
  // LẤY DANH SÁCH DANH MỤC
  // ==========================================

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get('/categories')

      setCategories(response.data.data || [])
    } catch (err: any) {
      console.error('Load categories error:', err)

      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách danh mục!'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  // ==========================================
  // LỌC DANH MỤC
  // ==========================================

  const filteredCategories = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    return categories.filter((category) => {
      const matchesSearch =
        !keyword ||
        category.name.toLowerCase().includes(keyword) ||
        category.slug.toLowerCase().includes(keyword)

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && category.is_active) ||
        (statusFilter === 'inactive' && !category.is_active)

      return matchesSearch && matchesStatus
    })
  }, [categories, search, statusFilter])

  // ==========================================
  // THỐNG KÊ
  // ==========================================

  const activeCount = categories.filter(
    (category) => category.is_active
  ).length

  const inactiveCount = categories.filter(
    (category) => !category.is_active
  ).length

  // ==========================================
  // MỞ FORM THÊM MỚI
  // ==========================================

  const openCreateModal = () => {
    setEditingCategory(null)
    setForm(emptyForm)
    setSlugManuallyEdited(false)
    setShowModal(true)
  }

  // ==========================================
  // MỞ FORM CHỈNH SỬA
  // ==========================================

  const openEditModal = (category: Category) => {
    setEditingCategory(category)

    setForm({
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || '',
      imageUrl: category.image_url || '',
    })

    setSlugManuallyEdited(true)
    setShowModal(true)
  }

  // ==========================================
  // THAY ĐỔI TÊN VÀ TỰ TẠO SLUG
  // ==========================================

  const handleNameChange = (value: string) => {
    setForm((current) => ({
      ...current,
      name: value,
      slug: slugManuallyEdited
        ? current.slug
        : createSlug(value),
    }))
  }

  // ==========================================
  // ĐÓNG FORM
  // ==========================================

  const closeModal = () => {
    if (saving) return

    setShowModal(false)
    setEditingCategory(null)
    setForm(emptyForm)
    setSlugManuallyEdited(false)
  }

  // ==========================================
  // LƯU DANH MỤC
  // ==========================================

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    const name = form.name.trim()
    const slug = form.slug.trim()
    const imageUrl = form.imageUrl.trim()

    if (!name || !slug) {
      alert('Vui lòng nhập tên và slug danh mục!')
      return
    }

    if (name.length > 100 || slug.length > 100) {
      alert('Tên và slug không được vượt quá 100 ký tự!')
      return
    }

    if (imageUrl) {
      try {
        const parsed = new URL(imageUrl)

        if (!['http:', 'https:'].includes(parsed.protocol)) {
          throw new Error('Invalid URL')
        }
      } catch {
        alert('Đường dẫn hình ảnh phải là URL HTTP hoặc HTTPS hợp lệ!')
        return
      }
    }

    const payload = {
      name,
      slug,
      description: form.description.trim() || null,
      imageUrl: imageUrl || null,
    }

    try {
      setSaving(true)

      if (editingCategory) {
        await api.put(
          `/categories/${editingCategory.category_id}`,
          payload
        )

        alert('Cập nhật danh mục thành công!')
      } else {
        await api.post('/categories', payload)

        alert('Thêm danh mục thành công!')
      }

      closeModal()
      await loadCategories()
    } catch (err: any) {
      console.error('Save category error:', err)

      alert(
        err.response?.data?.message ||
        'Không thể lưu danh mục!'
      )
    } finally {
      setSaving(false)
    }
  }

  // ==========================================
  // BẬT / TẮT DANH MỤC
  // ==========================================

  const handleToggleStatus = async (category: Category) => {
    const nextStatus = !category.is_active

    const confirmed = window.confirm(
      nextStatus
        ? `Bạn có muốn kích hoạt danh mục "${category.name}"?`
        : `Bạn có muốn ngừng hoạt động danh mục "${category.name}"?`
    )

    if (!confirmed) return

    try {
      await api.put(
        `/categories/${category.category_id}`,
        {
          isActive: nextStatus,
        }
      )

      await loadCategories()

      alert(
        nextStatus
          ? 'Đã kích hoạt danh mục!'
          : 'Đã ngừng hoạt động danh mục!'
      )
    } catch (err: any) {
      console.error('Toggle category error:', err)

      alert(
        err.response?.data?.message ||
        'Không thể cập nhật trạng thái danh mục!'
      )
    }
  }

  // ==========================================
  // XÓA DANH MỤC
  // ==========================================

  const handleDelete = async (category: Category) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa danh mục "${category.name}"?\n\nLưu ý: Không thể xóa nếu danh mục đang được sản phẩm sử dụng.`
    )

    if (!confirmed) return

    try {
      await api.delete(
        `/categories/${category.category_id}`
      )

      alert('Xóa danh mục thành công!')

      await loadCategories()
    } catch (err: any) {
      console.error('Delete category error:', err)

      alert(
        err.response?.data?.message ||
        'Không thể xóa danh mục!'
      )
    }
  }

  // ==========================================
  // GIAO DIỆN
  // ==========================================

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Quản lý danh mục
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Quản lý các danh mục sản phẩm giày dép SoleMate AI.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadCategories}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? 'animate-spin' : ''}
            />
            Làm mới
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
          >
            <Plus size={18} />
            Thêm danh mục
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <Tags size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Tổng danh mục
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {categories.length}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <CheckCircle size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Đang hoạt động
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {activeCount}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <XCircle size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Ngừng hoạt động
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {inactiveCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CATEGORY LIST */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* SEARCH AND FILTER */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              Danh sách danh mục
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Tìm kiếm, thêm và quản lý danh mục sản phẩm.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên hoặc slug..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100 sm:w-64"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400"
            >
              <option value="all">Tất cả trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="inactive">Ngừng hoạt động</option>
            </select>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">

            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Danh mục</th>
                <th className="px-5 py-4">Slug</th>
                <th className="px-5 py-4">Mô tả</th>
                <th className="px-5 py-4">Trạng thái</th>
                <th className="px-5 py-4 text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">

              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Đang tải danh sách danh mục...
                  </td>
                </tr>
              ) : filteredCategories.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Không tìm thấy danh mục nào.
                  </td>
                </tr>
              ) : (
                filteredCategories.map((category) => (
                  <tr
                    key={category.category_id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* CATEGORY */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {category.image_url ? (
                          <img
                            src={category.image_url}
                            alt={category.name}
                            className="h-12 w-12 rounded-xl border border-slate-100 object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none'
                            }}
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-500">
                            <ImageIcon size={22} />
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-slate-800">
                            {category.name}
                          </p>

                          <p className="text-xs text-slate-400">
                            ID: #{category.category_id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* SLUG */}
                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-600">
                        {category.slug}
                      </span>
                    </td>

                    {/* DESCRIPTION */}
                    <td className="max-w-xs px-5 py-4">
                      <p className="line-clamp-2 text-sm text-slate-600">
                        {category.description || 'Chưa có mô tả'}
                      </p>
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-4">
                      {category.is_active ? (
                        <span className="rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
                          Đang hoạt động
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700">
                          Ngừng hoạt động
                        </span>
                      )}
                    </td>

                    {/* ACTIONS */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">

                        <button
                          onClick={() => openEditModal(category)}
                          title="Chỉnh sửa"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleToggleStatus(category)}
                          title={
                            category.is_active
                              ? 'Ngừng hoạt động'
                              : 'Kích hoạt'
                          }
                          className={`rounded-lg p-2 transition ${
                            category.is_active
                              ? 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                              : 'bg-green-50 text-green-600 hover:bg-green-100'
                          }`}
                        >
                          {category.is_active ? (
                            <PowerOff size={17} />
                          ) : (
                            <Power size={17} />
                          )}
                        </button>

                        <button
                          onClick={() => handleDelete(category)}
                          title="Xóa danh mục"
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        {/* FOOTER */}
        <div className="border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">
            Hiển thị <strong>{filteredCategories.length}</strong> /
            {' '}<strong>{categories.length}</strong> danh mục
          </p>
        </div>
      </div>

      {/* ======================================
          MODAL THÊM / SỬA DANH MỤC
      ====================================== */}

      {showModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={closeModal}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {editingCategory
                    ? 'Chỉnh sửa danh mục'
                    : 'Thêm danh mục mới'}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Nhập thông tin danh mục sản phẩm.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-6"
            >
              {/* NAME */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Tên danh mục <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  maxLength={100}
                  required
                  placeholder="Ví dụ: Giày chạy bộ"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              {/* SLUG */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Slug <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugManuallyEdited(true)

                    setForm({
                      ...form,
                      slug: createSlug(e.target.value),
                    })
                  }}
                  maxLength={100}
                  required
                  placeholder="giay-chay-bo"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Slug được tự động tạo từ tên danh mục, bạn có thể chỉnh sửa.
                </p>
              </div>

              {/* DESCRIPTION */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Mô tả
                </label>

                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      description: e.target.value,
                    })
                  }
                  rows={3}
                  placeholder="Mô tả về danh mục sản phẩm..."
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              {/* IMAGE URL */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Đường dẫn hình ảnh
                </label>

                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      imageUrl: e.target.value,
                    })
                  }
                  placeholder="https://example.com/category.jpg"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />

                <p className="mt-1 text-xs text-slate-400">
                  Nhập URL hình ảnh HTTP hoặc HTTPS.
                </p>
              </div>

              {/* IMAGE PREVIEW */}
              {form.imageUrl.trim() && (
                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700">
                    Xem trước hình ảnh
                  </p>

                  <img
                    src={form.imageUrl}
                    alt="Xem trước danh mục"
                    className="h-36 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                </div>
              )}

              {/* ACTIONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50"
                >
                  <Save size={17} />
                  {saving
                    ? 'Đang lưu...'
                    : editingCategory
                      ? 'Lưu thay đổi'
                      : 'Thêm danh mục'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCategoriesPage
