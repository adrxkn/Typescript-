import api from './api'
import { Task, PaginatedTasks } from '@/types'

export interface TaskFilters {
  page?: number
  limit?: number
  status?: 'pending' | 'completed'
  search?: string
}

export const taskService = {
  async getTasks(filters: TaskFilters = {}): Promise<PaginatedTasks> {
    const params = new URLSearchParams()
    if (filters.page) params.set('page', String(filters.page))
    if (filters.limit) params.set('limit', String(filters.limit))
    if (filters.status) params.set('status', filters.status)
    if (filters.search) params.set('search', filters.search)
    const response = await api.get<PaginatedTasks>(`/tasks?${params.toString()}`)
    return response.data
  },

  async createTask(data: { title: string; description?: string }): Promise<Task> {
    const response = await api.post<{ task: Task }>('/tasks', data)
    return response.data.task
  },

  async updateTask(id: string, data: { title?: string; description?: string; completed?: boolean }): Promise<Task> {
    const response = await api.patch<{ task: Task }>(`/tasks/${id}`, data)
    return response.data.task
  },

  async deleteTask(id: string): Promise<void> {
    await api.delete(`/tasks/${id}`)
  },

  async toggleTask(id: string): Promise<Task> {
    const response = await api.patch<{ task: Task }>(`/tasks/${id}/toggle`)
    return response.data.task
  },
}