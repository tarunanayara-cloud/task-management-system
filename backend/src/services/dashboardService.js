import * as dashboardRepository from '../repositories/dashboardRepository.js';

export const getDashboardMetrics = async (userId) => {
  const stats = await dashboardRepository.getTaskStats(userId);
  
  // Convert string counts from Postgres to integers and match frontend keys
  return {
    total: parseInt(stats.total_tasks, 10),
    pending: parseInt(stats.pending_tasks, 10),
    inProgress: parseInt(stats.in_progress_tasks, 10),
    completed: parseInt(stats.completed_tasks, 10),
    overdue: parseInt(stats.overdue_tasks, 10),
    myTasks: parseInt(stats.my_tasks, 10)
  };
};