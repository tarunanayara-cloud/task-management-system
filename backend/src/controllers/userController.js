import * as userService from '../services/userService.js';

export const getUsers = async (req, res) => {
  try {
    const result = await userService.getUsers(req.query);
    res.status(200).json({ success: true, data: result.data, meta: result.meta });
  } catch (error) {
    console.error("Get Users Error:", error);
    res.status(500).json({ success: false, message: 'Server error while fetching users' });
  }
};

export const getUserById = async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};

export const createUser = async (req, res) => {
  try {
    const user = await userService.createUser(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Failed to create user' });
  }
};

export const updateUser = async (req, res) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Failed to update user' });
  }
};

export const deleteUser = async (req, res) => {
  try {
    await userService.deleteUser(req.params.id);
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(404).json({ success: false, message: error.message });
  }
};