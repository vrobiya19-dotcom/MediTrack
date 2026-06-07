import express from "express";
import {
  getAllDiseases,
  addDisease,
  updateDisease,
  deleteDisease
} from "../controllers/diseaseController.js";
import { authenticateToken, requireRoles } from "../middleware/authMiddleware.js";
import { ROLES } from "../config/constants.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", getAllDiseases);

router.post("/", requireRoles([ROLES.ADMIN, ROLES.CLINICIAN]), addDisease);

router.put("/:id", requireRoles([ROLES.ADMIN]), updateDisease);

router.delete("/:id", requireRoles([ROLES.ADMIN]), deleteDisease);

export default router;
