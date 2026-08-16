import * as commentService from '../services/commentService.js';

export const getComments = async (req, res) => {
  try {
    const { taskId } = req.params;
    const comments = await commentService.getCommentsByTaskId(taskId);
    res.status(200).json({ success: true, data: comments });
  } catch (error) {
    console.error("Get Comments Error:", error);
    res.status(500).json({ success: false, message: 'Failed to fetch comments' });
  }
};

export const createComment = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { comment } = req.body; 
    const userId = req.user.id; 

    const newComment = await commentService.createComment(taskId, userId, comment);
    res.status(201).json({ success: true, data: newComment });
  } catch (error) {
    console.error("Create Comment Error:", error);
    res.status(400).json({ success: false, message: error.message || 'Failed to add comment' });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    await commentService.deleteComment(commentId, userId, userRole);
    res.status(200).json({ success: true, message: 'Comment deleted successfully' });
  } catch (error) {
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ success: false, message: error.message });
    }
    if (error.message === 'Comment not found') {
      return res.status(404).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: 'Failed to delete comment' });
  }
};