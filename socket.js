import http from 'http';
import express from "express";
import { Server } from 'socket.io';
import User from './models/user.model.js'; // Add your User model import

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: true,
        methods: ["GET", "POST"],
        credentials: true
    }
});
const userSocketMap = {};

export const getSocketId=(receiverId)=>{

return userSocketMap[receiverId]

}









io.on("connection", async (socket) => {
    const userId = socket.handshake.query.userId;
    
    if (userId != undefined) {
        userSocketMap[userId] = socket.id;
        
        // ✅ Send full online users list with profile data
        await broadcastOnlineUsers();
    }

    socket.on("disconnect", async () => {
        if (userId) {
            delete userSocketMap[userId];
            await broadcastOnlineUsers(); // ✅ Update everyone
        }
    });
});

// ✅ Helper function - fetch full user data and broadcast
const broadcastOnlineUsers = async () => {
    try {
        const onlineUserIds = Object.keys(userSocketMap);
        
        // Fetch full user data for all online users
        const onlineUsersList = await User.find({
            _id: { $in: onlineUserIds }
        }).select('userName profileImage name _id').lean();
        
        // Send array of complete user objects
        io.emit('getOnlineUsers', onlineUsersList);
        console.log(`📡 Broadcasted ${onlineUsersList.length} online users`);
    } catch (error) {
        console.error('Error broadcasting online users:', error);
    }
};

export { io, server, app };