const { sequelize, Post, User, Comment } = require('../models');

async function createPost(req, res) {
  try {
    const { title, content, userId } = req.body;

    const post = new Post({ title, content, userId });
    await post.save();

    return res.status(201).json({ message: 'Post created successfully.' });
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({ message: error.errors.map((e) => e.message) });
    }
    return res.status(400).json({ message: error.message });
  }
}

async function deletePost(req, res) {
  try {
    const { postId } = req.params;
    const { userId } = req.body;

    const post = await Post.findByPk(postId);
    if (!post) {
      return res.status(404).json({ message: 'Post not found.' });
    }

    if (post.userId !== Number(userId)) {
      return res.status(403).json({ message: 'You are not authorized to delete this post.' });
    }

    await post.destroy();
    return res.status(200).json({ message: 'Post deleted.' });
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

async function getPostsDetails(req, res) {
  try {
    const posts = await Post.findAll({
      attributes: ['id', 'title'],
      include: [
        { model: User, as: 'user', attributes: ['id', 'name'] },
        { model: Comment, as: 'comments', attributes: ['id', 'content'] },
      ],
    });

    return res.status(200).json(posts);
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

async function getPostsCommentCount(req, res) {
  try {
    const posts = await Post.findAll({
      attributes: [
        'id',
        'title',
        [sequelize.fn('COUNT', sequelize.col('comments.id')), 'commentCount'],
      ],
      include: [{ model: Comment, as: 'comments', attributes: [] }],
      group: ['Post.id'],
    });

    return res.status(200).json(posts);
  } catch (error) {
    return res.status(500).json({ message: 'Something went wrong.', error: error.message });
  }
}

module.exports = {
  createPost,
  deletePost,
  getPostsDetails,
  getPostsCommentCount,
};
