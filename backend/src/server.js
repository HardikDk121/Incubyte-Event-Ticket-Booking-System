import app from "./app.js";
import { connectDB } from "./config/database.js";

const BACKEND_PORT = process.env.PORT || process.env.BACKEND_PORT || 5000;
const BACKEND_URL = process.env.BACKEND_URL ||  `http://localhost:${BACKEND_PORT}`;
const startServer = async () => {
  try {
    await connectDB();
    app.listen(BACKEND_PORT, () => {
      console.log(`Server running on ${BACKEND_URL} and ${BACKEND_PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();