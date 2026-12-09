import type { Role, WorkFormat } from './user'

export type InteractionType = 'application' | 'invitation'

export type InteractionStatus = 'pending' | 'accepted' | 'rejected'

export interface InteractionUser {
  _id: string
  firstname: string
  lastname: string
  role: Role
  location: string
  position?: string
  companyName?: string
}

export interface InteractionJob {
  _id: string
  position: string
  company: string
  salary: number
  workFormat: WorkFormat
}

export interface Interaction {
  _id: string
  senderId: string | InteractionUser | null
  receiverId: string | InteractionUser | null
  jobId: string | InteractionJob | null
  type: InteractionType
  message: string
  status: InteractionStatus
  isRead: boolean
  createdAt: string
  updatedAt: string
}

export interface ApplyForJobRequest {
  message: string
}

export interface InviteToInterviewRequest {
  message: string
  jobId?: string
}

export interface GetInteractionsParams {
  page?: number
  perPage?: number
}

export interface GetInteractionsResponse {
  page: number
  perPage: number
  totalInteractions: number
  totalPages: number
  interactions: Interaction[]
}

export interface InteractionResponse {
  interaction: Interaction
}

export interface UnreadCountResponse {
  unreadCount: number
}

export interface UpdateInteractionStatusRequest {
  status: 'accepted' | 'rejected'
}