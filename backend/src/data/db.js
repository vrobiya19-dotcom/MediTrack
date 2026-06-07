import fs from "fs/promises";
import path from "path";
import bcrypt from "bcrypt";
import { fileURLToPath } from "url";
import { ROLES } from "../config/constants.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const databasePath = path.join(__dirname, "database.json");

const initialData = {
  users: [
    {
      id: 1,
      name: "Administrator",
      email: "admin@meditrack.uz",
      password: "admin123",
      role: ROLES.ADMIN
    },
    {
      id: 2,
      name: "Dr. Aliyev",
      email: "clinician@meditrack.uz",
      password: "clinician123",
      role: ROLES.CLINICIAN,
      doctorId: 1
    },
    {
      id: 3,
      name: "Qabulxona",
      email: "reception@meditrack.uz",
      password: "reception123",
      role: ROLES.RECEPTION
    }
  ],
  doctors: [
    {
      id: 1,
      name: "Dr. Aliyev",
      specialty: "Kardiolog",
      department: "Kardiologiya",
      phone: "+998901234567",
      schedule: "Dush-Juma: 09:00-17:00",
      email: "clinician@meditrack.uz"
    }
  ],
  patients: [
    {
      id: 1,
      name: "Azizbek Xasanov",
      age: 24,
      gender: "erkak",
      doctorId: 1,
      phone: "+998909876543",
      email: "azizbek@mail.com",
      initialDescription: "Bemor ko'krak qafasidagi og'riqlardan shikoyat qildi.",
      createdAt: "2026-05-10",
      createdAtTimestamp: 1778457600000,
      diseases: [
        {
          diseaseId: 1,
          severity: "high",
          status: "active",
          notes: "Kardiogramma qilindi, dori-darmonlar yozildi.",
          date: "2026-05-10",
          timestamp: 1778457600000,
          creatorName: "Dr. Aliyev",
          creatorRole: "clinician"
        }
      ],
      comments: [
        {
          sender: "Qabulxona",
          role: "reception",
          text: "Bemor birinchi marta kardiolog qabuliga yozildi.",
          date: "2026-05-10 09:30",
          timestamp: 1778455800000
        }
      ]
    }
  ],
  diseases: [
    {
      id: 1,
      name: "Yurak ishemiyasi",
      category: "Kardiologiya",
      icdCode: "I20",
      description: "Yurak qon tomirlarining torayishi natijasida kelib chiqadigan kasallik"
    },
    {
      id: 2,
      name: "Migren",
      category: "Nevrologiya",
      icdCode: "G43",
      description: "Kuchli bosh og'rig'i bilan kechadigan nevrologik kasallik"
    }
  ]
};

export async function readDb() {
  try {

    const content = await fs.readFile(databasePath, "utf-8");

    return JSON.parse(content);
  } catch (error) {

    if (error.code === "ENOENT") {
      console.log("database.json topilmadi. Yangi ma'lumotlar ombori yaratilmoqda...");

      const hashedUsers = await Promise.all(
        initialData.users.map(async (user) => {
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash(user.password, salt);
          return { ...user, password: hashedPassword };
        })
      );

      const dbData = { ...initialData, users: hashedUsers };

      await fs.writeFile(databasePath, JSON.stringify(dbData, null, 2), "utf-8");
      return dbData;
    }
    throw error;
  }
}

export async function writeDb(data) {

  await fs.writeFile(databasePath, JSON.stringify(data, null, 2), "utf-8");
}
