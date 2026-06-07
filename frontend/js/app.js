import { Router } from "./router.js";

import { applyTheme } from "./pages/settings.js";
import { attachDetailEvents } from "./pages/patientDetail.js";
import { loadData } from "./data.js";

const app = document.getElementById("app");

async function render() {
  await loadData();
  app.innerHTML = Router();
  attachGlobalEvents();
  applyTheme();

  const hash = location.hash;
  if (hash.startsWith("#patient-")) {
    const id = hash.replace("#patient-", "");
    attachDetailEvents(id);
  }
}

function attachGlobalEvents() {
  const logoutBtn = document.getElementById("logoutBtn");

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("user");
      localStorage.removeItem("token");

      location.hash = "#login";
    });
  }

  const toggle = document.getElementById("mobileToggle");

  const sidebar = document.getElementById("sidebar");

  const overlay = document.querySelector(".sidebar-overlay");

  if (toggle && sidebar && overlay) {
    toggle.addEventListener("click", () => {
      sidebar.classList.add("open");

      overlay.classList.add("show");
    });

    overlay.addEventListener("click", () => {
      sidebar.classList.remove("open");

      overlay.classList.remove("show");
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const modal = document.querySelector(".modal");

      if (modal) {
        modal.remove();
      }
    }
  });
}

window.addEventListener("hashchange", render);

render();
