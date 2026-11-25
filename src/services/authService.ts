import api from '@/lib/axios'

import type {
  RegisterRequest,
  LoginRequest,
  LoginResponse,
  RefreshResponse,
} from '@/types/auth'

import type { User } from '@/types/user'

export const registerUser = async (data: RegisterRequest): Promise<User> => {
  const response = await api.post<User>('/auth/register', data)

  return response.data
}

export const loginUser = async (data: LoginRequest): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/auth/login', data)

  return response.data
}

export const logoutUser = async (): Promise<void> => {
  await api.post('/auth/logout')
}

export const refreshUserSession = async (): Promise<RefreshResponse> => {
  const response = await api.post<RefreshResponse>('/auth/refresh')

  return response.data
}
