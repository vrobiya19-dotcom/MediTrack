import { diseases, apiRequest } from "../data.js";
import { Modal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { EditModal } from "../components/editModal.js";

export function DiseasesPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const isAdmin = user?.role === "admin";

  setTimeout(() => {
    const btn = document.getElementById("addDiseaseBtn");
    if (btn && isAdmin) {
      btn.addEventListener("click", openDiseaseModal);
    }

    const search = document.getElementById("diseaseSearch");
    const categoryFilter = document.getElementById("categoryFilter");

    function filterRows() {
      const searchValue = search ? search.value.toLowerCase() : "";
      const catValue = categoryFilter ? categoryFilter.value.toLowerCase() : "all";
      const rows = document.querySelectorAll(".disease-row");

      rows.forEach((row) => {
        const text = row.innerText.toLowerCase();
        const categoryCell = row.cells[3];
        const categoryText = categoryCell ? categoryCell.innerText.toLowerCase() : "";

        const matchesSearch = text.includes(searchValue);
        const matchesCategory = catValue === "all" || categoryText === catValue;

        if (matchesSearch && matchesCategory) {
          row.style.display = "";
        } else {
          row.style.display = "none";
        }
      });
    }
    if (search) search.addEventListener("input", filterRows);
    if (categoryFilter) categoryFilter.addEventListener("change", filterRows);
  }, 0);

  const categories = [...new Set(diseases.map(d => d.category || "Umumiy"))];

  return `
    <div class="page-content">
      <div class="page-header">
        <h1 class="page-title">Kasalliklar</h1>
        ${
          isAdmin
            ? `
          <button class="primary-btn" id="addDiseaseBtn">
            <i class="ph ph-plus-circle" style="font-size:18px;"></i> Kasallik qo'shish
          </button>
        `
            : ""
        }
      </div>

      <div class="filters-row">
        <div style="flex:1; display:flex; gap:12px;">
          <input type="text" placeholder="Kasallik qidirish..." class="search-input" id="diseaseSearch" style="max-width: 400px;" />
          <select class="filter-select" id="categoryFilter" style="max-width: 200px;">
            <option value="all">Barcha kategoriyalar</option>
            ${categories.map(cat => `<option value="${cat.toLowerCase()}">${cat}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="table-wrapper" style="margin-top:0;">
        <table>
          <thead>
            <tr>
              <th>Kasallik nomi</th>
              <th>ICD Kod</th>
              <th>Kategoriya</th>
              ${isAdmin ? '<th>Amallar</th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${diseases
              .map((item) => `
                <tr class="disease-row">
                  <td style="font-weight: 600; color: var(--text-main);">
                    ${item.name}
                    ${item.description ? `<br><small style="font-weight: 400; color: var(--text-muted); display: block; margin-top: 4px; max-width: 450px; white-space: normal; line-height: 1.4;">${item.description}</small>` : ""}
                  </td>
                  <td><span class="badge low">${item.icdCode || "-"}</span></td>
                  <td><span class="badge low">${item.category || "Umumiy"}</span></td>
                  ${isAdmin ? `
                    <td>
                      <div style="display:flex; gap:8px;">
                        <button class="icon-btn edit" onclick="window.openEditDisease(${item.id})">
                          <i class="ph ph-pencil-simple"></i>
                        </button>
                        <button class="icon-btn delete" onclick="window.deleteDisease(${item.id})">
                          <i class="ph ph-trash"></i>
                        </button>
                      </div>
                    </td>
                  ` : ''}
                </tr>
              `)
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openDiseaseModal() {
  const modal = document.createElement("div");
  modal.innerHTML = Modal(`
    <h2 style="margin-bottom:20px;">
      <i class="ph ph-virus" style="color:var(--primary); margin-right:8px;"></i> Yangi kasallik qo'shish
    </h2>
    <form id="diseaseForm">
      <div class="form-group">
        <label>Kasallik nomi</label>
        <input type="text" id="diseaseName" placeholder="Masalan: Gripp" required />
      </div>
      <div class="form-group">
        <label>ICD Kod</label>
        <input type="text" id="diseaseICD" placeholder="Masalan: I20" required />
      </div>
      <div class="form-group">
        <label>Kategoriya (Ixtiyoriy)</label>
        <input type="text" id="diseaseCategory" placeholder="Masalan: Virusli" />
      </div>
      <div class="form-group">
        <label>Tavsif</label>
        <textarea id="diseaseDesc" placeholder="Kasallik haqida batafsil ma'lumot"></textarea>
      </div>
      <button class="primary-btn">
        <i class="ph ph-floppy-disk"></i> Saqlash
      </button>
    </form>
  `);

  document.body.appendChild(modal);
  document.getElementById("closeModal").addEventListener("click", () => modal.remove());

  document.getElementById("diseaseForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("diseaseName").value.trim();
    const icdCode = document.getElementById("diseaseICD").value.trim();
    const category = document.getElementById("diseaseCategory").value.trim();
    const description = document.getElementById("diseaseDesc").value.trim();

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
        modal.remove();
        location.reload();
        showToast("Kasallik muvaffaqiyatli qo'shildi", "success");
      } else {
        showToast(resData.message || "Xatolik yuz berdi", "error");
      }
    })
    .catch(err => {
      console.error(err);
      showToast("Kasallik qo'shishda xatolik yuz berdi", "error");
    });
  });
}

window.openEditDisease = function(id) {
  const item = diseases.find(d => d.id === id);
  if (!item) return;

  const modal = document.createElement("div");
  modal.innerHTML = EditModal("Kasallikni tahrirlash", `
    <form id="editDiseaseForm">
      <div class="form-group">
        <label>Kasallik nomi</label>
        <input type="text" id="editDiseaseName" value="${item.name}" required />
      </div>
      <div class="form-group">
        <label>ICD Kod</label>
        <input type="text" id="editDiseaseICD" value="${item.icdCode || ''}" required />
      </div>
      <div class="form-group">
        <label>Kategoriya</label>
        <input type="text" id="editDiseaseCategory" value="${item.category || ''}" />
      </div>
      <div class="form-group">
        <label>Tavsif</label>
        <textarea id="editDiseaseDesc">${item.description || ''}</textarea>
      </div>
      <button class="primary-btn">Saqlash</button>
    </form>
  `);

  document.body.appendChild(modal);
  document.getElementById("closeModal").addEventListener("click", () => modal.remove());

  document.getElementById("editDiseaseForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("editDiseaseName").value.trim();
    const icdCode = document.getElementById("editDiseaseICD").value.trim();
    const category = document.getElementById("editDiseaseCategory").value.trim();
    const description = document.getElementById("editDiseaseDesc").value.trim();

    apiRequest(`/diseases/${item.id}`, {
      method: "PUT",
      body: JSON.stringify({ name, icdCode, category, description })
    })
    .then(res => res.json())
    .then(resData => {
      if (resData.success) {
        modal.remove();
        location.reload();
        showToast("Kasallik yangilandi", "success");
      } else {
        showToast(resData.message || "Xatolik yuz berdi", "error");
      }
    })
    .catch(err => {
      console.error(err);
      showToast("Kasallikni yangilashda xatolik yuz berdi", "error");
    });
  });
};

window.deleteDisease = function(id) {
  if (confirm("Haqiqatan ham ushbu kasallikni o'chirmoqchimisiz?")) {
    apiRequest(`/diseases/${id}`, {
      method: "DELETE"
    })
    .then(res => res.json())
    .then(resData => {
      if (resData.success) {
        location.reload();
        showToast("Kasallik o'chirildi", "success");
      } else {
        showToast(resData.message || "Xatolik yuz berdi", "error");
      }
    })
    .catch(err => {
      console.error(err);
      showToast("Kasallikni o'chirishda xatolik yuz berdi", "error");
    });
  }
};
