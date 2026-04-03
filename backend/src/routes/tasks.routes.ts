import { Router } from 'express'
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleTask,
} from '../controllers/tasks.controller'
import { authenticate } from '../middleware/authenticate'

const router = Router()

// authenticate middleware applied to all task routes so no task endpoint is publicly accessible
router.use(authenticate)

router.get('/', getTasks)
router.post('/', createTask)
router.get('/:id', getTaskById)
router.patch('/:id', updateTask)
router.delete('/:id', deleteTask)
router.patch('/:id/toggle', toggleTask)

export default router