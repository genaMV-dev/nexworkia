
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { COOKIE_AUTH_STORAGE_KEY } from '@/lib/axios'

import {
  registerUser,
  loginUser,
  logoutUser,
} from '@/services/authService'

import type { User } from '@/types/user'
import type { RegisterRequest, LoginRequest } from '@/types/auth'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(
    JSON.parse(localStorage.getItem('user') || 'null'),
  )

  const accessToken = ref<string | null>(
    localStorage.getItem('accessToken'),
  )

  const isLoading = ref(false)

  // Getters
  const isAuthenticated = computed(() => Boolean(accessToken.value))

  const isEmployee = computed(() => user.value?.role === 'employee')

  const isEmployer = computed(() => user.value?.role === 'employer')

  // Actions
  const setAuth = (userData: User, token: string) => {
    user.value = userData
    accessToken.value = token

    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('accessToken', token)
    localStorage.removeItem(COOKIE_AUTH_STORAGE_KEY)
  }

  const clearAuth = () => {
    user.value = null
    accessToken.value = null

    localStorage.removeItem('user')
    localStorage.removeItem('accessToken')
    localStorage.removeItem(COOKIE_AUTH_STORAGE_KEY)
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('auth:session-expired', clearAuth)
  }

  const register = async (data: RegisterRequest) => {
    isLoading.value = true

    try {
      await registerUser(data)

      const response = await loginUser({
        email: data.email,
        password: data.password,
      })

      const {
        accessToken: token,
        refreshToken,
        sessionId,
        ...userData
      } = response

      setAuth(userData, token)
    } finally {
      isLoading.value = false
    }
  }

  const login = async (data: LoginRequest) => {
    isLoading.value = true

    try {
      const response = await loginUser(data)

      const {
        accessToken: token,
        refreshToken,
        sessionId,
        ...userData
      } = response

      setAuth(userData, token)
    } finally {
      isLoading.value = false
    }
  }

  const logout = async () => {
    isLoading.value = true

    try {
      await logoutUser()
      clearAuth()
    } finally {
      isLoading.value = false
    }
  }

  const setUser = (userData: User) => {
    user.value = userData

    localStorage.setItem('user', JSON.stringify(userData))
  }

  return {
    user,
    accessToken,
    isLoading,
    isAuthenticated,
    isEmployee,
    isEmployer,
    register,
    login,
    logout,
    setUser,
    clearAuth,
  }
})