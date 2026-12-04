
import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowDownToLine,
  BarChart3,
  CheckCircle2,
  CircleDollarSign,
  ClipboardList,
  Package,
  RefreshCw,
  ShoppingBag,
  Users,
} from 'lucide-react'
import api from '../../services/api'

type ApiResponse<T> = {
  success: boolean
  data: T
  message?: string
}

type RevenueItem = {
  month: string
  total_orders: string | number
  revenue: string | number
}

type OrderItem = {
  status: string
  total_orders: string | number
  total_amount: string | number
}

type ProductStats = {
  total_products: string | number
  active_products: string | number
  inactive_products: string | number
  total_stock: string | number
  total_categories: string | number
}

type UserStats = {
  total_users: string | number
  total_customers: string | number
  total_admins: string | number
  active_users: string | number
  inactive_users: string | number
  new_customers_30_days: string | number
}

type TopProduct = {
  product_id: number
  product_name: string
  brand?: string
  total_sold: string | number
  total_revenue: string | number
}

type LowStockProduct = {
  product_id: number
  product_name: string
  brand?: string
  total_stock: string | number
  total_variants: string | number
}

const numberValue = (value: string | number | undefined) =>
  Number(value || 0)

const formatNumber = (value: string | number | undefined) =>
  new Intl.NumberFormat('vi-VN').format(numberValue(value))

const formatCurrency = (value: string | number | undefined) =>
  `${new Intl.NumberFormat('vi-VN').format(numberValue(value))} ₫`

const monthLabel = (value: string) => {
  if (!value) return ''

  const [year, month] = value.split('-')
  return `T${Number(month)}/${year.slice(2)}`
}

const statusLabels: Record<string, string> = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã hủy',
}

function RevenueChart({ items }: { items: RevenueItem[] }) {
  const values = items.map((item) => numberValue(item.revenue))
  const max = Math.max(...values, 1)

  const width = 760
  const height = 250
  const left = 58
  const right = 18
  const top = 18
  const bottom = 42

  const chartWidth = width - left - right
  const chartHeight = height - top - bottom

  const points = values.map((value, index) => {
    const x =
      left +
      (items.length <= 1
        ? chartWidth / 2
        : (index / (items.length - 1)) * chartWidth)

    const y =
      top + chartHeight - (value / max) * chartHeight

    return {
      x,
      y,
      value,
      label: items[index]?.month || '',
    }
  })

  const polyline = points
    .map((point) => `${point.x},${point.y}`)
    .join(' ')

  const area = points.length
    ? `${left},${top + chartHeight} ${polyline} ${left + chartWidth},${top + chartHeight}`
    : ''

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto min-w-[620px] w-full"
        role="img"
        aria-label="Biểu đồ doanh thu 12 tháng gần nhất"
      >
        {[0, 1, 2, 3].map((step) => {
          const y = top + (chartHeight / 3) * step
          const value = max * (1 - step / 3)

          return (
            <g key={step}>
              <line
                x1={left}
                x2={width - right}
                y1={y}
                y2={y}
                stroke="#e2e8f0"
                strokeDasharray="4 5"
              />

              <text
                x={left - 9}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#64748b"
              >
                {value >= 1000000
                  ? `${(value / 1000000).toFixed(0)}tr`
                  : `${(value / 1000).toFixed(0)}k`}
              </text>
            </g>
          )
        })}

        {points.length > 1 && (
          <polygon
            points={area}
            fill="#f97316"
            opacity="0.10"
          />
        )}

        {points.length > 1 && (
          <polyline
            points={polyline}
            fill="none"
            stroke="#f97316"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {points.map((point, index) => (
          <g key={`${point.label}-${index}`}>
            <circle
              cx={point.x}
              cy={point.y}
              r="4.5"
              fill="#f97316"
              stroke="white"
              strokeWidth="2"
            />

            <text
              x={point.x}
              y={height - 13}
              textAnchor="middle"
              fontSize="10"
              fill="#64748b"
            >
              {monthLabel(point.label)}
            </text>
          </g>
        ))}

        {points.length === 0 && (
          <text
            x={width / 2}
            y={height / 2}
            textAnchor="middle"
            fill="#64748b"
            fontSize="13"
          >
            Chưa có dữ liệu doanh thu
          </text>
        )}
      </svg>
    </div>
  )
}

function AdminStatisticsPage() {
  const [revenue, setRevenue] = useState<RevenueItem[]>([])
  const [orders, setOrders] = useState<OrderItem[]>([])
  const [products, setProducts] = useState<ProductStats | null>(null)
  const [users, setUsers] = useState<UserStats | null>(null)
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [lowStock, setLowStock] = useState<LowStockProduct[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadStatistics = async () => {
    setLoading(true)
    setError('')

    try {
      const [
        revenueRes,
        ordersRes,
        productsRes,
        usersRes,
        topRes,
        lowStockRes,
      ] = await Promise.all([
        api.get<ApiResponse<RevenueItem[]>>(
          '/admin/statistics/revenue'
        ),

        api.get<ApiResponse<OrderItem[]>>(
          '/admin/statistics/orders'
        ),

        api.get<ApiResponse<ProductStats>>(
          '/admin/statistics/products'
        ),

        api.get<ApiResponse<UserStats>>(
          '/admin/statistics/users'
        ),

        api.get<ApiResponse<TopProduct[]>>(
          '/admin/statistics/top-products?limit=10'
        ),

        api.get<ApiResponse<LowStockProduct[]>>(
          '/admin/statistics/low-stock?threshold=5'
        ),
      ])

      setRevenue(revenueRes.data.data || [])
      setOrders(ordersRes.data.data || [])
      setProducts(productsRes.data.data || null)
      setUsers(usersRes.data.data || null)
      setTopProducts(topRes.data.data || [])
      setLowStock(lowStockRes.data.data || [])
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Không thể tải dữ liệu thống kê. Vui lòng kiểm tra kết nối và quyền Admin.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadStatistics()
  }, [])

  const totalOrders = useMemo(
    () =>
      orders.reduce(
        (sum, item) => sum + numberValue(item.total_orders),
        0
      ),
    [orders]
  )

  const completedOrders = numberValue(
    orders.find((item) => item.status === 'completed')
      ?.total_orders
  )

  const totalRevenue = useMemo(
    () =>
      revenue.reduce(
        (sum, item) => sum + numberValue(item.revenue),
        0
      ),
    [revenue]
  )

  const maxTopSales = Math.max(
    ...topProducts.map((item) =>
      numberValue(item.total_sold)
    ),
    1
  )

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      ['BAO CAO THONG KE SOLEMATE AI'],
      ['Thoi gian xuat', new Date().toLocaleString('vi-VN')],
      [],
      ['DOANH THU 12 THANG'],
      ['Thang', 'So don hoan thanh', 'Doanh thu'],

      ...revenue.map((item) => [
        item.month,
        numberValue(item.total_orders),
        numberValue(item.revenue),
      ]),

      [],
      ['THONG KE DON HANG'],
      ['Trang thai', 'So don', 'Tong gia tri'],

      ...orders.map((item) => [
        statusLabels[item.status] || item.status,
        numberValue(item.total_orders),
        numberValue(item.total_amount),
      ]),

      [],
      ['SAN PHAM BAN CHAY'],
      ['San pham', 'Thuong hieu', 'Da ban', 'Doanh thu'],

      ...topProducts.map((item) => [
        item.product_name,
        item.brand || '',
        numberValue(item.total_sold),
        numberValue(item.total_revenue),
      ]),

      [],
      ['SAN PHAM TON KHO THAP'],
      ['San pham', 'Thuong hieu', 'Ton kho', 'So bien the'],

      ...lowStock.map((item) => [
        item.product_name,
        item.brand || '',
        numberValue(item.total_stock),
        numberValue(item.total_variants),
      ]),
    ]

    const csv =
      '\uFEFF' +
      rows
        .map((row) =>
          row
            .map(
              (cell) =>
                `"${String(cell ?? '').replace(/"/g, '""')}"`
            )
            .join(',')
        )
        .join('\r\n')

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `SoleMateAI_BaoCaoThongKe_${new Date()
      .toISOString()
      .slice(0, 10)}.csv`

    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
  }

  const cards = [
    {
      title: 'Doanh thu 12 tháng',
      value: formatCurrency(totalRevenue),
      detail: 'Từ các đơn hàng hoàn thành',
      icon: CircleDollarSign,
      iconClass: 'bg-orange-100 text-orange-600',
    },
    {
      title: 'Tổng đơn hàng',
      value: formatNumber(totalOrders),
      detail: `${formatNumber(completedOrders)} đơn hoàn thành`,
      icon: ClipboardList,
      iconClass: 'bg-blue-100 text-blue-600',
    },
    {
      title: 'Khách hàng',
      value: formatNumber(users?.total_customers),
      detail: `${formatNumber(users?.new_customers_30_days)} khách mới trong 30 ngày`,
      icon: Users,
      iconClass: 'bg-violet-100 text-violet-600',
    },
    {
      title: 'Sản phẩm đang bán',
      value: formatNumber(products?.active_products),
      detail: `${formatNumber(products?.total_products)} sản phẩm toàn hệ thống`,
      icon: ShoppingBag,
      iconClass: 'bg-emerald-100 text-emerald-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Thống kê &amp; Báo cáo
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Theo dõi doanh thu, đơn hàng, sản phẩm và khách hàng từ dữ liệu PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadStatistics}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={loading ? 'animate-spin' : ''}
            />
            Làm mới
          </button>

          <button
            onClick={exportCsv}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
          >
            <ArrowDownToLine size={16} />
            Xuất báo cáo
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />

          <div>
            <p className="font-semibold">
              Không tải được thống kê
            </p>

            <p className="mt-1">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white">
          <div className="text-center text-slate-500">
            <RefreshCw
              className="mx-auto animate-spin"
              size={28}
            />

            <p className="mt-3 text-sm">
              Đang tải dữ liệu thống kê...
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* KPI CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon

              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconClass}`}
                    >
                      <Icon size={22} />
                    </div>

                    <Activity
                      size={18}
                      className="text-slate-300"
                    />
                  </div>

                  <p className="mt-4 text-sm text-slate-500">
                    {card.title}
                  </p>

                  <p className="mt-1 break-words text-2xl font-bold text-slate-800">
                    {card.value}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {card.detail}
                  </p>
                </div>
              )
            })}
          </div>

          {/* REVENUE CHART */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Biểu đồ doanh thu
                </h2>

                <p className="text-sm text-slate-500">
                  Doanh thu theo tháng trong 12 tháng gần nhất
                </p>
              </div>

              <span className="rounded-lg bg-orange-50 px-3 py-1.5 text-sm font-semibold text-orange-700">
                Tổng: {formatCurrency(totalRevenue)}
              </span>
            </div>

            {revenue.length ? (
              <RevenueChart items={revenue} />
            ) : (
              <div className="py-16 text-center text-sm text-slate-500">
                Chưa có dữ liệu doanh thu trong khoảng thời gian này.
              </div>
            )}
          </section>

          {/* ORDER AND PRODUCT STATISTICS */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <ClipboardList
                  className="text-orange-500"
                  size={20}
                />

                <div>
                  <h2 className="font-bold text-slate-800">
                    Tình trạng đơn hàng
                  </h2>

                  <p className="text-xs text-slate-500">
                    Phân bổ theo trạng thái hiện tại
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {orders.map((item) => {
                  const count = numberValue(item.total_orders)

                  const percent = totalOrders
                    ? (count / totalOrders) * 100
                    : 0

                  return (
                    <div key={item.status}>
                      <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-slate-700">
                          {statusLabels[item.status] || item.status}
                        </span>

                        <span className="font-semibold text-slate-800">
                          {formatNumber(count)}

                          <span className="font-normal text-slate-400">
                            {' '}
                            ({percent.toFixed(1)}%)
                          </span>
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-orange-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>

                      <p className="mt-1 text-right text-xs text-slate-400">
                        {formatCurrency(item.total_amount)}
                      </p>
                    </div>
                  )
                })}

                {!orders.length && (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Chưa có đơn hàng.
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Package
                  className="text-orange-500"
                  size={20}
                />

                <div>
                  <h2 className="font-bold text-slate-800">
                    Tổng quan sản phẩm &amp; tồn kho
                  </h2>

                  <p className="text-xs text-slate-500">
                    Số liệu sản phẩm hiện tại
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Tổng sản phẩm
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-800">
                    {formatNumber(products?.total_products)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Đang hoạt động
                  </p>

                  <p className="mt-1 text-2xl font-bold text-emerald-600">
                    {formatNumber(products?.active_products)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Tổng tồn kho
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-800">
                    {formatNumber(products?.total_stock)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-500">
                    Danh mục
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-800">
                    {formatNumber(products?.total_categories)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-3">
                  <AlertTriangle
                    className="text-amber-600"
                    size={21}
                  />

                  <div>
                    <p className="text-sm font-semibold text-amber-800">
                      Sản phẩm tồn kho thấp
                    </p>

                    <p className="text-xs text-amber-700">
                      Số lượng biến thể còn tối đa 5
                    </p>
                  </div>
                </div>

                <span className="text-2xl font-bold text-amber-800">
                  {formatNumber(lowStock.length)}
                </span>
              </div>
            </section>
          </div>

          {/* TOP PRODUCTS */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <BarChart3
                className="text-orange-500"
                size={20}
              />

              <div>
                <h2 className="font-bold text-slate-800">
                  Top sản phẩm bán chạy
                </h2>

                <p className="text-xs text-slate-500">
                  Dựa trên các đơn hàng đã hoàn thành
                </p>
              </div>
            </div>

            {topProducts.length ? (
              <div className="space-y-4">
                {topProducts.map((item, index) => {
                  const sold = numberValue(item.total_sold)

                  return (
                    <div
                      key={item.product_id}
                      className="grid grid-cols-[28px_minmax(0,1fr)] items-center gap-3"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-50 text-xs font-bold text-orange-600">
                        {index + 1}
                      </span>

                      <div className="min-w-0">
                        <div className="mb-1 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                          <div className="truncate text-sm font-semibold text-slate-700">
                            {item.product_name}

                            <span className="ml-2 text-xs font-normal text-slate-400">
                              {item.brand || ''}
                            </span>
                          </div>

                          <div className="shrink-0 text-xs text-slate-500">
                            {formatNumber(sold)} đôi ·{' '}
                            {formatCurrency(item.total_revenue)}
                          </div>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-orange-500"
                            style={{
                              width: `${(sold / maxTopSales) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-slate-500">
                Chưa có dữ liệu bán hàng hoàn thành.
              </p>
            )}
          </section>

          {/* LOW STOCK AND CUSTOMERS */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <AlertTriangle
                  className="text-amber-500"
                  size={20}
                />

                <div>
                  <h2 className="font-bold text-slate-800">
                    Danh sách tồn kho thấp
                  </h2>

                  <p className="text-xs text-slate-500">
                    Ngưỡng cảnh báo: 5 sản phẩm
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs text-slate-500">
                    <tr>
                      <th className="px-3 py-3">Sản phẩm</th>
                      <th className="px-3 py-3">Biến thể</th>
                      <th className="px-3 py-3 text-right">
                        Tồn kho
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {lowStock.map((item) => (
                      <tr
                        key={item.product_id}
                        className="border-t border-slate-100"
                      >
                        <td className="px-3 py-3">
                          <p className="font-medium text-slate-700">
                            {item.product_name}
                          </p>

                          <p className="text-xs text-slate-400">
                            {item.brand || ''}
                          </p>
                        </td>

                        <td className="px-3 py-3 text-slate-600">
                          {formatNumber(item.total_variants)}
                        </td>

                        <td className="px-3 py-3 text-right font-bold text-amber-600">
                          {formatNumber(item.total_stock)}
                        </td>
                      </tr>
                    ))}

                    {!lowStock.length && (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-3 py-8 text-center text-slate-500"
                        >
                          <CheckCircle2 className="mx-auto mb-2 text-emerald-500" />
                          Không có sản phẩm nào dưới ngưỡng tồn kho.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Users
                  className="text-violet-500"
                  size={20}
                />

                <div>
                  <h2 className="font-bold text-slate-800">
                    Thống kê khách hàng
                  </h2>

                  <p className="text-xs text-slate-500">
                    Tình hình tài khoản người dùng
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  ['Tổng khách hàng', users?.total_customers],
                  [
                    'Khách hàng mới trong 30 ngày',
                    users?.new_customers_30_days,
                  ],
                  [
                    'Tổng tài khoản đang hoạt động',
                    users?.active_users,
                  ],
                  [
                    'Tài khoản không hoạt động',
                    users?.inactive_users,
                  ],
                  ['Quản trị viên', users?.total_admins],
                ].map(([label, value]) => (
                  <div
                    key={String(label)}
                    className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
                  >
                    <span className="text-sm text-slate-600">
                      {label}
                    </span>

                    <span className="font-bold text-slate-800">
                      {formatNumber(
                        value as string | number | undefined
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <p className="text-xs text-slate-400">
            Lưu ý: Doanh thu và sản phẩm bán chạy được tính từ đơn hàng
            có trạng thái “Hoàn thành”. Dữ liệu AI chưa được đưa vào báo
            cáo vì hệ thống hiện chưa ghi nhận nguồn đơn hàng phát sinh
            từ đề xuất AI.
          </p>
        </>
      )}
    </div>
  )
}

export default AdminStatisticsPage
