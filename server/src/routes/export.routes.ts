import { Router } from "express";
import { ExportController } from "../controllers/export.controller.js";

const router = Router();

router.get("/pdf/:username", ExportController.downloadPdf);
router.get("/badge/:username", ExportController.downloadBadge);
router.get("/certificate/:username", ExportController.getCertificateData);
router.post("/verify", ExportController.verifySignature);
router.get("/public-key", ExportController.getPublicKey);

export default router;
