import { doctors, patients, apiRequest } from "../data.js";
import { Modal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { EditModal } from "../components/editModal.js";
import { validateName, validatePhone, validateSpecialty, validateDepartment } from "../utils/validation.js";

export function DoctorsPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const isAdmin = user?.role === "admin";

  const uniqueDepts = Array.from(new Set(doctors.map(d => d.department).filter(x => x)));

  setTimeout(() => {
    const addBtn = document.getElementById("addDoctorBtn");

    if (addBtn && isAdmin) {
      addBtn.addEventListener("click", openDoctorModal);
    }

    const searchInput = document.getElementById("doctorSearch");
    const deptFilter = document.getElementById("doctorDeptFilter");

    function filterDoctors() {
      const searchValue = searchInput ? searchInput.value.toLowerCase() : "";
      const deptValue = deptFilter ? deptFilter.value : "all";

      const rows = document.querySelectorAll(".doctor-row");

      rows.forEach((row) => {
        const cells = row.querySelectorAll("td");
        if (cells.length < 3) return;

        const name = cells[0].innerText.toLowerCase();
        const specialty = cells[1].innerText.toLowerCase();
        const dept = cells[2].innerText;

        const matchesSearch = name.includes(searchValue) || specialty.includes(searchValue);
        const matchesDept = deptValue === "all" || dept === deptValue;

        row.style.display = (matchesSearch && matchesDept) ? "" : "none";
      });
    }

    if (searchInput) searchInput.addEventListener("input", filterDoctors);
    if (deptFilter) deptFilter.addEventListener("change", filterDoctors);

    if (isAdmin) {
      const editButtons = document.querySelectorAll("[data-edit]");

      editButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          openEditDoctor(btn.dataset.edit);
        });
      });

      attachDeleteEvents();
    }
  }, 0);

  return `
    <div class="page-content">

      <div class="page-header">

        <div>
          <h1 class="page-title">
            Shifokorlar
          </h1>
        </div>

        ${
          isAdmin
            ? `<button class="primary-btn" id="addDoctorBtn">
                <i class="ph ph-plus-circle" style="font-size:18px;"></i> Shifokor qo'shish
              </button>`
            : `<div class="text-muted"></div>`
        }

      </div>

      <div class="filters-row">
        <div style="flex:1; display:flex; gap:12px;">
          <input
            type="text"
            placeholder="Shifokor qidirish..."
            class="search-input"
            id="doctorSearch"
            style="max-width: 400px;"
          />
          <select class="filter-select" id="doctorDeptFilter" style="max-width: 250px;">
            <option value="all">Barcha bo'limlar</option>
            ${uniqueDepts.map(dept => `<option value="${dept}">${dept}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="table-wrapper">

        <table>

          <thead>
            <tr>
              <th>Ism</th>
              <th>Mutaxassislik</th>
              <th>Bo'lim</th>
              <th>Telefon</th>
              <th>Ish vaqti</th>
              ${isAdmin ? "<th>Amallar</th>" : ""}
            </tr>
          </thead>

         <tbody>

  ${
    doctors.length
      ? doctors
          .map(
            (doc) => `
      <tr class="doctor-row">

        <td>${doc.name}</td>
        <td>${doc.specialty}</td>
        <td>${doc.department}</td>
        <td>${doc.phone}</td>
        <td><span class="badge low">${doc.schedule || "Noaniq"}</span></td>

        ${
          isAdmin
            ? `<td>

          <div class="actions">
            <button class="icon-btn edit" onclick="window.openEditDoctor(${doc.id})" title="Tahrirlash">
              <i class="ph ph-pencil-simple"></i>
            </button>
            <button class="icon-btn delete" onclick="window.deleteDoctor(${doc.id})" title="O'chirish">
              <i class="ph ph-trash"></i>
            </button>
          </div>

        </td>`
            : ""
        }

      </tr>
    `,
          )
          .join("")
      : `
      <tr>

        <td colspan="5">

          <div class="empty-state">
            Hozircha shifokorlar mavjud emas
          </div>

        </td>

      </tr>
    `
  }

</tbody>

        </table>

      </div>

    </div>
  `;
}

function openDoctorModal() {
  const modal = document.createElement("div");

  modal.innerHTML = Modal(`

    <h2 style="margin-bottom: 20px;">
      Yangi Shifokor
    </h2>

    <form id="doctorForm">

      <div class="form-group">
        <label>Unvon va Ism-Familiya</label>
        <div style="display: flex; gap: 8px;">
          <select id="doctorTitle" style="width: 110px; border-radius: 8px; border: 1px solid var(--border); padding: 8px; font-size: 14px; background: white; color: var(--text);">
            <option value="Dr.">Dr.</option>
            <option value="Hamshira">Hamshira</option>
          </select>
          <input type="text" id="doctorName" required placeholder="Ism Familiya" style="flex: 1;" />
        </div>
      </div>

      <div class="form-group">
        <label>Email (Tizimga kirish uchun)</label>
        <input type="email" id="doctorEmail" required placeholder="doctor@example.com" />
      </div>

      <div class="form-group">
        <label>Mutaxassislik</label>
        <input type="text" id="doctorSpecialty" required />
      </div>

      <div class="form-group">
        <label>Bo'lim</label>
        <input type="text" id="doctorDepartment" required />
      </div>

      <div class="form-group">
        <label>Telefon</label>
        <input type="text" id="doctorPhone" required />
      </div>

      <div class="form-group">
        <label>Ish vaqti</label>
        <input type="text" id="doctorSchedule" placeholder="Dush-Juma: 09:00-17:00" required />
      </div>

      <button class="primary-btn" type="submit">
        Saqlash
      </button>

    </form>

  `);

  document.body.appendChild(modal);

  document.getElementById("closeModal").addEventListener("click", () => {
    modal.remove();
  });

  document.getElementById("doctorForm").addEventListener("submit", (e) => {
    e.preventDefault();

    try {
      const title = document.getElementById("doctorTitle").value;
      let rawName = document.getElementById("doctorName").value.trim();
      const email = document.getElementById("doctorEmail").value;
      const specialty = document.getElementById("doctorSpecialty").value;
      const department = document.getElementById("doctorDepartment").value;
      const phone = document.getElementById("doctorPhone").value;
      const schedule = document.getElementById("doctorSchedule").value;

      // Clean the name of any pre-existing prefix to avoid duplicates
      rawName = rawName.replace(/^(Dr\.|Dr|Hamshira)\s+/i, "");

      const nameValidation = validateName(rawName);
      if (!nameValidation.isValid) {
        showToast(nameValidation.error, "error");
        return;
      }

      const specialtyValidation = validateSpecialty(specialty);
      if (!specialtyValidation.isValid) {
        showToast(specialtyValidation.error, "error");
        return;
      }

      const departmentValidation = validateDepartment(department);
      if (!departmentValidation.isValid) {
        showToast(departmentValidation.error, "error");
        return;
      }

      const phoneValidation = validatePhone(phone);
      if (!phoneValidation.isValid) {
        showToast(phoneValidation.error, "error");
        return;
      }

      const fullName = `${title} ${rawName}`;

      const newDoctor = {
        name: fullName,
        email: email.trim().toLowerCase(),
        specialty: specialty.trim(),
        department: department.trim(),
        phone: phone.trim(),
        schedule: schedule.trim(),
      };

      apiRequest("/doctors", {
        method: "POST",
        body: JSON.stringify(newDoctor)
      })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          modal.remove();
          location.reload();
          showToast("Shifokor muvaffaqiyatli qo'shildi", "success");
        } else {
          showToast(resData.message || "Xatolik yuz berdi", "error");
        }
      })
      .catch(err => {
        console.error(err);
        showToast("Shifokor qo'shishda xatolik yuz berdi", "error");
      });
    } catch (error) {
      console.error("Shifokor qo'shishda xato:", error);
      showToast("Shifokor qo'shishda xato: " + error.message, "error");
    }
  });
}

function attachDeleteEvents() {
  const deleteBtns = document.querySelectorAll(".delete-btn");

  deleteBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      openDeleteConfirm(btn.dataset.id);
    });
  });
}

function openDeleteConfirm(id) {
  const modal = document.createElement("div");

  modal.innerHTML = Modal(`

    <div class="confirm-box">

      <h3>
        Shifokorni o'chirmoqchimisiz?
      </h3>

      <p>
        Bu amalni ortga qaytarib bo'lmaydi
      </p>

      <div class="confirm-actions">

        <button
          class="secondary-btn"
          id="cancelDelete"
        >
          Bekor qilish
        </button>

        <button
          class="logout-btn"
          id="confirmDelete"
        >
          O'chirish
        </button>

      </div>

    </div>

  `);

  document.body.appendChild(modal);

  document.getElementById("cancelDelete").addEventListener("click", () => {
    modal.remove();
  });

  document.getElementById("confirmDelete").addEventListener("click", () => {
    apiRequest(`/doctors/${id}`, {
      method: "DELETE"
    })
    .then(res => res.json())
    .then(resData => {
      if (resData.success) {
        modal.remove();
        location.reload();
        showToast("Shifokor muvaffaqiyatli o'chirildi", "success");
      } else {
        showToast(resData.message || "Xatolik yuz berdi", "error");
        modal.remove();
      }
    })
    .catch(err => {
      console.error(err);
      showToast("Shifokor o'chirishda xatolik yuz berdi", "error");
      modal.remove();
    });
  });
};

function openEditDoctor(id) {
  const doctor = doctors.find((doc) => doc.id == id);

  if (!doctor) return;

  const currentTitle = doctor.name.startsWith("Hamshira") ? "Hamshira" : "Dr.";
  const currentName = doctor.name.replace(/^(Dr\.|Dr|Hamshira)\s+/i, "");

  const modal = document.createElement("div");

  modal.innerHTML = EditModal(
    "Shifokorni tahrirlash",

    `

      <form id="editDoctorForm">

        <div class="form-group">
          <label>Unvon va Ism-Familiya</label>
          <div style="display: flex; gap: 8px;">
            <select id="editDoctorTitle" style="width: 110px; border-radius: 8px; border: 1px solid var(--border); padding: 8px; font-size: 14px; background: white; color: var(--text);">
              <option value="Dr." ${currentTitle === "Dr." ? "selected" : ""}>Dr.</option>
              <option value="Hamshira" ${currentTitle === "Hamshira" ? "selected" : ""}>Hamshira</option>
            </select>
            <input
              type="text"
              id="editDoctorName"
              value="${currentName}"
              style="flex: 1;"
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label>Email</label>
          <input
            type="email"
            id="editDoctorEmail"
            value="${doctor.email || ''}"
          />
        </div>

        <div class="form-group">
          <label>Mutaxassislik</label>
          <input
            type="text"
            id="editDoctorSpecialty"
            value="${doctor.specialty}"
          />
        </div>

        <div class="form-group">
          <label>Telefon</label>
          <input
            type="text"
            id="editDoctorPhone"
            value="${doctor.phone}"
          />
        </div>

        <div class="form-group">
          <label>Bo'lim</label>
          <input
            type="text"
            id="editDoctorDepartment"
            value="${doctor.department || ''}"
            required
          />
        </div>

        <div class="form-group">
          <label>Ish vaqti</label>
          <input
            type="text"
            id="editDoctorSchedule"
            value="${doctor.schedule || ''}"
          />
        </div>

        <button class="primary-btn">
          Saqlash
        </button>

      </form>

    `,
  );

  document.body.appendChild(modal);

  document.getElementById("closeModal").addEventListener("click", () => {
    modal.remove();
  });

  document.getElementById("editDoctorForm").addEventListener("submit", (e) => {
    e.preventDefault();

    try {
      const title = document.getElementById("editDoctorTitle").value;
      let rawName = document.getElementById("editDoctorName").value.trim();
      const email = document.getElementById("editDoctorEmail").value;
      const specialty = document.getElementById("editDoctorSpecialty").value;
      const department = document.getElementById("editDoctorDepartment").value;
      const phone = document.getElementById("editDoctorPhone").value;
      const schedule = document.getElementById("editDoctorSchedule").value;

      // Clean the name of any pre-existing prefix to avoid duplicates
      rawName = rawName.replace(/^(Dr\.|Dr|Hamshira)\s+/i, "");

      const nameValidation = validateName(rawName);
      if (!nameValidation.isValid) {
        showToast(nameValidation.error, "error");
        return;
      }

      const specialtyValidation = validateSpecialty(specialty);
      if (!specialtyValidation.isValid) {
        showToast(specialtyValidation.error, "error");
        return;
      }

      const departmentValidation = validateDepartment(department);
      if (!departmentValidation.isValid) {
        showToast(departmentValidation.error, "error");
        return;
      }

      const phoneValidation = validatePhone(phone);
      if (!phoneValidation.isValid) {
        showToast(phoneValidation.error, "error");
        return;
      }

      const fullName = `${title} ${rawName}`;

      const updatedDoctor = {
        name: fullName,
        email: email.trim().toLowerCase(),
        specialty: specialty.trim(),
        department: department.trim(),
        phone: phone.trim(),
        schedule: schedule.trim()
      };

      apiRequest(`/doctors/${id}`, {
        method: "PUT",
        body: JSON.stringify(updatedDoctor)
      })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          modal.remove();
          showToast("Shifokor muvaffaqiyatli yangilandi", "success");
          setTimeout(() => {
            location.reload();
          }, 600);
        } else {
          showToast(resData.message || "Xatolik yuz berdi", "error");
        }
      })
      .catch(err => {
        console.error(err);
        showToast("Shifokor tahrirlashda xatolik yuz berdi", "error");
      });
    } catch (error) {
      console.error("Shifokor tahrirlashda xato:", error);
      showToast("Shifokor tahrirlashda xato: " + error.message, "error");
    }
  });
}

// Global handlers for table actions
window.openEditDoctor = function(id) {
  openEditDoctor(id);
};

window.deleteDoctor = function(id) {
  openDeleteConfirm(id);
};
