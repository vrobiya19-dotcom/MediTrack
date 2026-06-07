import { doctors, patients, diseases } from "../data.js";

let diseaseChartInstance = null;
let ageChartInstance = null;
let doctorChartInstance = null;

export function DashboardPage() {
  const user = JSON.parse(localStorage.getItem("user"));
  const isClinician = user?.role === "clinician";

  const myPatients = isClinician
    ? patients.filter(p => p.doctorId == user.doctorId)
    : patients;

  setTimeout(() => {
    renderDiseaseChart(myPatients);
    renderAgeChart(myPatients);
    if (user.role === 'admin') renderDoctorChart();

    const exportBtn = document.getElementById("exportBtn");

    if (exportBtn) {
      exportBtn.addEventListener("click", () => {
        window.print();
      });
    }
  }, 0);

  return `
    <div class="page-content">
      <div class="page-header">
        <h2 class="page-title">Boshqaruv paneli (Dashboard)</h2>
        <button id="exportBtn" class="secondary-btn"><i class="ph ph-download-simple"></i> Hisobot yuklash</button>
      </div>

      <div class="cards-grid">
        <div class="stat-card">
          <h3>${isClinician ? "Mening Bemorlarim" : "Jami Shifokorlar"}</h3>
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <p>${isClinician ? myPatients.length : doctors.length}</p>
            <div style="background: var(--primary-light); color: var(--primary); padding: 12px; border-radius: 12px;">
              <i class="ph ph-${isClinician ? 'users' : 'stethoscope'}" style="font-size: 24px;"></i>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <h3>${isClinician ? "Faol Tashxislar" : "Jami Bemorlar"}</h3>
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <p>${isClinician ? myPatients.reduce((acc, p) => acc + (p.diseases?.length || 0), 0) : patients.length}</p>
            <div style="background: var(--success-light); color: var(--success); padding: 12px; border-radius: 12px;">
              <i class="ph ph-virus" style="font-size: 24px;"></i>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <h3>Jami Kasalliklar</h3>
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <p>${diseases.length}</p>
            <div style="background: var(--warning-light); color: var(--warning); padding: 12px; border-radius: 12px;">
              <i class="ph ph-virus" style="font-size: 24px;"></i>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <h3>Bo'limlar</h3>
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <p>${new Set(doctors.map(d => d.department).filter(Boolean)).size}</p>
            <div style="background: var(--danger-light); color: var(--danger); padding: 12px; border-radius: 12px;">
              <i class="ph ph-hospital" style="font-size: 24px;"></i>
            </div>
          </div>
        </div>
      </div>

      <div class="dashboard-grid">
        <div class="chart-card">
          <div class="section-title">
            <i class="ph ph-chart-donut" style="margin-right: 8px; color: var(--primary);"></i> Kasalliklar Taqsimoti
          </div>
          <div class="chart-wrapper">
            <canvas id="diseaseChart"></canvas>
          </div>
        </div>

        <div class="chart-card">
          <div class="section-title">
            <i class="ph ph-chart-bar" style="margin-right: 8px; color: var(--primary);"></i> Bemorlar yosh toifalari
          </div>
          <div class="chart-wrapper">
            <canvas id="ageChart"></canvas>
          </div>
        </div>
      </div>

      ${user.role === 'admin' ? `
        <div class="chart-card" style="margin-top: 24px;">
          <div class="section-title">
            <i class="ph ph-chart-bar-horizontal" style="margin-right: 8px; color: var(--primary);"></i> Shifokorlar ish yuki (Bemorlar soni)
          </div>
          <div class="chart-wrapper" style="height: 350px;">
            <canvas id="doctorChart"></canvas>
          </div>
        </div>
      ` : ""}

      <div class="dashboard-grid" style="margin-top:24px;">
        <div class="table-wrapper" style="margin-top:0;">
          <div class="section-title" style="padding: 24px 24px 0 24px; margin-bottom: 0;">
             Eng ko'p uchraydigan kasalliklar
          </div>
          <table>
            <thead>
              <tr>
                <th>Kasallik nomi</th>
                <th>Bemorlar soni</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${diseases.slice(0, 3).map(d => {
                const count = myPatients.filter(p => (p.diseases || []).some(pd => pd.diseaseId === d.id)).length;
                return `
                  <tr>
                    <td><i class="ph-fill ph-circle" style="color: var(--primary); margin-right: 8px;"></i> ${d.name}</td>
                    <td style="font-weight: 700;">${count}</td>
                    <td><span class="badge low">Aktiv</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>

        <div class="activity-card" style="margin-top:0;">
          <div class="section-title">
            <i class="ph ph-clock-counter-clockwise" style="margin-right: 8px; color: var(--primary);"></i> So'nggi Ro'yxatdan o'tganlar
          </div>
          <div class="activity-list">
            ${myPatients
              .slice(-5)
              .reverse()
              .map(
                (patient) => `
              <div class="activity-item">
                <div style="display: flex; align-items: center; gap: 12px;">
                  <div style="width: 36px; height: 36px; border-radius: 50%; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 18px;">
                    <i class="ph ph-user"></i>
                  </div>
                  <div class="activity-info">
                    <h4>${patient.name}</h4>
                    <p>${patient.diseases?.length > 0 ? diseases.find(d => d.id === patient.diseases[0].diseaseId)?.name : "Yangi bemor"}</p>
                  </div>
                </div>
                <span style="font-size:12px; font-weight:600; color:var(--muted);">${patient.age} yosh</span>
              </div>
            `
              )
              .join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderDiseaseChart(patientData) {
  const ctx = document.getElementById("diseaseChart");
  if (!ctx) return;

  if (diseaseChartInstance) {
    diseaseChartInstance.destroy();
  }

  const data = diseases.map(d => {
    return patientData.filter(p => {

      const inDiseases = (p.diseases || []).some(pd => pd.diseaseId === d.id);

      const isOldId = !p.diseases && p.diseaseId === d.id;
      return inDiseases || isOldId;
    }).length;
  });
  const labels = diseases.map(d => d.name);

  diseaseChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [
        {
          data: data,
          backgroundColor: ["#1e3a8a", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"],
          borderWidth: 0,
          hoverOffset: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      animation: { animateScale: true, animateRotate: true, duration: 1500, easing: 'easeOutQuart' },
      plugins: {
        legend: { position: 'bottom', labels: { padding: 20, usePointStyle: true, font: { family: "'Inter', sans-serif", size: 12, weight: '600' } } },
        tooltip: { backgroundColor: '#0f172a', titleFont: { size: 13, family: "'Inter', sans-serif" }, bodyFont: { size: 13, family: "'Inter', sans-serif" }, padding: 12, cornerRadius: 8 }
      }
    },
  });
}

function renderAgeChart(patientData) {
  const ctx = document.getElementById("ageChart");
  if (!ctx) return;

  if (ageChartInstance) {
    ageChartInstance.destroy();
  }

  let ageGroup1 = 0;
  let ageGroup2 = 0;
  let ageGroup3 = 0;
  let ageGroup4 = 0;

  patientData.forEach(p => {
    if(p.age <= 18) ageGroup1++;
    else if(p.age <= 35) ageGroup2++;
    else if(p.age <= 50) ageGroup3++;
    else ageGroup4++;
  });

  ageChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["0-18 yosh", "19-35 yosh", "36-50 yosh", "51+ yosh"],
      datasets: [{
        label: "Bemorlar soni",
        data: [ageGroup1, ageGroup2, ageGroup3, ageGroup4],
        backgroundColor: "#1e3a8a",
        borderRadius: 6,
        barPercentage: 0.6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 1500, easing: 'easeOutQuart' },
      scales: {
        y: { beginAtZero: true, grid: { color: '#e2e8f0', borderDash: [5, 5] }, ticks: { stepSize: 1, font: {family: "'Inter', sans-serif"} } },
        x: { grid: { display: false }, ticks: { font: {family: "'Inter', sans-serif", weight: '500'} } }
      },
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#0f172a', padding: 12, cornerRadius: 8, titleFont: { family: "'Inter', sans-serif" } }
      }
    }
  });
}

function renderDoctorChart() {
  const ctx = document.getElementById("doctorChart");
  if (!ctx) return;

  if (doctorChartInstance) {
    doctorChartInstance.destroy();
  }

  const labels = doctors.map(d => d.name);
  const data = doctors.map(d => patients.filter(p => p.doctorId == d.id).length);

  doctorChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [{
        label: "Bemorlar soni",
        data: data,
        backgroundColor: "#10b981",
        borderRadius: 8,
        barPercentage: 0.5
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: '#f1f5f9' },
          ticks: { stepSize: 1, font: {family: "'Inter', sans-serif"} }
        },
        y: {
          grid: { display: false },
          ticks: { font: {family: "'Inter', sans-serif", weight: '600'} }
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#0f172a', padding: 12, cornerRadius: 8 }
      }
    }
  });
}
