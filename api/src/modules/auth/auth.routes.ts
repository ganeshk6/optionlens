import { Router } from "express";

import {
    signupController,
    loginController,
    getMeController,
    logoutController
} from "./auth.controller.js";
import { authenticateToken } from "../../middlewares/auth.middleware.js";

const router = Router();

router.post("/signup", signupController);
router.post("/login", loginController);

router.get("/me", authenticateToken, getMeController);
router.post("/logout", authenticateToken, logoutController);

export default router;