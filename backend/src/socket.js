const jwt = require('jsonwebtoken');
const Conversation = require('./models/Conversation');
const Message = require('./models/Message');
const { User, Roles } = require('./models/User');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

function attachSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('unauthorized'));
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      socket.user = payload;
      socket.join(`user:${payload.id}`);
      return next();
    } catch (_e) {
      return next(new Error('unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    socket.on('dm:send', async ({ conversationId, body }) => {
      try {
        // Pro-only DMs (Admin allowed)
        const dbUser = await User.findById(socket.user.id).select('role subscriptionTier').lean();
        if (!dbUser) return;
        const isAllowed = dbUser.role === Roles.Admin || dbUser.subscriptionTier === 'pro';
        if (!isAllowed) return;

        if (!conversationId || !body) return;
        const conversation = await Conversation.findById(conversationId).lean();
        if (!conversation) return;
        const isMember = conversation.members.map(String).includes(socket.user.id);
        if (!isMember) return;

        const message = await Message.create({
          conversation: conversationId,
          sender: socket.user.id,
          body: String(body).trim(),
        });

        await Conversation.findByIdAndUpdate(conversationId, { lastMessageAt: new Date() });

        const payload = {
          conversationId,
          message: {
            _id: message._id,
            conversation: message.conversation,
            sender: message.sender,
            body: message.body,
            createdAt: message.createdAt,
          },
        };

        // emit to both users
        const [a, b] = conversation.members.map(String);
        io.to(`user:${a}`).to(`user:${b}`).emit('dm:message', payload);
      } catch (err) {
        // swallow errors to keep socket alive
        // console.error(err);
      }
    });
  });
}

module.exports = attachSocket;

