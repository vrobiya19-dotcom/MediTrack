import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { readDb } from "../data/db.js";

export async function login(req, res) {
  try {

    const { email, password, role } = req.body || {};

    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Email, parol va rol to'ldirilishi shart."
      });
    }

    const db = await readDb();

    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Ushbu email manzili bilan foydalanuvchi topilmadi."
      });
    }

    if (user.role !== role) {
      return res.status(401).json({
        success: false,
        message: "Siz tanlagan rol tizimdagi rolingizga mos kelmaydi."
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Kiritilgan parol noto'g'ri."
      });
    }

    const tokenPayload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      doctorId: user.doctorId || null
    };

    const token = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET || "meditrack_super_secret_key_2026",
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      success: true,
      message: "Tizimga muvaffaqiyatli kirdingiz.",
      token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        doctorId: user.doctorId || null
      }
    });

  } catch (error) {

    console.error("Login xatoligi:", error);
    return res.status(500).json({
      success: false,
      message: "Serverda login jarayonida xatolik yuz berdi."
    });
  }
}
