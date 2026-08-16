import * as commentRepository from '../repositories/commentRepository.js';

export const getCommentsByTaskId = async (taskId) => {
  return await commentRepository.getCommentsByTaskId(taskId);
};

export const createComment = async (taskId, userId, commentText) => {
  if (!commentText || !commentText.trim()) {
    throw new Error('Comment cannot be empty');
  }
  return await commentRepository.createComment(taskId, userId, commentText);
};

export const deleteComment = async (commentId, userId, userRole) => {
  const deleted = await commentRepository.deleteComment(commentId, userId, userRole);
  if (!deleted) {
    throw new Error('Comment not found');
  }
  return true;
};