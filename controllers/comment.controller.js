const { Op } = require('sequelize');
const { Comment, User, Post } = require('../models');

async function createComments(req, res) {
  try {
    const { comments } = req.body;
    await Comment.bulkCreate(comments);

    return res.status(201).json({ message: 'comments created.' });
  } catch (error) {
    if (error.name === 'SequelizeValidationError' || error.name === 'SequelizeBulkRecordError') {
      return res.status(400).json({ message: error.errors ? error.errors.map((e) => e.message) : error.message });
    }
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

async function updateComment(req, res) {
  try {
    const { commentId } = req.params;
    const { userId, content } = req.body;

    const comment = await Comment.findByPk(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'comment not found.' });
    }

    if (comment.userId !== Number(userId)) {
      return res.status(403).json({ message: 'You are not authorized to update this comment.' });
    }

    comment.content = content;
    await comment.save();

    return res.status(200).json({ message: 'Comment updated.' });
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

async function findOrCreateComment(req, res) {
  try {
    const { postId, userId, content } = req.body;

    const [comment, created] = await Comment.findOrCreate({
      where: { postId, userId, content },
      defaults: { postId, userId, content },
    });

    return res.status(200).json({ comment, created });
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

async function searchComments(req, res) {
  try {
    const { word } = req.query;

    const { count, rows } = await Comment.findAndCountAll({
      where: {
        content: { [Op.like]: `%${word}%` },
      },
    });

    if (count === 0) {
      return res.status(404).json({ message: 'no comments found.' });
    }

    return res.status(200).json({ count, comments: rows });
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

async function getNewestComments(req, res) {
  try {
    const { postId } = req.params;

    const comments = await Comment.findAll({
      where: { postId },
      attributes: ['id', 'content', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: 3,
    });

    return res.status(200).json(comments);
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

async function getCommentDetails(req, res) {
  try {
    const comment = await Comment.findByPk(req.params.id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Post, as: 'post', attributes: ['id', 'title', 'content'] },
      ],
    });

    if (!comment) {
      return res.status(404).json({ message: 'no comment found' });
    }

    return res.status(200).json(comment);
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

module.exports = {
  createComments,
  updateComment,
  findOrCreateComment,
  searchComments,
  getNewestComments,
  getCommentDetails,
};
