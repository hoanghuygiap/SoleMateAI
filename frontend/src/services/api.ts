
import axios from 'axios'

const api = axios.create({
  // Địa chỉ Backend Express
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',

  headers: {
    'Content-Type': 'application/json',
  },
})

// Tự động gửi JWT trong mỗi request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('solemate_token')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  (error) => Promise.reject(error)
)

export default api
