import api from '@/lib/axios'

import type {
  GetUsersParams,
  GetUsersResponse,
  GetCurrentUserResponse,
  GetUserByIdResponse,
  UpdateUserRequest,
  UpdateUserResponse,
  User,
  Employee,
} from '@/types/user'

export const getUsers = async (
  params: GetUsersParams = {},
): Promise<GetUsersResponse> => {
  const response = await api.get<GetUsersResponse>('/users', {
    params,
  })

  return response.data
}

export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<GetCurrentUserResponse>('/users/me')

  return response.data.user
}

export const updateCurrentUser = async (
  data: UpdateUserRequest,
): Promise<User> => {
  const response = await api.patch<UpdateUserResponse>(
    '/users/me',
    data,
  )

  return response.data.user
}

export const getUserById = async (
  id: string,
): Promise<Employee> => {
  const response = await api.get<GetUserByIdResponse>(
    `/users/${id}`,
  )

  return response.data.user
}