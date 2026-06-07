import { readDb, writeDb } from "../data/db.js";

export async function getAllDiseases(req, res) {
  try {

    const db = await readDb();

    return res.status(200).json(db.diseases || []);
  } catch (error) {
    console.error("Kasalliklarni olishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Kasalliklar ro'yxatini olishda xatolik yuz berdi."
    });
  }
}

export async function addDisease(req, res) {
  try {
    const { name, category, icdCode, description } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Kasallik nomi kiritilishi shart."
      });
    }

    const db = await readDb();

    const diseaseExists = (db.diseases || []).some(
      d => d.name.toLowerCase() === name.trim().toLowerCase()
    );

    if (diseaseExists) {
      return res.status(400).json({
        success: false,
        message: "Ushbu nomdagi kasallik bazada allaqachon mavjud."
      });
    }

    const newDisease = {
      id: Date.now(),
      name: name.trim(),
      category: category ? category.trim() : "Umumiy",
      icdCode: icdCode ? icdCode.trim() : "-",
      description: description ? description.trim() : ""
    };

    if (!db.diseases) db.diseases = [];
    db.diseases.push(newDisease);

    await writeDb(db);

    return res.status(201).json({
      success: true,
      message: "Kasallik muvaffaqiyatli qo'shildi.",
      data: newDisease
    });
  } catch (error) {
    console.error("Kasallik qo'shishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Kasallik qo'shishda xatolik yuz berdi."
    });
  }
}

export async function updateDisease(req, res) {
  try {
    const diseaseId = Number(req.params.id);
    const { name, category, icdCode, description } = req.body || {};

    const db = await readDb();

    const index = (db.diseases || []).findIndex(d => d.id === diseaseId);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "Kasallik topilmadi."
      });
    }

    if (name && name.trim().toLowerCase() !== db.diseases[index].name.toLowerCase()) {
      const nameExists = db.diseases.some(
        d => d.id !== diseaseId && d.name.toLowerCase() === name.trim().toLowerCase()
      );
      if (nameExists) {
        return res.status(400).json({
          success: false,
          message: "Ushbu nomdagi boshqa kasallik allaqachon mavjud."
        });
      }
    }

    db.diseases[index] = {
      ...db.diseases[index],
      name: name ? name.trim() : db.diseases[index].name,
      category: category !== undefined ? (category.trim() || "Umumiy") : db.diseases[index].category,
      icdCode: icdCode !== undefined ? (icdCode.trim() || "-") : db.diseases[index].icdCode,
      description: description !== undefined ? description.trim() : db.diseases[index].description
    };

    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Kasallik muvaffaqiyatli tahrirlandi.",
      data: db.diseases[index]
    });
  } catch (error) {
    console.error("Kasallikni tahrirlashda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Kasallikni tahrirlashda xatolik yuz berdi."
    });
  }
}

export async function deleteDisease(req, res) {
  try {
    const diseaseId = Number(req.params.id);

    const db = await readDb();

    const exists = (db.diseases || []).some(d => d.id === diseaseId);
    if (!exists) {
      return res.status(404).json({
        success: false,
        message: "Kasallik topilmadi."
      });
    }

    const hasAssignedPatients = (db.patients || []).some(p =>
      (p.diseases || []).some(pd => pd.diseaseId === diseaseId)
    );

    if (hasAssignedPatients) {
      return res.status(400).json({
        success: false,
        message: "Ushbu kasallik ba'zi bemorlarga tashxis qilib qo'yilgan. Uni o'chirish mumkin emas."
      });
    }

    db.diseases = db.diseases.filter(d => d.id !== diseaseId);

    await writeDb(db);

    return res.status(200).json({
      success: true,
      message: "Kasallik muvaffaqiyatli o'chirildi."
    });
  } catch (error) {
    console.error("Kasallikni o'chirishda xato:", error);
    return res.status(500).json({
      success: false,
      message: "Kasallikni o'chirishda xatolik yuz berdi."
    });
  }
}
