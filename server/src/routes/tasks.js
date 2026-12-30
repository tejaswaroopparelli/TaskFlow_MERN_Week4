import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
router.use(protect);
router.get("/", async (req, res, next) => {
  try {
    res.json({
      tasks: await Task.find({ owner: req.user._id }).sort({ createdAt: -1 }),
    });
  } catch (e) {
    next(e);
  }
});
router.post("/", async (req, res, next) => {
  try {
    const { title, description, priority, dueDate } = req.body;
    if (!title?.trim())
      return res.status(400).json({ message: "Task title is required." });
    const task = await Task.create({
      title: title.trim(),
      description,
      priority,
      dueDate: dueDate || null,
      owner: req.user._id,
    });
    res.status(201).json({ task });
  } catch (e) {
    next(e);
  }
});
router.patch("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ message: "Invalid task ID." });
    const allowed = ["title", "description", "status", "priority", "dueDate"];
    const updates = Object.fromEntries(
      Object.entries(req.body).filter(([k]) => allowed.includes(k)),
    );
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      updates,
      { new: true, runValidators: true },
    );
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ task });
  } catch (e) {
    next(e);
  }
});
router.delete("/:id", adminOnly, async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id });
    if (!task) return res.status(404).json({ message: "Task not found." });
    res.json({ message: "Task deleted." });
  } catch (e) {
    next(e);
  }
});
export default router;
