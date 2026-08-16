import * as userRepository from '../repositories/userRepository.js';

export const getUsers = async (queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = parseInt(queryParams.limit, 10) || 10;
  const { search, role, sortBy, sortOrder } = queryParams;

  const { users, total } = await userRepository.getUsers({
    search,
    role,
    sortBy,
    sortOrder,
    page,
    limit
  });

  return {
    data: users,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const getUserById = async (id) => {
  const user = await userRepository.getUserById(id);
  if (!user) throw new Error('User not found');
  return user;
};

export const createUser = async (userData) => {
  return await userRepository.createUser(userData);
};

export const updateUser = async (id, userData) => {
  const user = await userRepository.updateUser(id, userData);
  if (!user) throw new Error('User not found');
  return user;
};

export const deleteUser = async (id) => {
  const user = await userRepository.deleteUser(id);
  if (!user) throw new Error('User not found');
  return true;
};