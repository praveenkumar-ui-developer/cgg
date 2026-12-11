import "dotenv/config";

import express from "express";
import cors from "cors";

import {connection} from "./db.js";

import authRoutes from './Routes/authRoutes.js'
import documentRoutes from "./Routes/documentRoutes.js";
import chatRoutes from "./Routes/chatRoutes.js";

const app = express();

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());


// API ROUTES

app.use("/api/auth", authRoutes);

app.use("/api/documents", documentRoutes);

app.use("/api/chat", chatRoutes);


// Health check

app.get("/", (req, res) => {

  res.send("Ask Documents API is running");

});


// Error handling

app.use((error, req, res, next) => {

  console.error(error);

  res.status(error.status || 500).json({
    message: error.message || "Something went wrong"
  });

});


// Start server

const startServer = async () => {

  await connection();

  app.listen(process.env.PORT || 5000, () => {

    console.log(
      `Server running on port ${process.env.PORT || 5000}`
    );

  });

};

startServer();