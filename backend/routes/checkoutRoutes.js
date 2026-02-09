import express from "express";
import { checkout } from "../controllers/checkoutController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/", authenticateToken, checkout);

export default router;
