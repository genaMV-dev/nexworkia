import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import api, { COOKIE_AUTH_STORAGE_KEY } from '@/lib/axios'
import { refreshUserSession } from '@/services/authService'

type RetryableRequestConfig = InternalAxiosRequestConfig & {
  _retry?: boolean
}

let refreshPromise: Promise<void> | null = null

export function installAuthRefreshInterceptor() {
  api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const request = error.config as RetryableRequestConfig | undefined

      if (
        error.response?.status !== 401 ||
        !request ||
        request._retry ||
        request.url?.includes('/auth/')
      ) {
        return Promise.reject(error)
      }

      request._retry = true

      try {
        if (!refreshPromise) {
          refreshPromise = refreshUserSession()
            .then(() => {
              localStorage.setItem(COOKIE_AUTH_STORAGE_KEY, 'true')
            })
            .finally(() => {
              refreshPromise = null
            })
        }

        await refreshPromise
        return api.request(request)
      } catch (refreshError) {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('user')
        localStorage.removeItem(COOKIE_AUTH_STORAGE_KEY)
        window.dispatchEvent(new Event('auth:session-expired'))
        return Promise.reject(refreshError)
      }
    },
  )
}
