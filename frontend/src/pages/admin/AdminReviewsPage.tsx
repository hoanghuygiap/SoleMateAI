
import { useCallback, useEffect, useState } from 'react'
import {
  Search,
  RefreshCw,
  Star,
  MessageSquare,
  Trash2,
  Eye,
  X,
  User,
  Package,
  CalendarDays,
  Filter,
} from 'lucide-react'
import api from '../../services/api'

interface Review {
  review_id: number
  user_id: number
  product_id: number
  order_id: number | null
  rating: number
  fit_feedback: string | null
  comment: string | null
  created_at: string
  full_name: string
  email: string
  avatar_url?: string | null
  product_name: string
}

interface ReviewStatistics {
  total_reviews: number
  average_rating: number
  five_star: number
  four_star: number
  three_star: number
  two_star: number
  one_star: number
}

const emptyStatistics: ReviewStatistics = {
  total_reviews: 0,
  average_rating: 0,
  five_star: 0,
  four_star: 0,
  three_star: 0,
  two_star: 0,
  one_star: 0,
}

const fitFeedbackLabels: Record<string, string> = {
  chat_mui: 'Chật mũi',
  vua_van: 'Vừa vặn',
  hoi_rong: 'Hơi rộng',
  qua_rong: 'Quá rộng',
  qua_chat: 'Quá chật',
}

function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [statistics, setStatistics] =
    useState<ReviewStatistics>(emptyStatistics)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [ratingFilter, setRatingFilter] = useState('all')

  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(0)

  const [selectedReview, setSelectedReview] =
    useState<Review | null>(null)

  // ==========================================
  // LẤY DANH SÁCH ĐÁNH GIÁ
  // ==========================================

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const params: Record<string, string | number> = {
        page,
        limit,
      }

      if (ratingFilter !== 'all') {
        params.rating = Number(ratingFilter)
      }

      if (search) {
        params.search = search
      }

      const response = await api.get('/admin/reviews', {
        params,
      })

      const data = response.data.data

      setReviews(data.reviews || [])
      setTotal(Number(data.total) || 0)
      setTotalPages(Number(data.totalPages) || 0)
      setStatistics(data.statistics || emptyStatistics)
    } catch (err: any) {
      console.error('Load reviews error:', err)

      setError(
        err.response?.data?.message ||
        'Không thể tải danh sách đánh giá!'
      )
    } finally {
      setLoading(false)
    }
  }, [page, limit, ratingFilter, search])

  useEffect(() => {
    loadReviews()
  }, [loadReviews])

  // ==========================================
  // TÌM KIẾM
  // ==========================================

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  // ==========================================
  // LỌC THEO SỐ SAO
  // ==========================================

  const handleRatingChange = (value: string) => {
    setRatingFilter(value)
    setPage(1)
  }

  // ==========================================
  // XÓA ĐÁNH GIÁ
  // ==========================================

  const handleDelete = async (review: Review) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa đánh giá #${review.review_id} của khách hàng ${review.full_name}?\n\nThao tác này không thể hoàn tác.`
    )

    if (!confirmed) return

    try {
      await api.delete(`/reviews/${review.review_id}`)

      alert('Xóa đánh giá thành công!')

      if (selectedReview?.review_id === review.review_id) {
        setSelectedReview(null)
      }

      // Nếu xóa bản ghi cuối của trang hiện tại,
      // chuyển về trang trước để tránh trang trống.
      if (reviews.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        await loadReviews()
      }
    } catch (err: any) {
      console.error('Delete review error:', err)

      alert(
        err.response?.data?.message ||
        'Không thể xóa đánh giá!'
      )
    }
  }

  // ==========================================
  // ĐỊNH DẠNG NGÀY
  // ==========================================

  const formatDate = (date: string) => {
    if (!date) return '—'

    return new Date(date).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // ==========================================
  // HIỂN THỊ SAO
  // ==========================================

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={15}
            className={
              star <= rating
                ? 'fill-amber-400 text-amber-400'
                : 'text-slate-200'
            }
          />
        ))}
      </div>
    )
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
            Quản lý đánh giá
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Theo dõi và quản lý đánh giá của khách hàng về sản phẩm.
          </p>
        </div>

        <button
          onClick={loadReviews}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? 'animate-spin' : ''}
          />
          Làm mới
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <MessageSquare size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Tổng đánh giá
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {statistics.total_reviews}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-100 p-3 text-amber-500">
              <Star size={23} className="fill-amber-400" />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Điểm trung bình
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {Number(statistics.average_rating).toFixed(1)} / 5
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <Star size={23} className="fill-green-500" />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Đánh giá 5 sao
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {statistics.five_star}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <Star size={23} />
            </div>

            <div>
              <p className="text-sm text-slate-500">
                Đánh giá 1 sao
              </p>

              <p className="text-2xl font-bold text-slate-800">
                {statistics.one_star}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* RATING BREAKDOWN */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-slate-800">
          Phân bố đánh giá
        </h2>

        <div className="space-y-3">
          {[
            { star: 5, count: Number(statistics.five_star) },
            { star: 4, count: Number(statistics.four_star) },
            { star: 3, count: Number(statistics.three_star) },
            { star: 2, count: Number(statistics.two_star) },
            { star: 1, count: Number(statistics.one_star) },
          ].map((item) => {
            const percentage = statistics.total_reviews > 0
              ? (item.count / Number(statistics.total_reviews)) * 100
              : 0

            return (
              <div
                key={item.star}
                className="flex items-center gap-3"
              >
                <div className="flex w-14 items-center gap-1 text-sm font-medium text-slate-600">
                  {item.star}
                  <Star
                    size={14}
                    className="fill-amber-400 text-amber-400"
                  />
                </div>

                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-10 text-right text-sm text-slate-500">
                  {item.count}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      {/* REVIEW LIST */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* SEARCH AND FILTER */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              Danh sách đánh giá
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Tìm kiếm, xem chi tiết và quản lý đánh giá.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <form
              onSubmit={handleSearch}
              className="relative flex"
            >
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Tên khách, sản phẩm, nội dung..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100 sm:w-72"
              />

              <button
                type="submit"
                className="ml-2 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white transition hover:bg-orange-600"
              >
                Tìm
              </button>
            </form>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={ratingFilter}
                onChange={(e) => handleRatingChange(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-8 text-sm outline-none focus:border-orange-400 sm:w-44"
              >
                <option value="all">Tất cả số sao</option>
                <option value="5">5 sao</option>
                <option value="4">4 sao</option>
                <option value="3">3 sao</option>
                <option value="2">2 sao</option>
                <option value="1">1 sao</option>
              </select>
            </div>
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
          <table className="w-full min-w-[1000px] text-left">

            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Khách hàng</th>
                <th className="px-5 py-4">Sản phẩm</th>
                <th className="px-5 py-4">Đánh giá</th>
                <th className="px-5 py-4">Nội dung</th>
                <th className="px-5 py-4">Ngày đánh giá</th>
                <th className="px-5 py-4 text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Đang tải danh sách đánh giá...
                  </td>
                </tr>
              ) : reviews.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Không tìm thấy đánh giá nào.
                  </td>
                </tr>
              ) : (
                reviews.map((review) => (
                  <tr
                    key={review.review_id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* CUSTOMER */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {review.avatar_url ? (
                          <img
                            src={review.avatar_url}
                            alt={review.full_name}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                            {(review.full_name || 'K')
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-slate-800">
                            {review.full_name || 'Khách hàng'}
                          </p>

                          <p className="text-xs text-slate-500">
                            {review.email}
                          </p>

                          <p className="text-xs text-slate-400">
                            ID: #{review.user_id}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* PRODUCT */}
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-700">
                        {review.product_name}
                      </p>

                      <p className="text-xs text-slate-400">
                        Sản phẩm #{review.product_id}
                      </p>
                    </td>

                    {/* RATING */}
                    <td className="px-5 py-4">
                      <div className="space-y-1">
                        {renderStars(review.rating)}

                        <span className="text-xs font-semibold text-slate-600">
                          {review.rating}/5
                        </span>
                      </div>
                    </td>

                    {/* COMMENT */}
                    <td className="max-w-xs px-5 py-4">
                      <p className="line-clamp-2 text-sm text-slate-600">
                        {review.comment || 'Không có nội dung'}
                      </p>
                    </td>

                    {/* DATE */}
                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(review.created_at)}
                    </td>

                    {/* ACTIONS */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setSelectedReview(review)}
                          title="Xem chi tiết"
                          className="rounded-lg bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(review)}
                          title="Xóa đánh giá"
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

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-500">
            Tổng cộng <strong>{total}</strong> đánh giá
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((current) => current - 1)}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Trước
            </button>

            <span className="px-2 text-sm text-slate-600">
              Trang {page} / {Math.max(totalPages, 1)}
            </span>

            <button
              onClick={() => setPage((current) => current + 1)}
              disabled={page >= totalPages || loading || totalPages === 0}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sau
            </button>
          </div>
        </div>
      </div>

      {/* REVIEW DETAIL MODAL */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Chi tiết đánh giá
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Mã đánh giá #{selectedReview.review_id}
                </p>
              </div>

              <button
                onClick={() => setSelectedReview(null)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">

              {/* CUSTOMER */}
              <div className="flex items-center gap-3">
                {selectedReview.avatar_url ? (
                  <img
                    src={selectedReview.avatar_url}
                    alt={selectedReview.full_name}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                    <User size={22} />
                  </div>
                )}

                <div>
                  <p className="font-semibold text-slate-800">
                    {selectedReview.full_name}
                  </p>

                  <p className="text-sm text-slate-500">
                    {selectedReview.email}
                  </p>
                </div>
              </div>

              {/* PRODUCT */}
              <div className="rounded-xl bg-slate-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-slate-500">
                  <Package size={17} />
                  <span className="text-xs font-semibold uppercase">
                    Sản phẩm
                  </span>
                </div>

                <p className="font-semibold text-slate-800">
                  {selectedReview.product_name}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Mã sản phẩm #{selectedReview.product_id}
                </p>
              </div>

              {/* RATING */}
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  Mức đánh giá
                </p>

                <div className="flex items-center gap-3">
                  {renderStars(selectedReview.rating)}

                  <span className="font-bold text-slate-800">
                    {selectedReview.rating}/5
                  </span>
                </div>
              </div>

              {/* FIT FEEDBACK */}
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  Phản hồi độ vừa chân
                </p>

                <span className="inline-block rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700">
                  {selectedReview.fit_feedback
                    ? fitFeedbackLabels[selectedReview.fit_feedback] ||
                      selectedReview.fit_feedback
                    : 'Chưa cung cấp'}
                </span>
              </div>

              {/* COMMENT */}
              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  Nội dung đánh giá
                </p>

                <div className="min-h-24 whitespace-pre-wrap rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-700">
                  {selectedReview.comment || 'Khách hàng không để lại nội dung.'}
                </div>
              </div>

              {/* ORDER AND DATE */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">
                    Mã đơn hàng
                  </p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedReview.order_id
                      ? `#${selectedReview.order_id}`
                      : 'Không liên kết'}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <CalendarDays size={13} />
                    Ngày đánh giá
                  </div>

                  <p className="mt-1 font-semibold text-slate-800">
                    {formatDate(selectedReview.created_at)}
                  </p>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row">
                <button
                  onClick={() => setSelectedReview(null)}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Đóng
                </button>

                <button
                  onClick={() => handleDelete(selectedReview)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-600"
                >
                  <Trash2 size={17} />
                  Xóa đánh giá
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminReviewsPage
