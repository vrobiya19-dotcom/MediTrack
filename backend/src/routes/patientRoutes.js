import express from "express";
import {
  getAllPatients,
  addPatient,
  updatePatient,
  deletePatient,
  addDiagnosis,
  updateDiagnosis,
  deleteDiagnosis,
  addComment,
  updateComment,
  deleteComment,
  updateInitialComplaint
} from "../controllers/patientController.js";
import { authenticateToken, requireRoles } from "../middleware/authMiddleware.js";
import { ROLES } from "../config/constants.js";

const router = express.Router();

router.use(authenticateToken);

router.get("/", getAllPatients);

router.post("/", addPatient);

router.put("/:id", updatePatient);

router.delete("/:id", deletePatient);

router.put("/:id/initial-complaint", updateInitialComplaint);

router.post("/:id/diagnoses", requireRoles([ROLES.CLINICIAN, ROLES.ADMIN]), addDiagnosis);

router.put("/:id/diagnoses/:index", requireRoles([ROLES.CLINICIAN, ROLES.ADMIN]), updateDiagnosis);

router.delete("/:id/diagnoses/:index", requireRoles([ROLES.CLINICIAN, ROLES.ADMIN]), deleteDiagnosis);

router.post("/:id/comments", addComment);

router.put("/:id/comments/:index", updateComment);

router.delete("/:id/comments/:index", deleteComment);

export default router;
