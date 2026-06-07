import { doctors } from "../data.js";
import { showToast } from "../components/toast.js";

export function LoginPage() {
  setTimeout(() => {
    const form = document.getElementById("loginForm");

    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const role = document.getElementById("role").value;
      const email = form.querySelector('input[type="email"]').value.toLowerCase();
      const password = form.querySelector('input[type="password"]').value;

      fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email, password, role })
      })
      .then(res => res.json().then(data => ({ status: res.status, data })))
      .then(({ status, data }) => {
        if (status === 200 && data.success) {

          localStorage.setItem("token", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));

          location.hash = "#dashboard";
          showToast("Tizimga muvaffaqiyatli kirdingiz", "success");
        } else {

          showToast(data.message || "Tizimga kirishda xatolik yuz berdi", "error");
        }
      })
      .catch(err => {
        console.error("Login xatosi:", err);
        showToast("Server bilan bog'lanib bo'lmadi", "error");
      });
    });
  }, 0);

  return `
    <div class="login-page">

      <form class="login-card" id="loginForm">

        <h1>
          MediTrack
        </h1>

        <p>
          Klinik tizimga kirish
        </p>

        <div class="form-group">
          <label>Email</label>
          <input type="email" required />
        </div>

        <div class="form-group">
          <label>Parol</label>
          <input type="password" required />
        </div>

        <div class="form-group">
          <label>Rol</label>

          <select id="role">

            <option value="admin">
              Administrator
            </option>

            <option value="clinician">
              Klinitsist
            </option>

            <option value="reception">
              Qabulxona
            </option>

          </select>

        </div>

        <button class="primary-btn">
          Kirish
        </button>

      </form>

    </div>
  `;
}
