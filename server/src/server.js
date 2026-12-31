import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";
dotenv.config();
const app = express();
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));
app.use(express.json());
app.get("/api/health", (_req, res) =>
  res.json({ status: "ok", app: "TaskFlow API" }),
);
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use((err, _req, res, _next) => {
  console.error(err);
  res
    .status(err.status || 500)
    .json({ message: err.message || "Server error" });
});
const port = process.env.PORT || 5000;
if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  console.error("Set MONGO_URI and JWT_SECRET in server/.env");
  process.exit(1);
}
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(port, () => console.log(`TaskFlow API on ${port}`)))
  .catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
