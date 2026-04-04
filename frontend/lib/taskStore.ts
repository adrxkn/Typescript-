import { create } from 'zustand'
import { Task, PaginatedTasks } from '@/types'
import { taskService, TaskFilters } from './taskService'

interface TaskState {
  tasks: Task[]
  total: number
  totalPages: number
  currentPage: number
  isLoading: boolean
  filters: TaskFilters

  fetchTasks: (filters?: TaskFilters) => Promise<void>
  createTask: (data: { title: string; description?: string }) => Promise<void>
  updateTask: (id: string, data: { title?: string; description?: string }) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleTask: (id: string) => Promise<void>
  setFilters: (filters: TaskFilters) => void
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  total: 0,
  totalPages: 1,
  currentPage: 1,
  isLoading: false,
  filters: { page: 1, limit: 10 },

  fetchTasks: async (filters?: TaskFilters) => {
    set({ isLoading: true })
    try {
      const activeFilters = filters ?? get().filters
      const data: PaginatedTasks = await taskService.getTasks(activeFilters)
      set({
        tasks: data.tasks,
        total: data.total,
        totalPages: data.totalPages,
        currentPage: data.page,
        filters: activeFilters,
      })
    } finally {
      set({ isLoading: false })
    }
  },

  createTask: async (data) => {
    await taskService.createTask(data)
    // refetch with current filters so pagination and counts stay accurate
    await get().fetchTasks(get().filters)
  },

  updateTask: async (id, data) => {
    const updated = await taskService.updateTask(id, data)
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
    }))
  },

  deleteTask: async (id) => {
    await taskService.deleteTask(id)
    await get().fetchTasks(get().filters)
  },

  toggleTask: async (id) => {
    const toggled = await taskService.toggleTask(id)
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? toggled : t)),
    }))
  },

  setFilters: (filters) => {
    set({ filters })
  },
}))