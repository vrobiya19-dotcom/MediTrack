export let doctors = [];
export let patients = [];
export let diseases = [];

const API_URL = "http://localhost:5000/api";

export async function apiRequest(endpoint, options = {}) {

  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { "Authorization": `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers
    });

    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.hash = "#login";
      throw new Error("Sessiya muddati tugadi. Iltimos, qayta tizimga kiring.");
    }

    return response;
  } catch (error) {
    console.error("API so'rovida xatolik:", error);
    throw error;
  }
}

export async function loadData() {
  const token = localStorage.getItem("token");
  if (!token) return;

  try {
    const [docsRes, patsRes, disRes] = await Promise.all([
      apiRequest("/doctors"),
      apiRequest("/patients"),
      apiRequest("/diseases")
    ]);

    if (docsRes.ok) {
      const docs = await docsRes.json();
      doctors.length = 0;
      doctors.push(...docs);
    }

    if (patsRes.ok) {
      const pats = await patsRes.json();
      patients.length = 0;
      patients.push(...pats);
    }

    if (disRes.ok) {
      const dis = await disRes.json();
      diseases.length = 0;
      diseases.push(...dis);
    }
  } catch (error) {
    console.error("Ma'lumotlarni yuklashda xatolik yuz berdi:", error);
  }
}

export function saveDoctors() {
  console.warn("saveDoctors() endi ishlatilmaydi, ma'lumotlar backendda saqlanadi.");
}

export function savePatients() {
  console.warn("savePatients() endi ishlatilmaydi, ma'lumotlar backendda saqlanadi.");
}

export function saveDiseases() {
  console.warn("saveDiseases() endi ishlatilmaydi, ma'lumotlar backendda saqlanadi.");
}
