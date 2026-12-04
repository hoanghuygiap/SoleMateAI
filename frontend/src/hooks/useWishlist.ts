
import { useState, useEffect } from 'react'

export type WishlistProduct = {
  id: number
  name: string
  brand: string
  price: number
  image: string
  [key: string]: unknown
}

const STORAGE_KEY = 'solemate_wishlist'
const EVENT_NAME = 'wishlist-updated'

function getWishlist(): WishlistProduct[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

function useWishlist() {
  const [items, setItems] = useState<WishlistProduct[]>(getWishlist)

  // ĐỒNG BỘ KHI DANH SÁCH THAY ĐỔI Ở TRANG KHÁC
  useEffect(() => {
    const syncWishlist = () => {
      setItems(getWishlist())
    }

    window.addEventListener(EVENT_NAME, syncWishlist)
    window.addEventListener('storage', syncWishlist)

    return () => {
      window.removeEventListener(EVENT_NAME, syncWishlist)
      window.removeEventListener('storage', syncWishlist)
    }
  }, [])

  // THÊM HOẶC BỎ SẢN PHẨM YÊU THÍCH
  const toggleWishlist = (product: WishlistProduct) => {
    const exists = items.some((item) => item.id === product.id)

    const updated = exists
      ? items.filter((item) => item.id !== product.id)
      : [...items, product]

    setItems(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))

    window.dispatchEvent(new Event(EVENT_NAME))
  }

  // KIỂM TRA SẢN PHẨM ĐÃ YÊU THÍCH CHƯA
  const isFavorite = (id: number) => {
    return items.some((item) => item.id === id)
  }

  // XÓA MỘT SẢN PHẨM
  const removeWishlist = (id: number) => {
    const updated = items.filter((item) => item.id !== id)

    setItems(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))

    window.dispatchEvent(new Event(EVENT_NAME))
  }

  // XÓA TOÀN BỘ DANH SÁCH
  const clearWishlist = () => {
    setItems([])
    localStorage.removeItem(STORAGE_KEY)

    window.dispatchEvent(new Event(EVENT_NAME))
  }

  return {
    items,
    toggleWishlist,
    isFavorite,
    removeWishlist,
    clearWishlist,
  }
}

export default useWishlist
