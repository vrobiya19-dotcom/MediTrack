export function Modal(content) {
  return `
    <div class="modal-overlay" id="modalOverlay">
      <div class="modal">
        <button class="modal-close" id="closeModal">
          <i class="ph ph-x"></i>
        </button>
        ${content}
      </div>
    </div>
  `;
}
