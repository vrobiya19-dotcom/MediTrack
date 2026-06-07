import bcrypt from "bcrypt";
import { readDb, writeDb } from "../data/db.js";
import { ROLES } from "../config/constants.js";

export async function getAllDoctors(req, res) {
  try {

    const db = await readDb();

    return res.status(200).json(db.doctors);
  } catch (error) {
    console.error("Shifokorlarni olishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Shifokorlar ro'yxatini olishda xatolik yuz berdi."
    });
  }
}

export async function addDoctor(req, res) {
  try {
    const { name, email, specialty, department, phone, schedule } = req.body;

    if (!name || !email || !specialty || !department || !phone || !schedule) {
      return res.status(400).json({
        success: false,
        message: "Barcha majburiy maydonlar to'ldirilishi shart."
      });
    }

    const db = await readDb();

    const emailExists = db.users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: "Ushbu email manzili tizimda allaqachon ro'yxatdan o'tgan."
      });
    }

    const doctorId = Date.now();

    const newDoctor = {
      id: doctorId,
      name,
      email: email.toLowerCase(),
      specialty,
      department,
      phone,
      schedule
    };

    const defaultPassword = "clinician123";
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(defaultPassword, salt);

    const newClinicianUser = {
      id: Date.now() + 1,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: ROLES.CLINICIAN,
      doctorId: doctorId
    };

    db.doctors.push(newDoctor);
    db.users.push(newClinicianUser);

    await writeDb(db);

    return res.status(201).json({
      success: true,
      message: "Shifokor va uning tizimga kirish akkaunti muvaffaqiyatli yaratildi.",
      data: newDoctor
    });

  } catch (error) {
    console.error("Shifokor qo'shishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Shifokor qo'shishda xatolik yuz berdi."
    });
  }
}

export async function updateDoctor(req, res) {
  try {
    const doctorId = Number(req.params.id);
    const { name, email, specialty, department, phone, schedule } = req.body;

    const db = await readDb();

    const doctorIndex = db.doctors.findIndex(d => d.id === doctorId);
    if (doctorIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Shifokor topilmadi."
      });
    }

    const oldEmail = db.doctors[doctorIndex].email;
    if (email && email.toLowerCase() !== oldEmail.toLowerCase()) {
      const emailExists = db.users.some(u => u.email.toLowerCase() === email.toLowerCase() && u.doctorId !== doctorId);
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: "Ushbu email boshqa foydalanuvchi tomonidan ishlatilmoqda."
        });
      }
    }

    db.doctors[doctorIndex] = {
      ...db.doctors[doctorIndex],
      name: name || db.doctors[doctorIndex].name,
      email: email ? email.toLowerCase() : db.doctors[doctorIndex].email,
      specialty: specialty || db.doctors[doctorIndex].specialty,
      department: department || db.doctors[doctorIndex].department,
      phone: phone || db.doctors[doctorIndex].phone,
      schedule: schedule || db.doctors[doctorIndex].schedule
    };

    const userIndex = db.users.findIndex(u => u.doctorId === doctorId);
    if (userIndex !== -1) {
      db.users[userIndex].name = name || db.users[userIndex].name;
      db.users[userIndex].email = email ? email.toLowerCase() : db.users[userIndex].email;
    }

    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Shifokor ma'lumotlari muvaffaqiyatli yangilandi.",
      data: db.doctors[doctorIndex]
    });

  } catch (error) {
    console.error("Shifokor tahrirlashda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Shifokor ma'lumotlarini tahrirlashda xatolik yuz berdi."
    });
  }
}

export async function deleteDoctor(req, res) {
  try {
    const doctorId = Number(req.params.id);

    const db = await readDb();

    const doctorExists = db.doctors.some(d => d.id === doctorId);
    if (!doctorExists) {
      return res.status(404).json({
        success: false,
        message: "Shifokor topilmadi."
      });
    }

    const hasAssignedPatients = db.patients.some(p => p.doctorId === doctorId);
    if (hasAssignedPatients) {
      return res.status(400).json({
        success: false,
        message: "Bu shifokorga bemorlar biriktirilgan. Avval bemorlarni boshqa shifokorga o'tkazing."
      });
    }

    db.doctors = db.doctors.filter(d => d.id !== doctorId);

    db.users = db.users.filter(u => u.doctorId !== doctorId);

    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Shifokor muvaffaqiyatli o'chirildi."
    });

  } catch (error) {
    console.error("Shifokor o'chirishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Shifokor o'chirishda xatolik yuz berdi."
    });
  }
}
