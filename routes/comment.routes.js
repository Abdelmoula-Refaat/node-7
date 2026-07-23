const express = require('express');
const router = express.Router();
const commentController = require('../controllers/comment.controller');

router.get('/comments/search', commentController.searchComments);
router.get('/comments/newest/:postId', commentController.getNewestComments);
router.get('/comments/details/:id', commentController.getCommentDetails);
router.post('/comments/find-or-create', commentController.findOrCreateComment);

router.post('/comments', commentController.createComments);
router.patch('/comments/:commentId', commentController.updateComment);

module.exports = router;
