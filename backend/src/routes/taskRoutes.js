import express from 'express';
import { getTasks, getTaskById, createTask, updateTask, deleteTask, getActivities } from '../controllers/taskController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Apply the 'authenticate' middleware to every route
router.get('/', authenticate, getTasks);
router.get('/:id', authenticate, getTaskById);
router.post('/', authenticate, createTask);
router.put('/:id', authenticate, updateTask);
router.delete('/:id', authenticate, deleteTask);

router.get('/:id/activities', authenticate, getActivities);

export default router;