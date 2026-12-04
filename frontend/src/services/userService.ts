
import api from './api'

export type UserProfile = {
  user_id?: number
  fullName?: string
  full_name?: string
  email: string
  phone?: string | null
  gender?: string | null
  avatarUrl?: string | null
  avatar_url?: string | null

  footLengthCm?: number | null
  foot_length_cm?: number | null

  footWidthCm?: number | null
  foot_width_cm?: number | null

  preferredSize?: string | null
  preferred_size?: string | null
}

export type UserPreference = {
  preferenceType: string
  preferenceValue: string
  preferenceWeight: number
}

// Lấy data từ response của Controller:
// { success, message, data }
function extractData<T>(response: {
  data: {
    data: T
  }
}): T {
  return response.data.data
}

// 1. Lấy hồ sơ người dùng
export async function getUserProfile(): Promise<UserProfile> {
  const response = await api.get('/users/profile')
  return extractData<UserProfile>(response)
}

// 2. Cập nhật hồ sơ
export async function updateUserProfile(input: {
  fullName?: string
  phone?: string
  gender?: string
  avatarUrl?: string
}): Promise<UserProfile> {
  const response = await api.put('/users/profile', input)
  return extractData<UserProfile>(response)
}

// 3. Cập nhật số đo bàn chân
export async function updateMeasurements(input: {
  footLengthCm?: number
  footWidthCm?: number
  preferredSize?: string
}): Promise<UserProfile> {
  const response = await api.put('/users/measurements', input)
  return extractData<UserProfile>(response)
}

// 4. Lấy sở thích người dùng
export async function getUserPreferences(): Promise<UserPreference[]> {
  const response = await api.get('/users/preferences')

  const data = extractData<unknown>(response)

  return Array.isArray(data) ? data : []
}

// 5. Cập nhật sở thích người dùng
export async function updateUserPreferences(
  preferences: UserPreference[]
): Promise<UserPreference[]> {
  const response = await api.put('/users/preferences', {
    preferences,
  })

  const data = extractData<unknown>(response)

  return Array.isArray(data) ? data : []
}
