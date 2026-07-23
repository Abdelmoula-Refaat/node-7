const express = require('express');
const router = express.Router();
const postController = require('../controllers/post.controller');

router.get('/posts/details', postController.getPostsDetails);
router.get('/posts/comment-count', postController.getPostsCommentCount);

router.post('/posts', postController.createPost);
router.delete('/posts/:postId', postController.deletePost);

module.exports = router;
