// The shapes of the data that the API sends.
export type Role = 'STUDENT' | 'STAFF' | 'ADMIN'

export interface User {
  id: number
  fullName: string
  role: Role
}
