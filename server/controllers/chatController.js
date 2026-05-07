const Chat = require('../models/Chat');

exports.getMessages = async (req, res) => {
  try {
    const { otherUserId } = req.params;
    const messages = await Chat.find({
      $or: [
        { senderId: req.user._id, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: req.user._id }
      ]
    }).sort({ timestamp: 1 });

    // Mark messages as read
    await Chat.updateMany(
      { senderId: otherUserId, receiverId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, message } = req.body;

    if (receiverId === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot send messages to yourself' });
    }

    const chat = await Chat.create({
      senderId: req.user._id,
      receiverId,
      message
    });
    res.status(201).json(chat);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.getChatList = async (req, res) => {
  try {
    const chats = await Chat.find({
      $or: [{ senderId: req.user._id }, { receiverId: req.user._id }]
    })
    .populate('senderId', 'name email')
    .populate('receiverId', 'name email')
    .sort({ timestamp: -1 });

    const chatList = [];
    const seen = new Set();

    chats.forEach(chat => {
      const otherUser = chat.senderId._id.toString() === req.user._id.toString() 
        ? chat.receiverId 
        : chat.senderId;
      
      if (!seen.has(otherUser._id.toString())) {
        seen.add(otherUser._id.toString());
        
        // Count unread messages for this specific conversation
        const unreadCount = chats.filter(c => 
          c.senderId._id.toString() === otherUser._id.toString() && 
          c.receiverId._id.toString() === req.user._id.toString() && 
          !c.isRead
        ).length;

        chatList.push({
          user: otherUser,
          lastMessage: chat.message,
          timestamp: chat.timestamp,
          unreadCount
        });
      }
    });
    res.json(chatList);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const { otherUserId } = req.params;
    await Chat.updateMany(
      { senderId: otherUserId, receiverId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );
    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
