export function SettingsPage() {
  const darkMode = localStorage.getItem("darkMode");
  const user = JSON.parse(localStorage.getItem("user"));

  setTimeout(() => {
    const toggle = document.getElementById("darkModeToggle");

    if (toggle) {
      toggle.addEventListener("change", (e) => {
        localStorage.setItem("darkMode", e.target.checked);
        applyTheme();
      });
    }
  }, 0);

  return `
    <div class="page-content">
      <div class="page-header">
        <h1 class="page-title"><i class="ph ph-gear" style="color:var(--primary); margin-right:8px;"></i> Sozlamalar</h1>
        <button class="primary-btn"><i class="ph ph-floppy-disk"></i> O'zgarishlarni saqlash</button>
      </div>

      <div class="cards-grid" style="grid-template-columns: 1fr 2fr;">
        <!-- Profil Sozlamalari -->
        <div class="settings-card" style="margin-top:0;">

          <div style="text-align:center; margin-bottom: 24px;">
            <div style="width:100px; height:100px; border-radius:50%; background:var(--primary-gradient); color:white; display:flex; align-items:center; justify-content:center; font-size:40px; margin: 0 auto 16px auto; box-shadow:var(--shadow-primary);">
              <i class="ph ph-user"></i>
            </div>
            <h3 style="font-size:18px; font-weight:700;">${user?.name || "Foydalanuvchi"}</h3>
          </div>

          <div class="form-group">
            <label>Foydalanuvchi ismi</label>
            <input type="text" value="${user?.name || ''}" placeholder="Ismingiz" />
          </div>
          <div class="form-group">
            <label>Email manzil</label>
            <input type="email" value="${user?.email || ''}" placeholder="Email" />
          </div>
        </div>

        <!-- Tizim Sozlamalari -->
        <div class="settings-card" style="margin-top:0;">
          <div class="section-title"><i class="ph ph-sliders-horizontal"></i> Tizim parametrlari</div>

          <div class="settings-item" style="padding-top:8px;">
            <div>
              <h3><i class="ph ph-moon" style="color:var(--primary); margin-right:6px;"></i> Tungi rejim (Dark Mode)</h3>
              <p>Interfeysni qorong'u rejimga o'tkazish</p>
            </div>
            <label class="switch">
              <input type="checkbox" id="darkModeToggle" ${darkMode === "true" ? "checked" : ""} />
              <span class="slider"></span>
            </label>
          </div>

          <div class="settings-item">
            <div>
              <h3><i class="ph ph-bell-ringing" style="color:var(--primary); margin-right:6px;"></i> Bildirishnomalar (Notifications)</h3>
              <p>Yangi bemor yoki kasallik qo'shilganda xabar berish</p>
            </div>
            <label class="switch">
              <input type="checkbox" checked />
              <span class="slider"></span>
            </label>
          </div>

          <div class="settings-item">
            <div>
              <h3><i class="ph ph-globe" style="color:var(--primary); margin-right:6px;"></i> Tizim Tili</h3>
              <p>Asosiy interfeys tilini tanlash</p>
            </div>
            <select class="filter-select" style="width:160px;">
              <option value="uz">O'zbekcha</option>
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </div>

          <div class="settings-item" style="border-bottom:none;">
            <div>
              <h3><i class="ph ph-shield-check" style="color:var(--primary); margin-right:6px;"></i> Xavfsizlik</h3>
              <p>Parolni almashtirish yoki 2FA yoqish</p>
            </div>
            <button class="secondary-btn">Parolni o'zgartirish</button>
          </div>

        </div>
      </div>
    </div>
  `;
}

export function applyTheme() {
  const darkMode = localStorage.getItem("darkMode");
  if (darkMode === "true") {
    document.body.classList.add("dark");
  } else {
    document.body.classList.remove("dark");
  }
}
