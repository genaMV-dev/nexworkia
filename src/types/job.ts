import type { Industry, WorkFormat } from './user'

export interface Job {
  _id: string
  position: string
  description: string
  experience: number
  industry: Industry
  workFormat: WorkFormat
  skills: string[]
  requirements: string[]
  specializedEducation: boolean
  salary: number
  company: string
  companyDescription: string
  employerId?: string
  createdAt: string
  updatedAt: string
}

export interface GetJobsParams {
  page?: number
  perPage?: number
}

export interface GetJobsResponse {
  page: number
  perPage: number
  totalJobs: number
  totalPages: number
  jobs: Job[]
}

export type CreateJobRequest = Omit<
  Job,
  '_id' | 'employerId' | 'createdAt' | 'updatedAt'
> & {
  author: string
}

export type UpdateJobRequest = Partial<CreateJobRequest>