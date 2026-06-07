export function validateEmail(email) {
  if (!email || email.trim() === "") {
    return { isValid: false, error: "Email kerak" };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { isValid: false, error: "Email formati notog'ri" };
  }
  return { isValid: true, error: null };
}

export function validatePhone(phone) {
  if (!phone || phone.trim() === "") {
    return { isValid: false, error: "Telefon raqami kerak" };
  }
  const phoneRegex = /^\d{10,13}$/;
  if (!phoneRegex.test(phone.replace(/[\s\-\+]/g, ""))) {
    return { isValid: false, error: "Telefon: 10-13 ta raqam" };
  }
  return { isValid: true, error: null };
}

export function validateName(name) {
  if (!name || name.trim() === "") {
    return { isValid: false, error: "Ism kerak" };
  }
  if (name.trim().length < 2) {
    return { isValid: false, error: "Ism kamida 2 ta belgidan iborat bo'lishi kerak" };
  }
  if (/\d/.test(name)) {
    return { isValid: false, error: "Ismda raqam bo'lishi mumkin emas" };
  }
  return { isValid: true, error: null };
}

export function validateAge(age) {
  if (age === "" || age === null || age === undefined) {
    return { isValid: false, error: "Yosh kerak" };
  }
  const ageNum = parseInt(age);
  if (isNaN(ageNum) || ageNum < 0) {
    return { isValid: false, error: "Yosh noto'g'ri kiritilgan" };
  }
  return { isValid: true, error: null };
}

export function validateGender(gender) {
  if (!gender || gender === "") {
    return { isValid: false, error: "Jinsni tanlang" };
  }
  if (!["erkak", "ayol"].includes(gender)) {
    return { isValid: false, error: "Noto'g'ri jins" };
  }
  return { isValid: true, error: null };
}

export function validateICDCode(icdCode) {
  if (!icdCode || icdCode.trim() === "") {
    return { isValid: false, error: "ICD kod kerak" };
  }
  const icdRegex = /^[A-Z]\d{2}(\.[A-Z0-9]{1,3})?$/;
  if (!icdRegex.test(icdCode.toUpperCase())) {
    return { isValid: false, error: "ICD kod formati notog'ri (masalan: A00, M21)" };
  }
  return { isValid: true, error: null };
}

export function validateSeverity(severity) {
  if (!severity || severity === "") {
    return { isValid: false, error: "Og'irlik darajasi kerak" };
  }
  if (!["low", "medium", "high"].includes(severity)) {
    return { isValid: false, error: "Noto'g'ri og'irlik darajasi" };
  }
  return { isValid: true, error: null };
}

export function validateSpecialty(specialty) {
  if (!specialty || specialty.trim() === "") {
    return { isValid: false, error: "Mutaxassislik kerak" };
  }
  if (specialty.trim().length < 3) {
    return { isValid: false, error: "Mutaxassislik kamida 3 ta belgidan iborat" };
  }
  return { isValid: true, error: null };
}

export function validateDepartment(department) {
  if (!department || department.trim() === "") {
    return { isValid: false, error: "Bo'lim kerak" };
  }
  return { isValid: true, error: null };
}

export function validateDescription(description) {
  if (!description || description.trim() === "") {
    return { isValid: false, error: "Tavsif kerak" };
  }
  if (description.trim().length < 5) {
    return { isValid: false, error: "Tavsif kamida 5 ta belgidan iborat bo'lishi kerak" };
  }
  return { isValid: true, error: null };
}

export function validateDoctorSelection(doctorId) {
  if (!doctorId || doctorId === "" || doctorId === "0") {
    return { isValid: false, error: "Shifokorni tanlang" };
  }
  return { isValid: true, error: null };
}

export function validatePatientSelection(patientId) {
  if (!patientId || patientId === "" || patientId === "0") {
    return { isValid: false, error: "Bemorni tanlang" };
  }
  return { isValid: true, error: null };
}
