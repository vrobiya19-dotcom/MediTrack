export function Navbar(title) {
  const user = JSON.parse(localStorage.getItem("user"));

  return `
    <header class="navbar">
      <div class="navbar-left">
        <button class="mobile-toggle" id="mobileToggle">
          <i class="ph ph-list"></i>
        </button>
        <h2>${title}</h2>
      </div>

      <div class="navbar-right">
        <div class="role-badge">
          <i class="ph ph-shield-check" style="margin-right: 6px;"></i> ${user?.role}
        </div>
        <button id="logoutBtn" class="logout-btn">
          <i class="ph ph-sign-out"></i> Chiqish
        </button>
      </div>
    </header>
  `;
}
