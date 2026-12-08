
import { Router } from "express";

import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { explainStrategyController } from "./ai.controller.js";

const router = Router();

router.post("/explain",authenticateToken,explainStrategyController);

export default router;
