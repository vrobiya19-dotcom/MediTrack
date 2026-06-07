export function Sidebar(activePage) {
  const user = JSON.parse(localStorage.getItem("user"));

  let menuHTML = `
    <li>
      <a href="#dashboard" class="sidebar-link ${activePage === "dashboard" ? "active" : ""}">
         <i class="ph ph-squares-four"></i> Dashboard
      </a>
    </li>
  `;

  if (user?.role === "admin") {
    menuHTML += `
      <li>
        <a href="#doctors" class="sidebar-link ${activePage === "doctors" ? "active" : ""}">
           <i class="ph ph-stethoscope"></i> Shifokorlar
        </a>
      </li>
      <li>
        <a href="#patients" class="sidebar-link ${activePage === "patients" ? "active" : ""}">
           <i class="ph ph-users"></i> Bemorlar
        </a>
      </li>
      <li>
        <a href="#diseases" class="sidebar-link ${activePage === "diseases" ? "active" : ""}">
           <i class="ph ph-virus"></i> Kasalliklar
        </a>
      </li>
    `;
  }
  else if (user?.role === "clinician") {
    menuHTML += `
      <li>
        <a href="#patients" class="sidebar-link ${activePage === "patients" ? "active" : ""}">
           <i class="ph ph-users"></i> Bemorlar
        </a>
      </li>
      <li>
        <a href="#diseases" class="sidebar-link ${activePage === "diseases" ? "active" : ""}">
           <i class="ph ph-virus"></i> Kasalliklar
        </a>
      </li>
    `;
  }
  else if (user?.role === "reception") {
    menuHTML += `
      <li>
        <a href="#doctors" class="sidebar-link ${activePage === "doctors" ? "active" : ""}">
           <i class="ph ph-stethoscope"></i> Shifokorlar (Ko'rish)
        </a>
      </li>
      <li>
        <a href="#patients" class="sidebar-link ${activePage === "patients" ? "active" : ""}">
           <i class="ph ph-users-three"></i> Bemorlar (Qo'shish)
        </a>
      </li>
    `;
  }

  return `
    <div class="sidebar-overlay"></div>
    <aside class="sidebar" id="sidebar" style="display: flex; flex-direction: column; justify-content: space-between; height: 100vh; box-sizing: border-box; padding-bottom: 32px;">
      <div style="display: flex; flex-direction: column;">
        <div class="logo">
          <i class="ph-fill ph-first-aid" style="margin-right: 12px; font-size: 32px; color: var(--primary);"></i> <span>MediTrack</span>
        </div>
        <ul class="sidebar-menu" style="margin-top: 20px;">
          ${menuHTML}
        </ul>
      </div>

      <div style="border-top: 1px solid rgba(255,255,255,0.15); padding-top: 20px; margin-top: auto;">
        <ul class="sidebar-menu" style="margin: 0; padding: 0; list-style: none;">
          <li>
            <a href="#settings" class="sidebar-link ${activePage === "settings" ? "active" : ""}">
               <i class="ph ph-gear"></i> Sozlamalar
            </a>
          </li>
        </ul>
      </div>
    </aside>
  `;
}
