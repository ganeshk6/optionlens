
import { Router } from "express";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { 
    createStrategyController, 
    getStrategiesController, 
    getStrategyByIdController, 
    deleteStrategyController, 
    getStrategyPresetsController,
    analyzeStrategyController,
    getStrategyAnalysisResultsController
} from "./strategy.controller.js";

const router = Router();

router.post("/",authenticateToken,createStrategyController);
router.post("/analyze", authenticateToken, analyzeStrategyController);

router.get("/",authenticateToken,getStrategiesController);
router.get("/presets", getStrategyPresetsController);
router.get("/results",authenticateToken,getStrategyAnalysisResultsController);
router.get("/:id",authenticateToken,getStrategyByIdController);

router.delete("/:id",authenticateToken,deleteStrategyController);

export default router;
