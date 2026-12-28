import { connectDB } from "./db/index.js";
import dotenv from "dotenv";
import { app } from './app.js';
import { logger } from "./utils/logger.js";

// Load environment variables
dotenv.config({ path: "./.env" });

const PORT = process.env.PORT || 3000;

// Database Connection and Server Start
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1); // Exit the process if the DB connection fails
  });


for (const event of ["unhandledRejection", "uncaughtException"]) {
  process.on(event, (err) => {
    logger.fatal({ err }, event);
    process.exit(1);
  });
}