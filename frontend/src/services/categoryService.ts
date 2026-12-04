
import api from './api'

export type Category = {
  category_id: number
  name: string
  slug: string
  description: string | null
  image_url: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
}

export type CategoryInput = {
  name: string
  slug: string
  description?: string | null
  imageUrl?: string | null
}

type ApiResponse<T> = {
  success: boolean
  message?: string
  data: T
}

// 1. Lấy tất cả danh mục
export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get<ApiResponse<Category[]>>(
    '/categories'
  )

  return response.data.data
}

// 2. Lấy danh mục theo ID
export const getCategoryById = async (
  id: number
): Promise<Category> => {
  const response = await api.get<ApiResponse<Category>>(
    `/categories/${id}`
  )

  return response.data.data
}

// 3. Thêm danh mục - Admin
export const createCategory = async (
  input: CategoryInput
): Promise<Category> => {
  const response = await api.post<ApiResponse<Category>>(
    '/categories',
    input
  )

  return response.data.data
}

// 4. Cập nhật danh mục - Admin
export const updateCategory = async (
  id: number,
  input: Partial<CategoryInput> & {
    isActive?: boolean
  }
): Promise<Category> => {
  const response = await api.put<ApiResponse<Category>>(
    `/categories/${id}`,
    input
  )

  return response.data.data
}

// 5. Xóa danh mục - Admin
export const deleteCategory = async (
  id: number
): Promise<Category> => {
  const response = await api.delete<ApiResponse<Category>>(
    `/categories/${id}`
  )

  return response.data.data
}
