import type { User, Role } from './user'

export interface RegisterRequest {
  firstname: string
  lastname: string
  email: string
  password: string
  role: Role
}

export interface LoginRequest {
  email: string
  password: string
}

export type LoginResponse = User & {
  email: string
  accessToken: string
  refreshToken: string
  sessionId: string
}

export interface RefreshResponse {
  message: string
}
