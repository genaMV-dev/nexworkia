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

export type User = Employee | Employer
