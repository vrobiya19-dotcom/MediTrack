import { readDb, writeDb } from "../data/db.js";
import { ROLES } from "../config/constants.js";

export async function getAllPatients(req, res) {
  try {
    const db = await readDb();
    const { role, doctorId } = req.user;

    let filteredPatients = db.patients;

    if (role === ROLES.CLINICIAN) {
      filteredPatients = db.patients.filter(p => p.doctorId === doctorId);
    }

    return res.status(200).json(filteredPatients);
  } catch (error) {
    console.error("Bemorlarni olishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Bemorlar ro'yxatini olishda xatolik yuz berdi."
    });
  }
}

export async function addPatient(req, res) {
  try {
    const { name, age, gender, phone, email, doctorId, initialDescription, diseaseId } = req.body;
    const { role, name: creatorName } = req.user;

    if (!name || !age || !gender) {
      return res.status(400).json({
        success: false,
        message: "Ism, yosh va jins bo'limlari to'ldirilishi shart."
      });
    }

    const db = await readDb();

    const newPatient = {
      id: Date.now(),
      name,
      age: Number(age),
      gender: gender.toLowerCase(),
      phone: phone || "",
      email: email || `${name.split(" ")[0].toLowerCase()}@mail.com`,

      doctorId: doctorId ? Number(doctorId) : req.user.doctorId,
      initialDescription: initialDescription || "",
      createdAt: new Date().toISOString().split("T")[0],
      createdAtTimestamp: Date.now(),
      creatorName: creatorName || "Qabulxona",
      creatorRole: role || "reception",
      diseases: [],
      comments: []
    };

    if (diseaseId && role === ROLES.CLINICIAN) {
      newPatient.diseases.push({
        diseaseId: Number(diseaseId),
        severity: "medium",
        status: "active",
        notes: "",
        date: new Date().toISOString().split("T")[0],
        timestamp: Date.now(),
        creatorName: creatorName,
        creatorRole: role
      });
    }

    db.patients.push(newPatient);
    await writeDb(db);

    return res.status(201).json({
      success: true,
      message: "Bemor muvaffaqiyatli ro'yxatga olindi.",
      data: newPatient
    });

  } catch (error) {
    console.error("Bemor qo'shishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Bemor qo'shishda xatolik yuz berdi."
    });
  }
}

export async function updatePatient(req, res) {
  try {
    const patientId = Number(req.params.id);
    const { name, age, gender, phone, email, doctorId, initialDescription, diseases } = req.body;
    const { role } = req.user;

    const db = await readDb();

    const patientIndex = db.patients.findIndex(p => p.id === patientId);
    if (patientIndex === -1) {
      return res.status(404).json({
        success: false,
        message: "Bemor topilmadi."
      });
    }

    const currentPatient = db.patients[patientIndex];

    let isInitialDescEdited = currentPatient.initialDescriptionEdited;
    if (initialDescription !== undefined && initialDescription.trim() !== currentPatient.initialDescription.trim()) {
      isInitialDescEdited = true;
    }

    let updatedDiseases = currentPatient.diseases || [];
    if (role === ROLES.CLINICIAN && diseases !== undefined) {
      updatedDiseases = diseases;
    }

    db.patients[patientIndex] = {
      ...currentPatient,
      name: name || currentPatient.name,
      age: age ? Number(age) : currentPatient.age,
      gender: gender ? gender.toLowerCase() : currentPatient.gender,
      phone: phone !== undefined ? phone : currentPatient.phone,
      email: email !== undefined ? email : currentPatient.email,
      doctorId: doctorId ? Number(doctorId) : currentPatient.doctorId,
      initialDescription: initialDescription !== undefined ? initialDescription : currentPatient.initialDescription,
      initialDescriptionEdited: isInitialDescEdited,
      diseases: updatedDiseases
    };

    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Bemor ma'lumotlari muvaffaqiyatli yangilandi.",
      data: db.patients[patientIndex]
    });

  } catch (error) {
    console.error("Bemor yangilashda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Bemor ma'lumotlarini yangilashda xatolik yuz berdi."
    });
  }
}

export async function deletePatient(req, res) {
  try {
    const patientId = Number(req.params.id);
    const db = await readDb();

    const patientExists = db.patients.some(p => p.id === patientId);
    if (!patientExists) {
      return res.status(404).json({
        success: false,
        message: "Bemor topilmadi."
      });
    }

    db.patients = db.patients.filter(p => p.id !== patientId);
    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Bemor muvaffaqiyatli o'chirildi."
    });
  } catch (error) {
    console.error("Bemor o'chirishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Bemor o'chirishda xatolik yuz berdi."
    });
  }
}

export async function addDiagnosis(req, res) {
  try {
    const patientId = Number(req.params.id);
    const { diseaseId, notes, severity } = req.body;
    const { role, name: creatorName } = req.user;

    if (!diseaseId) {
      return res.status(400).json({
        success: false,
        message: "Kasallik IDsi ko'rsatilishi shart."
      });
    }

    const db = await readDb();
    const patient = db.patients.find(p => p.id === patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Bemor topilmadi."
      });
    }

    const newDiagnosis = {
      diseaseId: Number(diseaseId),
      severity: severity || "medium",
      status: "active",
      notes: notes || "",
      date: new Date().toISOString().split("T")[0],
      timestamp: Date.now(),
      creatorName: creatorName,
      creatorRole: role
    };

    if (!patient.diseases) patient.diseases = [];
    patient.diseases.push(newDiagnosis);

    await writeDb(db);

    return res.status(201).json({
      success: true,
      message: "Yangi tashxis muvaffaqiyatli qo'shildi.",
      data: newDiagnosis
    });

  } catch (error) {
    console.error("Tashxis qo'shishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Tashxis qo'shishda xatolik yuz berdi."
    });
  }
}

export async function updateDiagnosis(req, res) {
  try {
    const patientId = Number(req.params.id);
    const diagnosisIndex = Number(req.params.index);
    const { notes } = req.body;

    const db = await readDb();
    const patient = db.patients.find(p => p.id === patientId);
    if (!patient || !patient.diseases || !patient.diseases[diagnosisIndex]) {
      return res.status(404).json({
        success: false,
        message: "Tashxis topilmadi."
      });
    }

    patient.diseases[diagnosisIndex].notes = notes;
    patient.diseases[diagnosisIndex].edited = true;

    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Tashxis izohi muvaffaqiyatli yangilandi."
    });

  } catch (error) {
    console.error("Tashxis yangilashda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Tashxis yangilashda xatolik yuz berdi."
    });
  }
}

export async function deleteDiagnosis(req, res) {
  try {
    const patientId = Number(req.params.id);
    const diagnosisIndex = Number(req.params.index);

    const db = await readDb();
    const patient = db.patients.find(p => p.id === patientId);
    if (!patient || !patient.diseases || !patient.diseases[diagnosisIndex]) {
      return res.status(404).json({
        success: false,
        message: "Tashxis topilmadi."
      });
    }

    patient.diseases.splice(diagnosisIndex, 1);
    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Tashxis muvaffaqiyatli o'chirildi."
    });

  } catch (error) {
    console.error("Tashxis o'chirishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Tashxis o'chirishda xatolik yuz berdi."
    });
  }
}

export async function addComment(req, res) {
  try {
    const patientId = Number(req.params.id);
    const { text } = req.body;
    const { role, name: senderName } = req.user;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Tavsif matni bo'sh bo'lishi mumkin emas."
      });
    }

    const db = await readDb();
    const patient = db.patients.find(p => p.id === patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Bemor topilmadi."
      });
    }

    const dateStr = new Date().toLocaleString("uz-UZ", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });

    const newComment = {
      sender: senderName,
      role: role,
      text: text.trim(),
      date: dateStr,
      timestamp: Date.now()
    };

    if (!patient.comments) patient.comments = [];
    patient.comments.push(newComment);

    await writeDb(db);

    return res.status(201).json({
      success: true,
      message: "Tavsif muvaffaqiyatli qo'shildi.",
      data: newComment,
      commentIndex: patient.comments.length - 1
    });

  } catch (error) {
    console.error("Tavsif qo'shishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Tavsif qo'shishda xatolik yuz berdi."
    });
  }
}

export async function updateComment(req, res) {
  try {
    const patientId = Number(req.params.id);
    const commentIndex = Number(req.params.index);
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Tavsif matni bo'sh bo'lishi mumkin emas."
      });
    }

    const db = await readDb();
    const patient = db.patients.find(p => p.id === patientId);
    if (!patient || !patient.comments || !patient.comments[commentIndex]) {
      return res.status(404).json({
        success: false,
        message: "Tavsif topilmadi."
      });
    }

    patient.comments[commentIndex].text = text.trim();
    patient.comments[commentIndex].edited = true;

    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Tavsif muvaffaqiyatli yangilandi."
    });

  } catch (error) {
    console.error("Tavsif yangilashda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Tavsif yangilashda xatolik yuz berdi."
    });
  }
}

export async function deleteComment(req, res) {
  try {
    const patientId = Number(req.params.id);
    const commentIndex = Number(req.params.index);

    const db = await readDb();
    const patient = db.patients.find(p => p.id === patientId);
    if (!patient || !patient.comments || !patient.comments[commentIndex]) {
      return res.status(404).json({
        success: false,
        message: "Tavsif topilmadi."
      });
    }

    patient.comments.splice(commentIndex, 1);
    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Tavsif muvaffaqiyatli o'chirildi."
    });

  } catch (error) {
    console.error("Tavsif o'chirishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Tavsif o'chirishda xatolik yuz berdi."
    });
  }
}

export async function updateInitialComplaint(req, res) {
  try {
    const patientId = Number(req.params.id);
    const { initialDescription } = req.body;

    if (initialDescription === undefined) {
      return res.status(400).json({
        success: false,
        message: "Dastlabki shikoyat matni yuborilishi shart."
      });
    }

    const db = await readDb();
    const patient = db.patients.find(p => p.id === patientId);
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Bemor topilmadi."
      });
    }

    patient.initialDescription = initialDescription.trim();
    patient.initialDescriptionEdited = true;

    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Dastlabki shikoyatlar muvaffaqiyatli yangilandi."
    });

  } catch (error) {
    console.error("Dastlabki shikoyatni yangilashda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Dastlabki shikoyatni yangilashda xatolik yuz berdi."
    });
  }
}
