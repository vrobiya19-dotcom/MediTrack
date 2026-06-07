import { Sidebar } from "./components/sidebar.js";
import { Navbar } from "./components/navbar.js";

import { DashboardPage } from "./pages/dashboard.js";
import { DoctorsPage } from "./pages/doctors.js";
import { PatientsPage } from "./pages/patients.js";
import { DiseasesPage } from "./pages/diseases.js";
import { PatientDetailPage } from "./pages/patientDetail.js";
import { LoginPage } from "./pages/login.js";
import { SettingsPage } from "./pages/settings.js";

export function Router() {
  const user = JSON.parse(localStorage.getItem("user"));

  const hash = location.hash || "#login";

  if (!user && hash !== "#login") {
    location.hash = "#login";
    return "";
  }

  if (hash === "#login") {
    return LoginPage();
  }

  const pageAccessRules = {
    "#dashboard": ["admin", "clinician", "reception"],
    "#doctors": ["admin", "reception"],
    "#patients": ["admin", "clinician", "reception"],
    "#diseases": ["admin", "clinician"],
    "#settings": ["admin", "clinician", "reception"]
  };

  const currentPage = hash.startsWith("#patient-") ? "#patient-detail" : hash;
  const allowedRoles = pageAccessRules[hash] || pageAccessRules[currentPage] || [];

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    location.hash = "#dashboard";
    return "Ruxsatnoma yo'q";
  }

  let content = "";
  let title = "";

  if (hash.startsWith("#patient-")) {
    const id = hash.replace("#patient-", "");

    content = PatientDetailPage(id);

    title = "Bemor Profili";
  } else {
    switch (hash) {
      case "#dashboard":
        content = DashboardPage();
        title = "Dashboard";
        break;

      case "#doctors":
        content = DoctorsPage();
        title = "Shifokorlar";
        break;

      case "#patients":
        content = PatientsPage();
        title = "Bemorlar";
        break;

      case "#diseases":
        content = DiseasesPage();
        title = "Kasalliklar";
        break;
      case "#settings":
        content = SettingsPage();
        title = "Sozlamalar";
        break;

      default:
        content = DashboardPage();
        title = "Dashboard";
    }
  }

  return `
    <div class="app-layout">

      ${Sidebar(hash.replace("#", ""))}

      <div class="main">

        ${Navbar(title)}

        ${content}

      </div>

    </div>
  `;
}
