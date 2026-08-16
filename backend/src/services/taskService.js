import * as taskRepository from '../repositories/taskRepository.js';
import * as activityRepository from '../repositories/activityRepository.js';

export const getAllTasks = async (queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = parseInt(queryParams.limit, 10) || 10;
  
  const { status, priority, assignee, search, sortBy, sortOrder } = queryParams;

  const { tasks, total } = await taskRepository.getTasks({ 
    status, 
    priority, 
    assignee, 
    search, 
    sortBy, 
    sortOrder, 
    page, 
    limit 
  });

  return {
    data: tasks,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const getTaskById = async (id) => {
  const task = await taskRepository.getTaskById(id);
  if (!task) throw new Error('Task not found');
  return task;
};

export const createTask = async (taskData, userId = null) => {
  const actualUserId = userId || taskData.userId || null;
  const cleanTaskData = { ...taskData };
  delete cleanTaskData.userId;

  if (cleanTaskData.due_date) {
    cleanTaskData.due_date = cleanTaskData.due_date.substring(0, 10);
  }

  const newTask = await taskRepository.createTask(cleanTaskData);
  
  await activityRepository.createActivity({
    taskId: newTask.id,
    userId: actualUserId,
    action: 'CREATED',
    details: 'created this task'
  });

  return newTask;
};

export const updateTask = async (id, taskData, userId = null) => {
  const actualUserId = userId || taskData.userId || null;
  const cleanTaskData = { ...taskData };
  delete cleanTaskData.userId;

  if (cleanTaskData.due_date) {
    cleanTaskData.due_date = cleanTaskData.due_date.substring(0, 10);
  }

  const oldTask = await taskRepository.getTaskById(id);
  if (!oldTask) throw new Error('Task not found');

  const updatedTask = await taskRepository.updateTask(id, cleanTaskData);
  if (!updatedTask) throw new Error('Task not found');

  const changes = [];
  if (oldTask.status !== updatedTask.status) {
    changes.push(`changed status from ${oldTask.status} to ${updatedTask.status}`);
  }
  if (oldTask.priority !== updatedTask.priority) {
    changes.push(`changed priority from ${oldTask.priority} to ${updatedTask.priority}`);
  }
  if (oldTask.title !== updatedTask.title) {
    changes.push(`updated the title`);
  }
  if (oldTask.assigned_to !== updatedTask.assigned_to) {
    changes.push(`updated the assignee`);
  }

  const formatDateOnly = (dateVal) => {
    if (!dateVal) return '';
    if (typeof dateVal === 'string') return dateVal.substring(0, 10);
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const oldDateOnly = formatDateOnly(oldTask.due_date);
  
  if (cleanTaskData.due_date !== undefined) {
    const newDateOnly = formatDateOnly(cleanTaskData.due_date);
    if (oldDateOnly !== newDateOnly) {
      changes.push(`changed due date from ${oldDateOnly || 'None'} to ${newDateOnly || 'None'}`);
    }
  }

  const details = changes.length > 0 ? changes.join(', ') : 'updated task details';

  await activityRepository.createActivity({
    taskId: id,
    userId: actualUserId,
    action: 'UPDATED',
    details: details
  });

  return updatedTask;
};

export const deleteTask = async (id) => {
  const task = await taskRepository.deleteTask(id);
  if (!task) throw new Error('Task not found');
  return true;
};

export const getTaskActivities = async (taskId) => {
  return await activityRepository.findByTaskId(taskId);
};

export const logActivity = async ({ taskId, userId, action, details }) => {
  return await activityRepository.createActivity({ taskId, userId, action, details });
};

export const taskService = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskActivities,
  logActivity
};