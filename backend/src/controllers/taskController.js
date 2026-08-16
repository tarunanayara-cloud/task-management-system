import * as taskService from '../services/taskService.js';

export const getTasks = async (req, res) => {
  try {
    const result = await taskService.getAllTasks(req.query);

    res.status(200).json({
      success: true,
      data: result.data,
      meta: result.meta
    });
  } catch (error) {
    console.error("Get Tasks Error:", error);
    res.status(500).json({ success: false, message: 'Server error while fetching tasks' });
  }
};

export const getTaskById = async (req, res) => {
  try {
    const task = await taskService.getTaskById(req.params.id);
    res.status(200).json({ success: true, data: task });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

export const createTask = async (req, res) => {
  try {
    console.log(">>> [CONTROLLER] createTask hit at:", new Date().toISOString(), "Body:", req.body);
    const task = await taskService.createTask(req.body);
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    console.error("Create Task Error:", error);
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    console.log(">>> [CONTROLLER] updateTask hit for ID:", req.params.id, "at:", new Date().toISOString());
    console.log(">>> Request Body:", req.body);
    
    const { id } = req.params;
    const userId = req.user?.id || req.body.userId;

    const updatedTask = await taskService.updateTask(id, req.body, userId);

    console.log(">>> [CONTROLLER] updateTask completed successfully for ID:", id);
    return res.status(200).json({ success: true, data: updatedTask });
  } catch (err) {
    console.error("Update Task Error:", err);
    return res.status(500).json({ success: false, message: err.message || 'Failed to update task' });
  }
};

export const deleteTask = async (req, res) => {
  try {
    await taskService.deleteTask(req.params.id);
    res.status(200).json({ success: true, message: 'Task deleted successfully' });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

export const getActivities = async (req, res) => {
  try {
    const { id } = req.params;
    const activities = await taskService.getTaskActivities(id);
    return res.status(200).json({ success: true, data: activities });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to fetch task activity history' });
  }
};