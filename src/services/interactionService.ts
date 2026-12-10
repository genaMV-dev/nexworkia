import api from '../lib/axios'

import type {
  Interaction,
  ApplyForJobRequest,
  InviteToInterviewRequest,
  GetInteractionsParams,
  GetInteractionsResponse,
  InteractionResponse,
  UpdateInteractionStatusRequest,
} from '../types/interaction'

export const applyForJob = async (
  jobId: string,
  data: ApplyForJobRequest,
): Promise<Interaction> => {
  const response = await api.post<InteractionResponse>(
    `/interactions/apply/${jobId}`,
    data,
  )

  return response.data.interaction
}

export const inviteToInterview = async (
  userId: string,
  data: InviteToInterviewRequest,
): Promise<Interaction> => {
  const response = await api.post<InteractionResponse>(
    `/interactions/invite/${userId}`,
    data,
  )

  return response.data.interaction
}

export const getReceivedInteractions = async (
  params: GetInteractionsParams = {},
): Promise<GetInteractionsResponse> => {
  const response = await api.get<GetInteractionsResponse>(
    '/interactions/received',
    { params },
  )

  return response.data
}

export const getSentInteractions = async (
  params: GetInteractionsParams = {},
): Promise<GetInteractionsResponse> => {
  const response = await api.get<GetInteractionsResponse>(
    '/interactions/sent',
    { params },
  )

  return response.data
}

export const updateInteractionStatus = async (
  id: string,
  data: UpdateInteractionStatusRequest,
): Promise<Interaction> => {
  const response = await api.patch<InteractionResponse>(
    `/interactions/${id}/status`,
    data,
  )

  return response.data.interaction
}