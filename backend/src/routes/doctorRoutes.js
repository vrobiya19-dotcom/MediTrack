import express from "express";
import {
  getAllDoctors,
  addDoctor,
  updateDoctor,
  deleteDoctor
} from "../controllers/doctorController.js";
import { authenticateToken, requireRoles } from "../middleware/authMiddleware.js";
import { ROLES } from "../config/constants.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", getAllDoctors);

router.post("/", requireRoles([ROLES.ADMIN]), addDoctor);

router.put("/:id", requireRoles([ROLES.ADMIN]), updateDoctor);

router.delete("/:id", requireRoles([ROLES.ADMIN]), deleteDoctor);

export default router;
