
import { useState, useEffect, useCallback } from 'react'
import api from '../services/api'

export type CartItem = {
  id: number
  cartItemId: number
  variantId: number
  name: string
  brand: string
  price: number
  image: string
  size: number
  color: string
  quantity: number
  stockQuantity: number
}

type ApiCartItem = {
  cart_item_id: number
  cart_id?: number
  variant_id: number
  product_id: number
  product_name: string
  brand: string
  size: string | number
  color: string
  unit_price: string | number
  quantity: number
  stock_quantity: number
  variant_image?: string | null
}

const CART_EVENT = 'solemate-cart-updated'

function mapCartItem(item: ApiCartItem): CartItem {
  return {
    id: Number(item.product_id),
    cartItemId: Number(item.cart_item_id),
    variantId: Number(item.variant_id),
    name: item.product_name,
    brand: item.brand || '',
    price: Number(item.unit_price),
    image: item.variant_image || '',
    size: Number(item.size),
    color: item.color,
    quantity: Number(item.quantity),
    stockQuantity: Number(item.stock_quantity),
  }
}

// Thông báo cho Header và các component khác cập nhật
function notifyCartUpdated() {
  window.dispatchEvent(new Event(CART_EVENT))
}

function useCart() {
  const [items, setItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)

  // Lấy giỏ hàng từ PostgreSQL
  const fetchCart = useCallback(async () => {
    try {
      const response = await api.get('/cart')

      const cartItems: ApiCartItem[] =
        response.data?.data?.items || []

      setItems(cartItems.map(mapCartItem))
    } catch (error) {
      console.error('Lỗi lấy giỏ hàng:', error)
      setItems([])
    } finally {
      setLoading(false)
    }
  }, [])

  // Tải giỏ hàng và lắng nghe thay đổi từ component khác
  useEffect(() => {
    fetchCart()

    const handleCartUpdated = () => {
      fetchCart()
    }

    window.addEventListener(CART_EVENT, handleCartUpdated)

    return () => {
      window.removeEventListener(CART_EVENT, handleCartUpdated)
    }
  }, [fetchCart])

  // Thêm sản phẩm vào giỏ hàng
  const addToCart = async (product: CartItem) => {
    if (!product.variantId) {
      throw new Error('Không tìm thấy biến thể sản phẩm')
    }

    await api.post('/cart/items', {
      variantId: product.variantId,
      quantity: product.quantity,
    })

    await fetchCart()
    notifyCartUpdated()
  }

  // Cập nhật số lượng sản phẩm
  const updateQuantity = async (
    id: number,
    size: number,
    amount: number,
    color?: string,
    variantId?: number
  ) => {
    const item = items.find((cartItem) => {
      if (variantId != null) {
        return cartItem.variantId === variantId
      }

      return (
        cartItem.id === id &&
        cartItem.size === size &&
        (color === undefined || cartItem.color === color)
      )
    })

    if (!item) return

    const newQuantity = item.quantity + amount

    if (newQuantity < 1) return

    if (newQuantity > item.stockQuantity) {
      alert(`Sản phẩm chỉ còn ${item.stockQuantity} đôi trong kho.`)
      return
    }

    await api.put(`/cart/items/${item.cartItemId}`, {
      quantity: newQuantity,
    })

    await fetchCart()
    notifyCartUpdated()
  }

  // Xóa một sản phẩm khỏi giỏ hàng
  const removeItem = async (
    id: number,
    size: number,
    color?: string,
    variantId?: number
  ) => {
    const item = items.find((cartItem) => {
      if (variantId != null) {
        return cartItem.variantId === variantId
      }

      return (
        cartItem.id === id &&
        cartItem.size === size &&
        (color === undefined || cartItem.color === color)
      )
    })

    if (!item) return

    await api.delete(`/cart/items/${item.cartItemId}`)

    await fetchCart()
    notifyCartUpdated()
  }

  // Xóa toàn bộ giỏ hàng
  const clearCart = async () => {
    await api.delete('/cart/clear')

    setItems([])
    notifyCartUpdated()
  }

  // Tổng số lượng đôi giày trong giỏ
  const totalItems = items.reduce(
    (total, item) => total + item.quantity,
    0
  )

  // Tổng giá trị giỏ hàng
  const totalAmount = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  return {
    items,
    loading,
    addToCart,
    updateQuantity,
    removeItem,
    clearCart,
    totalItems,
    totalAmount,
    fetchCart,
  }
}

export default useCart
