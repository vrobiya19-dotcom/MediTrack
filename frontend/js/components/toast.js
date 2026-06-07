export function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;

  const icon = type === 'success' ? '<i class="ph ph-check-circle" style="color: var(--success); font-size: 20px;"></i>' : '<i class="ph ph-warning-circle" style="color: var(--danger); font-size: 20px;"></i>';

  toast.innerHTML = `${icon} <span>${message}</span>`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("show");
  }, 50);

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 3000);
}
