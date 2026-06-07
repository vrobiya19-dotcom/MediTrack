import { patients, doctors, diseases, apiRequest } from "../data.js";

import { Modal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { validateName, validateEmail, validateAge, validateGender, validateDoctorSelection, validateICDCode, validateDescription, validateSeverity } from "../utils/validation.js";
import { EditModal } from "../components/editModal.js";
export function PatientsPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const canEdit = user?.role === "admin" || user?.role === "clinician" || user?.role === "reception";
  const canAdd = user?.role !== undefined;
  const isClinician = user?.role === "clinician";

  setTimeout(() => {
    const addBtn = document.getElementById("addPatientBtn");
    if (addBtn) {
      addBtn.addEventListener("click", openPatientModal);
    }

    const searchInput = document.getElementById("patientSearch");
    const ageFilter = document.getElementById("ageFilter");
    const diseaseFilter = document.getElementById("diseaseFilter");

    function filterRows() {
      const searchValue = searchInput ? searchInput.value.toLowerCase() : "";
      const ageValue = ageFilter ? ageFilter.value : "all";
      const diseaseValue = diseaseFilter ? diseaseFilter.value : "all";

      const rows = document.querySelectorAll("tbody tr.patient-row");

      rows.forEach(row => {
        const name = row.dataset.name.toLowerCase();
        const phone = row.dataset.phone.toLowerCase();
        const age = parseInt(row.dataset.age);
        const diseasesArr = row.dataset.diseases.split(",").filter(x => x);

        const matchesSearch = name.includes(searchValue) || phone.includes(searchValue);

        let matchesAge = true;
        if (ageValue === "adult") matchesAge = age >= 18;
        if (ageValue === "child") matchesAge = age < 18;

        let matchesDisease = true;
        if (diseaseValue !== "all") {
          matchesDisease = diseasesArr.includes(diseaseValue);
        }

        row.style.display = (matchesSearch && matchesAge && matchesDisease) ? "" : "none";
      });
    }

    if (searchInput) searchInput.addEventListener("input", filterRows);
    if (ageFilter) ageFilter.addEventListener("change", filterRows);
    if (diseaseFilter) diseaseFilter.addEventListener("change", filterRows);
  }, 0);

  return `
    <div class="page-content">

      <div class="page-header">

        <h1 class="page-title">
          Bemorlar
        </h1>

        ${
          canAdd
            ? `
            <button
              class="primary-btn"
              id="addPatientBtn"
            >
              <i class="ph ph-plus-circle" style="font-size:18px;"></i> Bemor qo'shish
            </button>
          `
            : ""
        }

      </div>

      <div class="filters-row">
        <div style="flex:1; display:flex; gap:12px;">
          <input type="text" placeholder="Bemor ismi bo'yicha qidirish..." class="search-input" id="patientSearch" style="max-width: 400px;" />
          <select class="filter-select" id="ageFilter">
            <option value="all">Barcha yoshlar</option>
            <option value="adult">Kattalar (18+)</option>
            <option value="child">Bolalar (0-17)</option>
          </select>
          ${isClinician ? `
          <select class="filter-select" id="diseaseFilter">
            <option value="all">Barcha kasalliklar</option>
            ${diseases.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
          </select>
          ` : ""}
        </div>
      </div>

      <div class="table-wrapper" style="margin-top:0;">

        <table>

          <thead>

            <tr>
              <th>Bemor ma'lumotlari</th>
              <th>Yosh / Jins</th>
              <th>Mas'ul Shifokor</th>
              ${isClinician ? '<th>Tashxis</th>' : ''}
              <th>Sana</th>
              <th style="text-align:right;">Amallar</th>
            </tr>

          </thead>

          <tbody>

            ${(() => {
              const filtered = patients.filter(p => user.role !== 'clinician' || p.doctorId == user.doctorId);
              if (filtered.length === 0) {
                return `
                  <tr>
                    <td colspan="${isClinician ? 6 : 5}">
                      <div style="text-align:center; padding: 40px; color: var(--text-muted);">
                        <i class="ph ph-user-minus" style="font-size: 48px; display: block; margin-bottom: 12px; opacity: 0.3;"></i>
                        Hozircha bemorlar mavjud emas
                      </div>
                    </td>
                  </tr>
                `;
              }
              return filtered.map((patient) => {
                const doctor = doctors.find((d) => d.id === patient.doctorId);
                const patientDiseasesIds = (patient.diseases || []).map(pd => pd.diseaseId).join(",");

                return `
                <tr class="patient-row"
                    data-doctor="${patient.doctorId}"
                    data-name="${patient.name}"
                    data-phone="${patient.phone || ''}"
                    data-age="${patient.age}"
                    data-diseases="${patientDiseasesIds}">
                  <td>
                    <div style="font-weight:600; color:var(--text);">${patient.name}</div>
                    <div style="font-size:12px; color:var(--muted);">${patient.phone || "-"}</div>
                  </td>
                  <td style="font-size:13px;">${patient.age} y. / ${patient.gender === 'erkak' ? 'E' : 'A'}</td>
                   <td style="font-size:13px;">
                    ${(() => {
                      const docName = doctor?.name || "-";
                      return docName.startsWith("Dr.") || docName.startsWith("Hamshira") ? docName : `Dr. ${docName}`;
                    })()}
                  </td>
                  ${isClinician ? `
                  <td>
                    ${diseases.filter(d => (patient.diseases || []).some(pd => pd.diseaseId === d.id)).map(d => `<span class="badge low" style="font-size:10px; padding:4px 8px;">${d.name}</span>`).join(" ") || "-"}
                  </td>
                  ` : ''}
                  <td style="color:var(--muted); font-size:12px;">${patient.createdAt || new Date().toISOString().split('T')[0]}</td>
                  <td style="text-align:right;">
                    <div class="actions" style="justify-content:flex-end;">
                      <a href="#patient-${patient.id}" class="icon-btn edit" title="Ko'rish" style="width:30px; height:30px; font-size:14px;">
                        <i class="ph ph-eye"></i>
                      </a>
                      ${canEdit ? `
                        <button class="icon-btn edit" onclick="window.openEditPatient(${patient.id})" title="Tahrirlash" style="width:30px; height:30px; font-size:14px;">
                          <i class="ph ph-pencil-simple"></i>
                        </button>
                        <button class="icon-btn delete" onclick="window.deletePatient(${patient.id})" title="O'chirish" style="width:30px; height:30px; font-size:14px;">
                          <i class="ph ph-trash"></i>
                        </button>
                      ` : ""}
                    </div>
                  </td>
                </tr>
              `;
              }).join("");
            })()}

          </tbody>

        </table>

      </div>

    </div>
  `;
}

function openEditPatient(patient) {
  const user = JSON.parse(localStorage.getItem("user"));
  const isClinician = user?.role === "clinician";
  const modal = document.createElement("div");
  const patientDiseases = patient.diseases || [];
  const hasMultipleDiseases = patientDiseases.length >= 2;
  const primaryDiseaseId = patientDiseases.length > 0 ? patientDiseases[0].diseaseId : null;

  modal.innerHTML = EditModal(
    "Bemorni tahrirlash",
    `
    <form id="editPatientForm" style="display: flex; flex-direction: column; gap: 16px;">
      <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 12px;">
        <div class="form-group" style="margin-bottom:0;">
          <label>Ism-Familiya</label>
          <input type="text" id="name" value="${patient.name}" required />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label>Yosh</label>
          <input type="number" id="age" value="${patient.age}" required />
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div class="form-group" style="margin-bottom:0;">
          <label>Telefon</label>
          <input type="tel" id="editPhone" value="${patient.phone || ''}" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label>Email</label>
          <input type="email" id="editEmail" value="${patient.email || ''}" />
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
        <div class="form-group" style="margin-bottom:0;">
          <label>Jins (Gender)</label>
          <select id="editGender" required>
            <option value="erkak" ${patient.gender === "erkak" ? "selected" : ""}>Erkak (Male)</option>
            <option value="ayol" ${patient.gender === "ayol" ? "selected" : ""}>Ayol (Female)</option>
          </select>
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label>Mas'ul Shifokor</label>
          <select id="editDoctorId" required>
            <option value="">Shifokor tanlang</option>
            ${doctors.map(d => `<option value="${d.id}" ${patient.doctorId === d.id ? "selected" : ""}>${d.name} (${d.specialty})</option>`).join('')}
          </select>
        </div>
      </div>

      ${isClinician ? (hasMultipleDiseases ? `
        <div class="form-group">
          <label style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
            <span>Kasalliklar tarixi (Ko'p tanlovli)</span>
            <span style="font-size:11px; background:var(--primary); color:white; padding:2px 8px; border-radius:12px; font-weight:600;">Faol: ${patientDiseases.length} ta</span>
          </label>
          <div style="max-height:150px; overflow-y:auto; border:1px solid var(--border); border-radius:8px; padding:12px; background:#fafafa; display:flex; flex-direction:column; gap:8px;">
            ${diseases.map(d => {
              const isChecked = patientDiseases.some(pd => pd.diseaseId === d.id);
              return `
                <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-size:13px; font-weight:500; color:var(--text); padding:4px 0;">
                  <input type="checkbox" name="diseaseIds" value="${d.id}" ${isChecked ? 'checked' : ''} style="width:16px; height:16px; accent-color:var(--primary); cursor:pointer;" />
                  <span>${d.name} <small style="color:var(--text-muted)">(${d.category})</small></span>
                </label>
              `;
            }).join('')}
          </div>
        </div>
      ` : `
        <div class="form-group">
          <label>Kasallik turi (Tashxis)</label>
          <div style="display: flex; gap: 8px; align-items: center;">
            <select id="diseaseId" style="flex:1;">
              <option value="">Aniqlanmagan</option>
              ${diseases.map(d => `<option value="${d.id}" ${primaryDiseaseId === d.id ? 'selected' : ''}>${d.name}</option>`).join('')}
            </select>
            <button type="button" id="addNewDiseaseBtnEdit" style="width: 48px; height: 48px; min-width: 48px; display: flex; align-items: center; justify-content: center; border-radius: 10px; border: 1.5px solid var(--primary); background: var(--primary-light); color: var(--primary); cursor: pointer; transition: all 0.2s ease; margin: 0; padding: 0; flex-shrink: 0;" title="Yangi kasallik turi qo'shish" onmouseover="this.style.background='var(--primary)'; this.style.color='white';" onmouseout="this.style.background='var(--primary-light)'; this.style.color='var(--primary)';">
              <i class="ph ph-plus" style="font-size: 20px; font-weight: bold;"></i>
            </button>
          </div>
        </div>
      `) : ''}

      <div class="form-group">
        <label>Tavsif / Izohlar</label>
        <textarea id="initialDescription" style="height:100px; width: 100%; border-radius: 8px; border: 1px solid var(--border); padding: 12px;">${patient.initialDescription || ''}</textarea>
      </div>

      <button class="primary-btn" style="width: 100%;">Saqlash</button>
    </form>

  `,
  );

  document.body.appendChild(modal);

  document.getElementById("closeModal").addEventListener("click", () => {
    modal.remove();
  });

  const addNewDiseaseBtnEdit = document.getElementById("addNewDiseaseBtnEdit");
  if (addNewDiseaseBtnEdit) {
    addNewDiseaseBtnEdit.addEventListener("click", () => {
      openQuickDiseaseModal((newDisease) => {
        const selectEl = document.getElementById("diseaseId");
        if (selectEl) {
          selectEl.innerHTML = `
            <option value="">Aniqlanmagan</option>
            ${diseases.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
          `;
          selectEl.value = newDisease.id;
        }
      });
    });
  }

  document.getElementById("editPatientForm").addEventListener("submit", (e) => {
    e.preventDefault();

    try {
      const name = document.getElementById("name").value;
      const age = document.getElementById("age").value;
      const email = document.getElementById("editEmail").value;
      const phone = document.getElementById("editPhone").value;
      const gender = document.getElementById("editGender").value;
      const doctorId = document.getElementById("editDoctorId").value;
      const initialDescription = document.getElementById("initialDescription") ? document.getElementById("initialDescription").value : patient.initialDescription;

      const nameValidation = validateName(name);
      if (!nameValidation.isValid) {
        showToast(nameValidation.error, "error");
        return;
      }

      const emailValidation = validateEmail(email);
      if (!emailValidation.isValid) {
        showToast(emailValidation.error, "error");
        return;
      }

      const ageValidation = validateAge(age);
      if (!ageValidation.isValid) {
        showToast(ageValidation.error, "error");
        return;
      }

      const genderValidation = validateGender(gender);
      if (!genderValidation.isValid) {
        showToast(genderValidation.error, "error");
        return;
      }

      const doctorValidation = validateDoctorSelection(doctorId);
      if (!doctorValidation.isValid) {
        showToast(doctorValidation.error, "error");
        return;
      }

      let creatorName = user?.name || "Foydalanuvchi";
      if (user?.role === "admin" && (!user?.name || user.name.toLowerCase() === "admin")) {
        creatorName = "Administrator";
      } else if (user?.role === "reception" && !user?.name) {
        creatorName = "Qabulxona";
      }
      const creatorRole = user?.role || "reception";

      let updatedDiseases = patient.diseases || [];
      if (isClinician) {
        updatedDiseases = [];
        if (hasMultipleDiseases) {
          const checkedInputs = document.querySelectorAll('input[name="diseaseIds"]:checked');
          const checkedIds = Array.from(checkedInputs).map(inp => Number(inp.value));

          checkedIds.forEach(id => {
            const existing = patientDiseases.find(pd => pd.diseaseId === id);
            if (existing) {
              updatedDiseases.push(existing);
            } else {
              updatedDiseases.push({
                diseaseId: id,
                severity: "medium",
                status: "active",
                notes: "",
                date: new Date().toISOString().split('T')[0],
                timestamp: Date.now(),
                creatorName: creatorName,
                creatorRole: creatorRole
              });
            }
          });
        } else {
          const selectedId = document.getElementById("diseaseId")?.value;
          if (selectedId) {
            const newDiseaseId = Number(selectedId);
            if (patientDiseases.length > 0) {
              updatedDiseases = [{
                ...patientDiseases[0],
                diseaseId: newDiseaseId
              }];
            } else {
              updatedDiseases = [{
                diseaseId: newDiseaseId,
                severity: "medium",
                status: "active",
                notes: "",
                date: new Date().toISOString().split('T')[0],
                timestamp: Date.now(),
                creatorName: creatorName,
                creatorRole: creatorRole
              }];
            }
          } else {
            updatedDiseases = [];
          }
        }
      }

      const isInitialDescEdited = initialDescription.trim() !== (patient.initialDescription || "").trim() || patient.initialDescriptionEdited;

      const updated = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        age: parseInt(age),
        gender: gender.toLowerCase(),
        doctorId: Number(doctorId),
        initialDescription: initialDescription.trim(),
        diseases: updatedDiseases
      };

      apiRequest(`/patients/${patient.id}`, {
        method: "PUT",
        body: JSON.stringify(updated)
      })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          modal.remove();
          showToast("Bemor muvaffaqiyatli yangilandi", "success");
          setTimeout(() => location.reload(), 400);
        } else {
          showToast(resData.message || "Xatolik yuz berdi", "error");
        }
      })
      .catch(err => {
        console.error(err);
        showToast("Bemor tahrirlashda xatolik yuz berdi", "error");
      });
    } catch (error) {
      console.error("Bemor tahrirlashda xato:", error);
      showToast("Bemor tahrirlashda xato: " + error.message, "error");
    }
  });
}

function handleDelete(id) {
  try {

    const index = patients.findIndex(p => p.id == id);
    if (index !== -1) {
      patients.splice(index, 1);
      savePatients();
    }
    showToast("Bemor muvaffaqiyatli o'chirildi", "success");
    setTimeout(() => location.reload(), 400);
  } catch (error) {
    console.error("Bemor o'chirishda xato:", error);
    showToast("Bemor o'chirishda xato: " + error.message, "error");
  }
}

function openPatientModal() {
  const user = JSON.parse(localStorage.getItem("user"));
  const isClinician = user?.role === "clinician";
  const modal = document.createElement("div");

  modal.innerHTML = Modal(`

    <h2 style="margin-bottom:20px;">
      <i class="ph ph-user-plus" style="color:var(--primary); margin-right:8px;"></i> Bemor qo'shish
    </h2>

    <form id="patientForm">
      <div style="display: grid; grid-template-columns: 2fr 1fr 1fr; gap: 12px; margin-bottom: 12px;">
        <div class="form-group" style="margin-bottom:0;">
          <label>Ism-Familiya</label>
          <input type="text" id="patientName" required placeholder="F.I.Sh" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label>Yosh</label>
          <input type="number" id="patientAge" required />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label>Jins</label>
          <select id="patientGender" required>
            <option value="erkak">Erkak</option>
            <option value="ayol">Ayol</option>
          </select>
        </div>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px;">
        <div class="form-group" style="margin-bottom:0;">
          <label>Telefon</label>
          <input type="tel" id="patientPhone" placeholder="+998" />
        </div>
        <div class="form-group" style="margin-bottom:0;">
          <label>Email</label>
          <input type="email" id="patientEmail" placeholder="example@mail.com" />
        </div>
      </div>

      ${user.role !== 'clinician' ? `
        <div class="form-group">
          <label>Shifokor</label>
          <select id="patientDoctor" required>
            <option value="">Tanlang</option>
            ${doctors.map(doc => `<option value="${doc.id}">${doc.name} (${doc.specialty})</option>`).join("")}
          </select>
        </div>
      ` : ""}

      ${isClinician ? `
      <div class="form-group">
        <label>Kasallik turi (Tashxis)</label>
        <div style="display: flex; gap: 8px; align-items: center;">
          <select id="patientDisease" style="flex: 1;">
            <option value="">Hali aniqlanmagan</option>
            ${diseases.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
          </select>
          <button type="button" id="addNewDiseaseBtn" style="width: 48px; height: 48px; min-width: 48px; display: flex; align-items: center; justify-content: center; border-radius: 10px; border: 1.5px solid var(--primary); background: var(--primary-light); color: var(--primary); cursor: pointer; transition: all 0.2s ease; margin: 0; padding: 0; flex-shrink: 0;" title="Yangi kasallik turi qo'shish" onmouseover="this.style.background='var(--primary)'; this.style.color='white';" onmouseout="this.style.background='var(--primary-light)'; this.style.color='var(--primary)';">
            <i class="ph ph-plus" style="font-size: 20px; font-weight: bold;"></i>
          </button>
        </div>
      </div>
      ` : ""}

      <div class="form-group">
        <label>Tavsif / Shikoyatlar / Izohlar</label>
        <textarea id="patientDescription" placeholder="Bemor haqida batafsil ma'lumot..." style="height:100px;"></textarea>
      </div>

      <button class="primary-btn">
        <i class="ph ph-floppy-disk"></i> Saqlash
      </button>
    </form>

  `);

  document.body.appendChild(modal);

  document.getElementById("closeModal").addEventListener("click", () => {
    modal.remove();
  });

  const addNewDiseaseBtn = document.getElementById("addNewDiseaseBtn");
  if (addNewDiseaseBtn) {
    addNewDiseaseBtn.addEventListener("click", () => {
      openQuickDiseaseModal((newDisease) => {
        const selectEl = document.getElementById("patientDisease");
        if (selectEl) {
          selectEl.innerHTML = `
            <option value="">Hali aniqlanmagan</option>
            ${diseases.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
          `;
          selectEl.value = newDisease.id;
        }
      });
    });
  }

  document.getElementById("patientForm").addEventListener("submit", (e) => {
    e.preventDefault();

    try {
       const name = document.getElementById("patientName").value;
       const age = document.getElementById("patientAge").value;
       const gender = document.getElementById("patientGender").value;
       const phone = document.getElementById("patientPhone").value;
       const email = document.getElementById("patientEmail").value || (name.split(' ')[0].toLowerCase() + "@mail.com");
       const doctorId = document.getElementById("patientDoctor") ? document.getElementById("patientDoctor").value : (user.doctorId || user.id);
       const description = document.getElementById("patientDescription") ? document.getElementById("patientDescription").value : "";
       const diseaseId = document.getElementById("patientDisease") ? document.getElementById("patientDisease").value : null;
       const status = "active";
       const severity = "medium";

       const nameValidation = validateName(name);
       if (!nameValidation.isValid) {
         showToast(nameValidation.error, "error");
         return;
       }

       const emailValidation = validateEmail(email);
       if (!emailValidation.isValid) {
         showToast(emailValidation.error, "error");
         return;
       }

       const ageValidation = validateAge(age);
       if (!ageValidation.isValid) {
         showToast(ageValidation.error, "error");
         return;
       }

       const genderValidation = validateGender(gender);
       if (!genderValidation.isValid) {
         showToast(genderValidation.error, "error");
         return;
       }

       const doctorValidation = validateDoctorSelection(doctorId);
       if (!doctorValidation.isValid) {
         showToast(doctorValidation.error, "error");
         return;
       }

      let creatorName = user?.name || "Foydalanuvchi";
      if (user?.role === "admin" && (!user?.name || user.name.toLowerCase() === "admin")) {
        creatorName = "Administrator";
      } else if (user?.role === "reception" && !user?.name) {
        creatorName = "Qabulxona";
      }
      const creatorRole = user?.role || "reception";

      const patientData = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        age: parseInt(age),
        gender: gender.toLowerCase(),
        doctorId: Number(doctorId),
        initialDescription: description,
        diseaseId: diseaseId ? Number(diseaseId) : null
      };

      apiRequest("/patients", {
        method: "POST",
        body: JSON.stringify(patientData)
      })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          modal.remove();
          location.reload();
          showToast("Bemor muvaffaqiyatli qo'shildi", "success");
        } else {
          showToast(resData.message || "Xatolik yuz berdi", "error");
        }
      })
      .catch(err => {
        console.error(err);
        showToast("Bemor qo'shishda xatolik yuz berdi", "error");
      });
    } catch (error) {
      console.error("Bemor qo'shishda xato:", error);
      showToast("Bemor qo'shishda xato: " + error.message, "error");
    }
  });
}

function openQuickDiseaseModal(onSuccess) {
  const modal = document.createElement("div");
  modal.className = "quick-disease-modal-container";
  modal.style.position = "fixed";
  modal.style.top = "0";
  modal.style.left = "0";
  modal.style.width = "100%";
  modal.style.height = "100%";
  modal.style.backgroundColor = "rgba(0, 0, 0, 0.5)";
  modal.style.display = "flex";
  modal.style.alignItems = "center";
  modal.style.justifyContent = "center";
  modal.style.zIndex = "1100";

  modal.innerHTML = `
    <div class="modal" style="position: relative; max-width: 500px; width: 90%; background: var(--card); border-radius: 16px; padding: 24px; box-shadow: var(--shadow-lg); border: 1px solid var(--border);">
      <button class="modal-close" id="closeQuickModal" type="button" style="position: absolute; right: 16px; top: 16px; background: none; border: none; font-size: 20px; cursor: pointer; color: var(--text-muted);">
        <i class="ph ph-x"></i>
      </button>
      <h2 style="margin-bottom:20px; font-size: 20px; font-weight: 600; display: flex; align-items: center; gap: 8px;">
        <i class="ph ph-virus" style="color:var(--primary);"></i> Yangi kasallik turi qo'shish
      </h2>
      <form id="quickDiseaseForm" style="display: flex; flex-direction: column; gap: 16px;">
        <div class="form-group" style="margin-bottom: 0;">
          <label style="display: block; margin-bottom: 6px; font-weight: 500;">Kasallik nomi</label>
          <input type="text" id="quickDiseaseName" placeholder="Masalan: Gripp" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg);" />
        </div>
        <div class="form-group" style="margin-bottom: 0;">
          <label style="display: block; margin-bottom: 6px; font-weight: 500;">ICD Kod</label>
          <input type="text" id="quickDiseaseICD" placeholder="Masalan: I20" required style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg);" />
        </div>
        <div class="form-group" style="margin-bottom: 0;">
          <label style="display: block; margin-bottom: 6px; font-weight: 500;">Kategoriya (Ixtiyoriy)</label>
          <input type="text" id="quickDiseaseCategory" placeholder="Masalan: Virusli" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg);" />
        </div>
        <div class="form-group" style="margin-bottom: 0;">
          <label style="display: block; margin-bottom: 6px; font-weight: 500;">Tavsif</label>
          <textarea id="quickDiseaseDesc" placeholder="Kasallik haqida batafsil ma'lumot" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); height: 80px; resize: vertical;"></textarea>
        </div>
        <button class="primary-btn" type="submit" style="width: 100%; justify-content: center; display: flex; align-items: center; gap: 8px;">
          <i class="ph ph-plus-circle"></i> Qo'shish
        </button>
      </form>
    </div>
  `;

  document.body.appendChild(modal);

  const closeQuickModal = modal.querySelector("#closeQuickModal");
  closeQuickModal.addEventListener("click", () => modal.remove());

  const form = modal.querySelector("#quickDiseaseForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = modal.querySelector("#quickDiseaseName").value.trim();
    const icdCode = modal.querySelector("#quickDiseaseICD").value.trim();
    const category = modal.querySelector("#quickDiseaseCategory").value.trim();
    const description = modal.querySelector("#quickDiseaseDesc").value.trim();

    if (!name) {
      showToast("Kasallik nomini kiriting", "error");
      return;
    }

    apiRequest("/diseases", {
      method: "POST",
      body: JSON.stringify({ name, icdCode, category: category || "Umumiy", description })
    })
    .then(res => res.json())
    .then(resData => {
      if (resData.success) {
        // Dropdown ko'ra olishi uchun xotiradagi massivga ham qo'shamiz
        diseases.push(resData.data);
        modal.remove();
        showToast("Yangi kasallik turi muvaffaqiyatli qo'shildi", "success");
        if (onSuccess) onSuccess(resData.data);
      } else {
        showToast(resData.message || "Xatolik yuz berdi", "error");
      }
    })
    .catch(err => {
      console.error(err);
      showToast("Kasallik qo'shishda xatolik yuz berdi", "error");
    });
  });
}// Global handlers for table actions
window.openEditPatient = function(id) {
  const patient = patients.find(p => p.id == id);
  if (patient) openEditPatient(patient);
};

window.deletePatient = function(id) {
  if (confirm("Haqiqatan ham ushbu bemorni o'chirmoqchimisiz?")) {
    apiRequest(`/patients/${id}`, {
      method: "DELETE"
    })
    .then(res => res.json())
    .then(resData => {
      if (resData.success) {
        location.reload();
        showToast("Bemor o'chirildi", "success");
      } else {
        showToast(resData.message || "Xatolik yuz berdi", "error");
      }
    })
    .catch(err => {
      console.error(err);
      showToast("Bemor o'chirishda xatolik yuz berdi", "error");
    });
  }
};
