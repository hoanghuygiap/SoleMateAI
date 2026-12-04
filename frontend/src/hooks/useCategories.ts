
import { useCallback, useEffect, useState } from 'react'

import {
  getCategories,
  type Category,
} from '../services/categoryService'

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getCategories()

      setCategories(data)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Không thể tải danh mục'

      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  return {
    categories,
    loading,
    error,
    refetch: fetchCategories,
  }
}
