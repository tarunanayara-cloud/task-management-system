import * as externalApiService from '../services/externalApiService.js';

export const getExternalUsers = async (req, res) => {
  try {
    // Pass req.query so the service can read page, limit, search, sortBy, etc.
    const result = await externalApiService.fetchExternalUsers(req.query);
    
    res.status(200).json({ 
      success: true, 
      data: result.data,
      meta: result.meta // Send pagination metadata back to client
    });
  } catch (error) {
    console.error('External API Integration Error:', error.message);
    res.status(503).json({ 
      success: false, 
      message: error.message || 'Failed to fetch data from external service.' 
    });
  }
};