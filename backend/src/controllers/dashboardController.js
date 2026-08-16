import * as dashboardService from '../services/dashboardService.js';

export const getDashboard = async (req, res) => {
  try {
    // We will get this from the JWT auth middleware later!
    // Fallback to a fake UUID if req.user is undefined so the query doesn't crash
    const userId = req.user?.id || '00000000-0000-0000-0000-000000000000'; 

    const metrics = await dashboardService.getDashboardMetrics(userId);
    res.status(200).json({ success: true, data: metrics });
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};