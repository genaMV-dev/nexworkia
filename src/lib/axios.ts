import axios from 'axios'

export const COOKIE_AUTH_STORAGE_KEY = 'authUsesCookies'

const api = axios.create({
  baseURL: 'https://nexworkia-backend.onrender.com',
  timeout: 30000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')

  if (
    localStorage.getItem(COOKIE_AUTH_STORAGE_KEY) === 'true' ||
    config.url?.includes('/auth/refresh')
  ) {
    config.headers.delete('Authorization')
  } else if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export default api