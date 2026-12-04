
import api from './api'

export type AuthUser = {
  user_id?: number
  id?: number
  full_name?: string
  fullName?: string
  name?: string
  email: string
  phone?: string
  role?: string
  [key: string]: unknown
}

type AuthPayload = {
  token?: string
  accessToken?: string
  access_token?: string
  user?: AuthUser
  data?: AuthPayload & AuthUser
  message?: string
}

const TOKEN_KEY = 'solemate_token'
const USER_KEY = 'solemate_current_user'

function getPayload(responseData: AuthPayload): AuthPayload {
  return responseData.data &&
    typeof responseData.data === 'object'
    ? responseData.data
    : responseData
}

// Lưu thông tin phiên đăng nhập
function saveSession(responseData: AuthPayload): AuthUser {
  const payload = getPayload(responseData)

  const token =
    payload.token ||
    payload.accessToken ||
    payload.access_token

  const candidate = payload.user || payload
  const user = candidate as AuthUser

  if (!token) {
    throw new Error(
      'Backend chưa trả về token đăng nhập. Hãy kiểm tra response API /auth/login.'
    )
  }

  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))

  window.dispatchEvent(new Event('solemate-auth-updated'))

  return user
}

// Lấy người dùng đã lưu
export function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY)

    return raw
      ? (JSON.parse(raw) as AuthUser)
      : null
  } catch {
    return null
  }
}

// Kiểm tra đăng nhập
export function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem(TOKEN_KEY))
}

// Đăng nhập
export async function login(
  email: string,
  password: string
): Promise<AuthUser> {
  const response = await api.post<AuthPayload>(
    '/auth/login',
    {
      email,
      password,
    }
  )

  return saveSession(response.data)
}

// Đăng ký
export async function register(input: {
  full_name: string
  email: string
  password: string
  phone?: string
}): Promise<void> {
  await api.post('/auth/register', input)
}

// Lấy thông tin tài khoản hiện tại
export async function getMe(): Promise<AuthUser> {
  const response = await api.get<AuthPayload>('/auth/me')

  const payload = getPayload(response.data)
  const user = (payload.user || payload) as AuthUser

  localStorage.setItem(USER_KEY, JSON.stringify(user))

  window.dispatchEvent(new Event('solemate-auth-updated'))

  return user
}

// Đăng xuất
export async function logout(): Promise<void> {
  try {
    if (isAuthenticated()) {
      await api.post('/auth/logout')
    }
  } finally {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem('solemate_is_logged_in')

    window.dispatchEvent(new Event('solemate-auth-updated'))
  }
}

// Xử lý thông báo lỗi API
export function getApiError(
  error: unknown,
  fallback: string
): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string
            error?: string
          }
        }
      }
    ).response

    const message =
      response?.data?.message ||
      response?.data?.error

    if (message) return message
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}
