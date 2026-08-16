import express from 'express';
import { getExternalUsers } from '../controllers/externalApiController.js';
import { authenticate } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Protect this route so only logged-in users can trigger the external API call
router.use(authenticate);

router.get('/users', getExternalUsers);

export default router;