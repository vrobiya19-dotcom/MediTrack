export function EditModal(title, content) {
  return `
    <div class="modal-overlay" id="modalOverlay">
      <div class="modal">
        <div class="modal-header">
          <h2 style="display:flex;align-items:center;gap:12px;"><i class="ph ph-note-pencil" style="color:var(--primary);"></i> ${title}</h2>
          <button class="modal-close" id="closeModal">
            <i class="ph ph-x"></i>
          </button>
        </div>
        ${content}
      </div>
    </div>
  `;
}
