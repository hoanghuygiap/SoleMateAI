
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShoppingCart,
  DollarSign,
  Users,
  Package,
  TrendingUp,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  ArrowUpRight,
  BarChart3,
  Boxes,
} from 'lucide-react'

import api from '../../services/api'

// =====================================================
// TYPES
// =====================================================

type DashboardData = {
  revenue: {
    total_revenue: number | string
    completed_orders: number | string
  }
  orders: {
    total_orders: number | string
    pending_orders: number | string
    confirmed_orders: number | string
    shipping_orders: number | string
    completed_orders: number | string
    cancelled_orders: number | string
  }
  products: {
    total_products: number | string
    active_products: number | string
    inactive_products: number | string
  }
  users: {
    total_users: number | string
    total_customers: number | string
    total_admins: number | string
    active_users: number | string
    inactive_users: number | string
  }
  lowStock: {
    low_stock_products: number | string
  }
  recentOrders: RecentOrder[]
  topProducts: TopProduct[]
}

type RecentOrder = {
  order_id: number
  user_id: number
  full_name: string
  total_amount: number | string
  status: string
  created_at: string
}

type TopProduct = {
  product_id: number
  product_name: string
  total_sold: number | string
  total_revenue: number | string
}

type RevenueItem = {
  month: string
  total_orders: number | string
  revenue: number | string
}

// =====================================================
// HELPERS
// =====================================================

const formatCurrency = (value: number | string | null | undefined) =>
  Number(value || 0).toLocaleString('vi-VN') + 'đ'

const formatNumber = (value: number | string | null | undefined) =>
  Number(value || 0).toLocaleString('vi-VN')

const formatDate = (value: string) => {
  if (!value) return '—'

  return new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const statusLabels: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
}

const statusStyles: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  shipping: 'bg-purple-100 text-purple-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

const getErrorMessage = (error: any) =>
  error?.response?.data?.message ||
  error?.message ||
  'Không thể tải dữ liệu tổng quan. Vui lòng thử lại.'

const formatMonth = (value: string) => {
  if (!value) return ''

  const [year, month] = value.split('-')
  return `${month}/${year}`
}

// =====================================================
// COMPONENT
// =====================================================

function AdminDashboardPage() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [revenueData, setRevenueData] = useState<RevenueItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // =====================================================
  // LOAD DASHBOARD
  // =====================================================

  const fetchDashboard = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const [dashboardResponse, revenueResponse] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/statistics/revenue'),
      ])

      setDashboard(dashboardResponse.data?.data || null)
      setRevenueData(revenueResponse.data?.data || [])
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
  }, [fetchDashboard])

  // =====================================================
  // REVENUE CHART
  // =====================================================

  const chartData = useMemo(() => {
    const data = [...revenueData]
    const maxRevenue = Math.max(
      ...data.map((item) => Number(item.revenue || 0)),
      0
    )

    return {
      maxRevenue,
      items: data,
    }
  }, [revenueData])

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center">
        <RefreshCw className="animate-spin text-orange-500" size={36} />
        <p className="mt-4 text-sm text-slate-500">
          Đang tải dữ liệu tổng quan...
        </p>
      </div>
    )
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error || !dashboard) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <AlertTriangle className="mx-auto text-red-500" size={40} />

        <h2 className="mt-4 text-lg font-bold text-slate-800">
          Không thể tải trang tổng quan
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error || 'Không tìm thấy dữ liệu Dashboard.'}
        </p>

        <button
          type="button"
          onClick={fetchDashboard}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
        >
          <RefreshCw size={17} />
          Thử tải lại
        </button>
      </div>
    )
  }

  const revenue = Number(dashboard.revenue?.total_revenue || 0)
  const totalOrders = Number(dashboard.orders?.total_orders || 0)
  const totalCustomers = Number(dashboard.users?.total_customers || 0)
  const totalProducts = Number(dashboard.products?.total_products || 0)
  const lowStock = Number(
    dashboard.lowStock?.low_stock_products || 0
  )

  const orderStatuses = [
    {
      label: 'Chờ xác nhận',
      value: Number(dashboard.orders?.pending_orders || 0),
      icon: Clock,
      color: 'bg-yellow-100 text-yellow-600',
      bar: 'bg-yellow-400',
    },
    {
      label: 'Đã xác nhận',
      value: Number(dashboard.orders?.confirmed_orders || 0),
      icon: CheckCircle2,
      color: 'bg-blue-100 text-blue-600',
      bar: 'bg-blue-500',
    },
    {
      label: 'Đang giao',
      value: Number(dashboard.orders?.shipping_orders || 0),
      icon: Truck,
      color: 'bg-purple-100 text-purple-600',
      bar: 'bg-purple-500',
    },
    {
      label: 'Hoàn thành',
      value: Number(dashboard.orders?.completed_orders || 0),
      icon: CheckCircle2,
      color: 'bg-green-100 text-green-600',
      bar: 'bg-green-500',
    },
    {
      label: 'Đã hủy',
      value: Number(dashboard.orders?.cancelled_orders || 0),
      icon: XCircle,
      color: 'bg-red-100 text-red-600',
      bar: 'bg-red-500',
    },
  ]

  const today = new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })

  return (
    <div className="space-y-7">
      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Tổng quan hệ thống
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Chào mừng bạn đến với trang quản trị SoleMate AI.
          </p>

          <p className="mt-2 text-xs capitalize text-slate-400">
            {today}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
        >
          <RefreshCw size={17} />
          Làm mới dữ liệu
        </button>
      </div>

      {/* ================================================= */}
      {/* KPI CARDS */}
      {/* ================================================= */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: 'Tổng doanh thu',
            value: formatCurrency(revenue),
            description: 'Từ các đơn hàng hoàn thành',
            icon: DollarSign,
            color: 'bg-orange-100 text-orange-600',
          },
          {
            title: 'Tổng đơn hàng',
            value: formatNumber(totalOrders),
            description: 'Tất cả trạng thái đơn hàng',
            icon: ShoppingCart,
            color: 'bg-blue-100 text-blue-600',
          },
          {
            title: 'Khách hàng',
            value: formatNumber(totalCustomers),
            description: 'Tổng tài khoản khách hàng',
            icon: Users,
            color: 'bg-purple-100 text-purple-600',
          },
          {
            title: 'Sản phẩm',
            value: formatNumber(totalProducts),
            description: `${formatNumber(dashboard.products?.active_products)} sản phẩm đang hoạt động`,
            icon: Package,
            color: 'bg-green-100 text-green-600',
          },
        ].map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={24} />
                </div>

                <TrendingUp className="text-slate-300" size={21} />
              </div>

              <p className="mt-5 text-sm text-slate-500">
                {item.title}
              </p>

              <h3 className="mt-1 break-words text-2xl font-bold text-slate-800">
                {item.value}
              </h3>

              <p className="mt-2 text-xs text-slate-400">
                {item.description}
              </p>
            </div>
          )
        })}
      </div>

      {/* ================================================= */}
      {/* REVENUE CHART */}
      {/* ================================================= */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Biểu đồ doanh thu
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Doanh thu theo tháng trong 12 tháng gần nhất
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            <span className="h-3 w-3 rounded-sm bg-orange-500" />
            Doanh thu
          </div>
        </div>

        {chartData.items.length === 0 ? (
          <div className="mt-6 flex min-h-[230px] flex-col items-center justify-center rounded-xl bg-slate-50">
            <BarChart3 size={38} className="text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-500">
              Chưa có dữ liệu doanh thu trong khoảng thời gian này
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Doanh thu chỉ được tính từ đơn hàng hoàn thành
            </p>
          </div>
        ) : (
          <div className="mt-8">
            <div className="mb-3 flex justify-between text-xs text-slate-400">
              <span>Doanh thu cao nhất</span>
              <span>{formatCurrency(chartData.maxRevenue)}</span>
            </div>

            <div className="flex h-56 items-end gap-2 border-b border-l border-slate-200 px-2 sm:gap-4">
              {chartData.items.map((item) => {
                const amount = Number(item.revenue || 0)
                const height =
                  chartData.maxRevenue > 0
                    ? Math.max((amount / chartData.maxRevenue) * 100, 2)
                    : 0

                return (
                  <div
                    key={item.month}
                    className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end"
                    title={`${formatMonth(item.month)}: ${formatCurrency(amount)}`}
                  >
                    <span className="mb-2 hidden text-[10px] font-semibold text-slate-500 group-hover:block sm:text-xs">
                      {formatCurrency(amount)}
                    </span>

                    <div className="flex h-full w-full items-end justify-center">
                      <div
                        className="w-full max-w-12 rounded-t-md bg-orange-500 transition-all duration-300 group-hover:bg-orange-600"
                        style={{ height: `${height}%` }}
                      />
                    </div>

                    <span className="mt-3 whitespace-nowrap text-[10px] text-slate-500 sm:text-xs">
                      {formatMonth(item.month)}
                    </span>
                  </div>
                )
              })}
            </div>

            <div className="mt-5 flex flex-wrap justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500">
                  Tổng doanh thu toàn hệ thống
                </p>
                <p className="mt-1 text-xl font-bold text-orange-600">
                  {formatCurrency(revenue)}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs text-slate-500">
                  Đơn hàng hoàn thành
                </p>
                <p className="mt-1 text-xl font-bold text-slate-800">
                  {formatNumber(dashboard.revenue?.completed_orders)}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================================================= */}
      {/* ORDER STATUS */}
      {/* ================================================= */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-bold text-slate-800">
            Tình trạng đơn hàng
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Tổng hợp số lượng đơn hàng theo trạng thái
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {orderStatuses.map((item) => {
            const Icon = item.icon
            const percentage =
              totalOrders > 0
                ? (item.value / totalOrders) * 100
                : 0

            return (
              <div
                key={item.label}
                className="rounded-xl border border-slate-100 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <div className={`rounded-lg p-2 ${item.color}`}>
                    <Icon size={20} />
                  </div>

                  <span className="text-xs font-semibold text-slate-400">
                    {percentage.toFixed(1)}%
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-500">
                  {item.label}
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-800">
                  {formatNumber(item.value)}
                </p>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${item.bar}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* ================================================= */}
      {/* QUICK OVERVIEW */}
      {/* ================================================= */}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-green-100 p-3 text-green-600">
            <Boxes size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Sản phẩm đang hoạt động
            </p>
            <p className="text-2xl font-bold text-slate-800">
              {formatNumber(dashboard.products?.active_products)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
            <AlertTriangle size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Sản phẩm sắp hết hàng
            </p>
            <p className="text-2xl font-bold text-slate-800">
              {formatNumber(lowStock)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
            <Users size={25} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Người dùng đang hoạt động
            </p>
            <p className="text-2xl font-bold text-slate-800">
              {formatNumber(dashboard.users?.active_users)}
            </p>
          </div>
        </div>
      </div>

      {/* ================================================= */}
      {/* RECENT ORDERS */}
      {/* ================================================= */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              Đơn hàng gần đây
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              10 đơn hàng mới nhất trong hệ thống
            </p>
          </div>

          <Link
            to="/admin/orders"
            className="flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            Xem tất cả
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Mã đơn</th>
                <th className="px-5 py-4">Khách hàng</th>
                <th className="px-5 py-4">Ngày đặt</th>
                <th className="px-5 py-4">Tổng tiền</th>
                <th className="px-5 py-4">Trạng thái</th>
              </tr>
            </thead>

            <tbody>
              {dashboard.recentOrders?.length ? (
                dashboard.recentOrders.map((order) => (
                  <tr
                    key={order.order_id}
                    className="border-t border-slate-100 transition hover:bg-slate-50"
                  >
                    <td className="px-5 py-4 font-semibold text-slate-700">
                      #{order.order_id}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {order.full_name || 'Khách hàng'}
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {formatDate(order.created_at)}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-700">
                      {formatCurrency(order.total_amount)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[order.status] ||
                          'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {statusLabels[order.status] || order.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-slate-400"
                  >
                    Chưa có đơn hàng nào.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* ================================================= */}
      {/* TOP PRODUCTS */}
      {/* ================================================= */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h2 className="font-bold text-slate-800">
              Sản phẩm bán chạy
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Top sản phẩm theo số lượng bán ra
            </p>
          </div>

          <Package className="text-orange-500" size={23} />
        </div>

        <div className="divide-y divide-slate-100">
          {dashboard.topProducts?.length ? (
            dashboard.topProducts.map((product, index) => (
              <div
                key={`${product.product_id}-${index}`}
                className="flex items-center justify-between gap-4 p-5"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 font-bold text-orange-600">
                    {index + 1}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-800">
                      {product.product_name}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Đã bán: {formatNumber(product.total_sold)}
                    </p>
                  </div>
                </div>

                <p className="shrink-0 text-sm font-bold text-orange-600">
                  {formatCurrency(product.total_revenue)}
                </p>
              </div>
            ))
          ) : (
            <div className="p-8 text-center text-sm text-slate-400">
              Chưa có sản phẩm bán chạy.
              <p className="mt-1 text-xs">
                Sản phẩm chỉ được thống kê khi đơn hàng hoàn thành.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ================================================= */}
      {/* FOOTER */}
      {/* ================================================= */}

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-orange-100 bg-orange-50 p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-bold text-slate-800">
            Quản lý hệ thống SoleMate AI
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Truy cập nhanh các chức năng quản trị.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/products"
            className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
          >
            Quản lý sản phẩm
          </Link>

          <Link
            to="/admin/orders"
            className="rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600"
          >
            Quản lý đơn hàng
          </Link>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboardPage
