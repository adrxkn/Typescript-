import { Request, Response } from 'express'
import { prisma } from '../config/prisma'
import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from '../utils/validation'

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string
        email: string
      }
    }
  }
}
export const getTasks = async (req: Request, res: Response): Promise<void> => {
  const result = taskQuerySchema.safeParse(req.query)

  if (!result.success) {
    res.status(400).json({
      message: 'Invalid query parameters',
      errors: result.error.flatten().fieldErrors,
    })
    return
  }

  const { page, limit, status, search } = result.data
  const userId = req.user!.userId

  try {
    const where = {
      userId,
      ...(status !== undefined && { completed: status === 'completed' }),
      ...(search && {
        title: { contains: search, mode: 'insensitive' as const },
      }),
    }

    // running count and data fetch parallelly to avoid two sequential databse round trips
    const [total, tasks] = await Promise.all([
      prisma.task.count({ where }),
      prisma.task.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ])

    res.status(200).json({
      tasks,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    })
  } catch {
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const getTaskById = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id as string
  const userId = req.user!.userId

  try {
    const task = await prisma.task.findUnique({ where: { id } })

    if (!task) {
      res.status(404).json({ message: 'Task not found' })
      return
    }

    if (task.userId !== userId) {
      res.status(403).json({ message: 'Forbidden' })
      return
    }

    res.status(200).json({ task })
  } catch {
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const createTask = async (req: Request, res: Response): Promise<void> => {
  const result = createTaskSchema.safeParse(req.body)

  if (!result.success) {
    res.status(400).json({
      message: 'Validation failed',
      errors: result.error.flatten().fieldErrors,
    })
    return
  }

  const userId = req.user!.userId

  try {
    const task = await prisma.task.create({
      data: {
        title: result.data.title,
        description: result.data.description ?? null,
        userId,
      },
    })

    res.status(201).json({ task })
  } catch {
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const updateTask = async (req: Request, res: Response): Promise<void> => {
  const result = updateTaskSchema.safeParse(req.body)

  if (!result.success) {
    res.status(400).json({
      message: 'Validation failed',
      errors: result.error.flatten().fieldErrors,
    })
    return
  }

  const id = req.params.id as string
  const userId = req.user!.userId

  try {
    const task = await prisma.task.findUnique({ where: { id } })

    if (!task) {
      res.status(404).json({ message: 'Task not found' })
      return
    }

    if (task.userId !== userId) {
      res.status(403).json({ message: 'Forbidden' })
      return
    }

    const updated = await prisma.task.update({
      where: { id },
      data: result.data,
    })

    res.status(200).json({ task: updated })
  } catch {
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id as string
  const userId = req.user!.userId

  try {
    const task = await prisma.task.findUnique({ where: { id } })

    if (!task) {
      res.status(404).json({ message: 'Task not found' })
      return
    }

    if (task.userId !== userId) {
      res.status(403).json({ message: 'Forbidden' })
      return
    }

    await prisma.task.delete({ where: { id } })

    res.status(200).json({ message: 'Task deleted successfully' })
  } catch {
    res.status(500).json({ message: 'Internal server error' })
  }
}

export const toggleTask = async (req: Request, res: Response): Promise<void> => {
  const id = req.params.id as string
  const userId = req.user!.userId

  try {
    const task = await prisma.task.findUnique({ where: { id } })

    if (!task) {
      res.status(404).json({ message: 'Task not found' })
      return
    }

    if (task.userId !== userId) {
      res.status(403).json({ message: 'Forbidden' })
      return
    }

    // flip the current completed state
    const updated = await prisma.task.update({
      where: { id },
      data: { completed: !task.completed },
    })

    res.status(200).json({ task: updated })
  } catch {
    res.status(500).json({ message: 'Internal server error' })
  }
}