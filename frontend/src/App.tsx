

import { BrowserRouter, Routes, Route } from 'react-router-dom'

// Layout
import MainLayout from './layouts/MainLayout'
import AdminLayout from './layouts/AdminLayout'

// Pages
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import ProductsPage from './pages/products/ProductsPage'
import ProductDetailPage from './pages/products/ProductDetailPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import CartPage from './pages/cart/CartPage'
import CheckoutPage from './pages/checkout/CheckoutPage'
import ProfilePage from './pages/auth/ProfilePage'
import AIChatPage from './pages/ai/AIChatPage'
import WishlistPage from './pages/WishlistPage'
import OrderSuccessPage from './pages/checkout/OrderSuccessPage'
import OrderHistoryPage from './pages/orders/OrderHistoryPage'

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminOrdersPage from './pages/admin/AdminOrdersPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminCustomersPage from './pages/admin/AdminCustomersPage'
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage'
import AdminReviewsPage from './pages/admin/AdminReviewsPage'
import AdminStatisticsPage from './pages/admin/AdminStatisticsPage'
import AdminPaymentsPage from './pages/admin/AdminPaymentsPage'
import AdminSettingsPage from './pages/admin/AdminSettingsPage'
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* KHU VỰC KHÁCH HÀNG */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/orders" element={<OrderHistoryPage />} />

          <Route path="/ai-chat" element={<AIChatPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* KHU VỰC ADMIN */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="products" element={<AdminProductsPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="categories" element={<AdminCategoriesPage />}/>
          <Route path="reviews" element={<AdminReviewsPage />} />
           <Route path="statistics" element={<AdminStatisticsPage />}/>
           <Route path="payments" element={<AdminPaymentsPage />}/>
          <Route path="settings" element={<AdminSettingsPage />} />
          
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
