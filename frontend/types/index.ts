export interface User {
  id: string
  email: string
  username: string
  createdAt: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  completed: boolean
  userId: string
  createdAt: string
  updatedAt: string
}

// what the API returns for paginated task lists
export interface PaginatedTasks {
  tasks: Task[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface AuthTokens {
  accessToken: string
  user: User
}