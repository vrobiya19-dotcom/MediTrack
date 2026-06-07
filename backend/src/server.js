import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import doctorRoutes from "./routes/doctorRoutes.js";
import patientRoutes from "./routes/patientRoutes.js";
import diseaseRoutes from "./routes/diseaseRoutes.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 5000;

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/patients", patientRoutes);
app.use("/api/diseases", diseaseRoutes);

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`  MediTrack Back-end server muvaffaqiyatli ishladi!`);
  console.log(`  Manzil: http://localhost:${PORT}`);
  console.log(`====================================================`);
});
