import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();

app.use(cors());

const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5174"
    }
});

// Store connected users
const users = new Map();

io.on("connection", (socket) => {

    console.log("Connected:", socket.id);

    // 1. Register user
    socket.on("register-user", (userId) => {

        users.set(userId, socket.id);

        console.log("Registered:", userId);
        console.log(users);

    });

    // 2. Send private message
    socket.on("private-message", (data) => {

        const receiverSocketId = users.get(data.to);

        const messageData = {
            sender: data.from,
            message: data.message,
            time: new Date().toLocaleTimeString()
        };

        if (receiverSocketId) {

            // Send only to receiver
            io.to(receiverSocketId).emit(
                "private-message",
                messageData
            );

            // Send a copy to sender's chat
            socket.emit("private-message", messageData);

        } else {

            socket.emit("user-offline", data.to);

        }

    });

    // 3. Disconnect
    socket.on("disconnect", () => {

        // Remove only this socket's user mapping
        for (const [userId, socketId] of users.entries()) {

            if (socketId === socket.id) {
                users.delete(userId);
                console.log(userId, "disconnected");
            }

        }

    });

});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});