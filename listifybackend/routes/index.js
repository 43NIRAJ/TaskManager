import express from "express";
import userRoutes from "./userRoutes.js";
import taskRoutes from "./taskRoutes.js";
import meetingRoutes from "./meetingRoutes.js";

const router = express.Router();

router.use("/user", userRoutes);
router.use("/meeting", meetingRoutes);
router.use("/task", taskRoutes);

export default router;