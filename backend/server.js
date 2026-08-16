import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import dashboardRoutes from './src/routes/dashboardRoutes.js';
import authRoutes from './src/routes/authRoutes.js';
import taskRoutes from './src/routes/taskRoutes.js';
import userRoutes from './src/routes/userRoutes.js';
import commentRoutes from './src//routes/commentRoutes.js';
import externalApiRoutes from './src/routes/externalApiRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks/:taskId/comments', commentRoutes);

// ... other routes ...
app.use('/api/external', externalApiRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});