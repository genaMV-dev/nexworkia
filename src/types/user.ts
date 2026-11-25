export type Role = 'employee' | 'employer'

export type WorkFormat = 'remote' | 'hybrid' | 'on-site'

export type Industry =
  | 'it'
  | 'healthcare'
  | 'legal'
  | 'education'
  | 'transportation'
  | 'finance'
  | 'marketing'
  | 'engineering'
  | 'sales'
  | 'hospitality'
  | 'construction'

export interface BaseUser {
  _id: string
  firstname: string
  lastname: string
  email?: string
  role: Role
  location: string
  industry: Industry
  createdAt: string
  updatedAt: string
}

export interface Employee extends BaseUser {
  role: 'employee'
  skills: string[]
  languages: string[]
  experience: number
  education: string
  resume: string | null
  expectedSalary: number
  position: string
  workFormat: WorkFormat
}

export interface Employer extends BaseUser {
  role: 'employer'
  companyName: string
  companyDescription: string
  companyWebsite: string
  companySize: number
}

export interface GetUsersParams {
  page?: number
  perPage?: number
}

export interface GetUsersResponse {
  page: number
  perPage: number
  totalUsers: number
  totalPages: number
  users: Employee[]
}

export interface GetCurrentUserResponse {
  user: User
}

export interface GetUserByIdResponse {
  user: Employee
}

export type UpdateEmployeeRequest = Partial<
  Pick<
    Employee,
    | 'firstname'
    | 'lastname'
    | 'location'
    | 'industry'
    | 'skills'
    | 'languages'
    | 'experience'
    | 'education'
    | 'resume'
    | 'expectedSalary'
    | 'position'
    | 'workFormat'
  >
>

export type UpdateEmployerRequest = Partial<
  Pick<
    Employer,
    | 'firstname'
    | 'lastname'
    | 'location'
    | 'industry'
    | 'companyName'
    | 'companyDescription'
  >
>

export type UpdateUserRequest = UpdateEmployeeRequest | UpdateEmployerRequest

export interface UpdateUserResponse {
  user: User
}

export type User = Employee | Employer
