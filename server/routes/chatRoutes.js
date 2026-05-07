const express = require('express');
const { getMessages, sendMessage, getChatList, markAsRead } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', protect, getChatList);
router.get('/:otherUserId', protect, getMessages);
router.post('/', protect, sendMessage);
router.put('/:otherUserId/read', protect, markAsRead);

module.exports = router;
