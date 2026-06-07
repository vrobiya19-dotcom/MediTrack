import { diagnoses, patients, saveDiagnoses } from "../data.js";

import { Modal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { EditModal } from "../components/editModal.js";
import { validateICDCode, validateDescription, validateSeverity, validatePatientSelection } from "../utils/validation.js";

export function DiagnosesPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const canManage = user?.role === "admin" || user?.role === "clinician";

  setTimeout(() => {
    const btn = document.getElementById("addDiagnosisBtn");

    if (btn && canManage) {
      btn.addEventListener("click", openDiagnosisModal);
    }

    const filter = document.getElementById("severityFilter");
    const search = document.getElementById("diagSearch");

    function filterRows() {
      const severityValue = filter ? filter.value : "all";
      const searchValue = search ? search.value.toLowerCase() : "";
      const rows = document.querySelectorAll(".diag-row");

      rows.forEach((row) => {
        const text = row.innerText.toLowerCase();
        const severity = row.dataset.severity;
        const matchesSearch = text.includes(searchValue);
        const matchesSeverity = severityValue === "all" || severity === severityValue;

        if (matchesSearch && matchesSeverity) {
          row.style.display = "";
        } else {
          row.style.display = "none";
        }
      });
    }

    if (filter) filter.addEventListener("change", filterRows);
    if (search) search.addEventListener("input", filterRows);
  }, 0);

  return `
    <div class="page-content">

      <div class="page-header">

        <h1 class="page-title">
          Tashxislar
        </h1>

        ${
          canManage
            ? `
    <button
      class="primary-btn"
      id="addDiagnosisBtn"
    >
      <i class="ph ph-plus-circle" style="font-size:18px;"></i> Tashxis qo'shish
    </button>
  `
            : ""
        }

      </div>

      <div class="filters-row">
        <div style="flex:1; display:flex; gap:12px;">
          <input type="text" placeholder="Tashxis qidirish (ICD yoki Tavsif)..." class="search-input" id="diagSearch" style="max-width: 400px;" />
          <select id="severityFilter" class="filter-select">
            <option value="all">Barcha darajalar</option>
            <option value="low">Past (Low)</option>
            <option value="medium">O'rta (Medium)</option>
            <option value="high">Og'ir (High)</option>
          </select>
        </div>
      </div>

      <div class="table-wrapper" style="margin-top:0;">
        <table>

          <thead>

            <tr>
              <th>ICD</th>
              <th>Tavsif</th>
              <th>Og'irlik</th>
              <th>Bemor</th>
            </tr>

          </thead>

          <tbody>

            ${diagnoses
              .map((item) => {
                const patient = patients.find((p) => p.id === item.patientId);

                return `

                <tr class="diag-row"
  data-severity="${item.severity}">

                  <td>${item.code}</td>

                  <td>
                    ${item.description}
                  </td>

                  <td>
                    <span class="badge ${item.severity}">
                      ${item.severity}
                    </span>
                  </td>

                  <td>
                    ${patient?.name || "-"}
                  </td>

                </tr>

              `;
              })
              .join("")}

          </tbody>

        </table>

      </div>

    </div>
  `;
}

function openDiagnosisModal() {
  const modal = document.createElement("div");

  modal.innerHTML = Modal(`

    <h2 style="margin-bottom:20px;">
      <i class="ph ph-stethoscope" style="color:var(--primary); margin-right:8px;"></i> Tashxis qo'shish
    </h2>

    <form id="diagnosisForm">

      <div class="form-group">
        <label>ICD Kod</label>
        <input type="text" id="diagCode" placeholder="Masalan: A00" required />
      </div>

      <div class="form-group">
        <label>Tavsif</label>
        <textarea id="diagDesc" placeholder="Tashxis tavsifi" required></textarea>
      </div>

      <div class="form-group">
        <label>Og'irlik (Severity)</label>
        <div class="severity-options">
          <input type="radio" id="addSevLow" name="diagSeverity" value="low" required>
          <label for="addSevLow">Low</label>
          <input type="radio" id="addSevMed" name="diagSeverity" value="medium">
          <label for="addSevMed">Medium</label>
          <input type="radio" id="addSevHigh" name="diagSeverity" value="high">
          <label for="addSevHigh">High</label>
        </div>
      </div>

      <div class="form-group">

        <label>Bemor</label>

        <select id="diagPatient" required>

          <option value="">Tanlang</option>
          ${patients
            .map(
              (p) => `
            <option value="${p.id}">
              ${p.name}
            </option>
          `,
            )
            .join("")}

        </select>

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

  document.getElementById("diagnosisForm").addEventListener("submit", (e) => {
    e.preventDefault();

    try {
      const icdCode = document.getElementById("diagCode").value;
      const description = document.getElementById("diagDesc").value;
      const severity = document.querySelector('input[name="diagSeverity"]:checked')?.value || "";
      const patientId = document.getElementById("diagPatient").value;

      const icdValidation = validateICDCode(icdCode);
      if (!icdValidation.isValid) {
        showToast(icdValidation.error, "error");
        return;
      }

      const descValidation = validateDescription(description);
      if (!descValidation.isValid) {
        showToast(descValidation.error, "error");
        return;
      }

      const sevValidation = validateSeverity(severity);
      if (!sevValidation.isValid) {
        showToast(sevValidation.error, "error");
        return;
      }

      const patientValidation = validatePatientSelection(patientId);
      if (!patientValidation.isValid) {
        showToast(patientValidation.error, "error");
        return;
      }

      diagnoses.push({
        id: Date.now(),
        patientId: Number(patientId),
        code: icdCode.toUpperCase().trim(),
        description: description.trim(),
        severity: severity.toLowerCase(),
      });

      saveDiagnoses();
      modal.remove();
      location.reload();
      showToast("Tashxis muvaffaqiyatli qo'shildi", "success");
    } catch (error) {
      console.error("Tashxis qo'shishda xato:", error);
      showToast("Tashxis qo'shishda xato: " + error.message, "error");
    }
  });
}

const user = JSON.parse(localStorage.getItem("user"));
