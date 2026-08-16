import express from 'express';
import { getComments, createComment, deleteComment } from '../controllers/commentController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router({ mergeParams: true }); // mergeParams allows access to :taskId from parent route

router.use(authenticate);

router.get('/', getComments);
router.post('/', createComment);
router.delete('/:commentId', deleteComment);

export default router;