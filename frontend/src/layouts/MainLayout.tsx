
import { Outlet } from 'react-router-dom'

import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'

function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col">

      {/* Header */}
      <Header />

      {/* Nội dung từng trang */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />

    </div>
  )
}

export default MainLayout
