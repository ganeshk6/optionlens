import { Router } from "express";
import { authenticateToken } from "../../middlewares/auth.middleware.js";
import { uploadOptionChainController, getOptionChainController } from "./optionChain.controller.js";
import { csvUpload } from "./optionChain.upload.js";

const router = Router();

router.post(
    "/upload",
    authenticateToken,
    csvUpload.single("file"),
    (req, _res, next) => {
        console.log("Content-Type:", req.headers["content-type"]);
        next();
    },
    uploadOptionChainController
);
router.get("/",authenticateToken,getOptionChainController);

export default router;