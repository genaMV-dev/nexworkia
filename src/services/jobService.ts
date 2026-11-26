import api from '@/lib/axios'

import type {
  Job,
  GetJobsParams,
  GetJobsResponse,
  CreateJobRequest,
  UpdateJobRequest,
} from '@/types/job'

export const getAllJobs = async (
  params: GetJobsParams = {}
): Promise<GetJobsResponse> => {
  const response = await api.get<GetJobsResponse>('/jobs', {
    params,
  })

  return response.data
}

export const getMyJobs = async (
  params: GetJobsParams = {}
): Promise<GetJobsResponse> => {
  const response = await api.get<GetJobsResponse>('/jobs/my', {
    params,
  })

  return response.data
}

export const getJobById = async (jobId: string): Promise<Job> => {
  const response = await api.get<Job>(`/jobs/${jobId}`)

  return response.data
}

export const createJob = async (data: CreateJobRequest): Promise<Job> => {
  const response = await api.post<Job>('/jobs', data)

  return response.data
}

export const updateJob = async (
  jobId: string,
  data: UpdateJobRequest
): Promise<Job> => {
  const response = await api.patch<Job>(`/jobs/${jobId}`, data)

  return response.data
}

export const deleteJobById = async (jobId: string): Promise<void> => {
  await api.delete(`/jobs/${jobId}`)
}
