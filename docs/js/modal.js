// public/js/modal.js
// Centralised modal utility (Nikolas pattern)
// - modal.js handles the HTML/CSS creation
// - pages call showModal(responseData.message)
//
// You can extend later with successModal, errorModal, formModal, etc.

let modalOverlay = null;
let modalCard = null;
let modalTitleEl = null;
let modalBodyEl = null;
let modalFooterEl = null;
let styleInjected = false;

function injectStyleOnce() {
  if (styleInjected) return;
  styleInjected = true;

  const style = document.createElement("style");
  style.textContent = `
    .pw-modal-overlay{
      position:fixed;
      inset:0;
      display:none;
      align-items:center;
      justify-content:center;
      z-index:9999;
      padding:18px;
      background: rgba(10,10,18,.45);
      backdrop-filter: blur(4px);
    }
    .pw-modal-card{
      width:min(560px, 100%);
      background: rgba(255,255,255,.98);
      border: 1px solid rgba(0,0,0,.08);
      border-radius: 18px;
      box-shadow: 0 18px 48px rgba(32,24,64,.18);
      overflow:hidden;
      animation: pwModalIn .16s ease-out;
    }
    @keyframes pwModalIn{
      from{ transform: translateY(8px); opacity:.6; }
      to{ transform: translateY(0); opacity:1; }
    }
    .pw-modal-header{
      display:flex;
      gap:10px;
      align-items:center;
      padding:14px 16px;
      border-bottom: 1px solid rgba(0,0,0,.06);
    }
    .pw-modal-icon{
      width:34px;
      height:34px;
      display:grid;
      place-items:center;
      border-radius: 12px;
      background: rgba(183,156,255,.20);
      border: 1px solid rgba(183,156,255,.25);
      font-size: 18px;
      flex: 0 0 auto;
    }
    .pw-modal-title{
      margin:0;
      font-size: 1.05rem;
      font-weight: 700;
      color: #2b2b2f;
    }
    .pw-modal-body{
      padding: 14px 16px;
      color: #2b2b2f;
      line-height: 1.4;
      font-size: .98rem;
    }
    .pw-modal-body p{ margin:0; }
    .pw-modal-footer{
      display:flex;
      justify-content:flex-end;
      gap:10px;
      padding: 12px 16px 14px;
      border-top: 1px solid rgba(0,0,0,.06);
    }
    .pw-modal-btn{
      appearance:none;
      border:none;
      padding:10px 14px;
      border-radius: 14px;
      font-weight: 700;
      cursor:pointer;
      background: rgba(183,156,255,.25);
      color:#2b2b2f;
    }
    .pw-modal-btn:active{ transform: translateY(1px); }
    .pw-modal-btn.secondary{
      background: rgba(0,0,0,.06);
      font-weight: 650;
    }
  `;
  document.head.appendChild(style);
}

function createModal() {
  // Creates the modal HTML once and keeps it reusable.
  injectStyleOnce();

  if (modalOverlay) return modalOverlay;

  modalOverlay = document.createElement("div");
  modalOverlay.className = "pw-modal-overlay";
  modalOverlay.id = "pwModalOverlay";
  modalOverlay.setAttribute("role", "dialog");
  modalOverlay.setAttribute("aria-modal", "true");

  modalCard = document.createElement("div");
  modalCard.className = "pw-modal-card";

  // Header
  const header = document.createElement("div");
  header.className = "pw-modal-header";

  const icon = document.createElement("div");
  icon.className = "pw-modal-icon";
  icon.id = "pwModalIcon";
  icon.textContent = "💬";

  modalTitleEl = document.createElement("h3");
  modalTitleEl.className = "pw-modal-title";
  modalTitleEl.id = "pwModalTitle";
  modalTitleEl.textContent = "Message";

  header.appendChild(icon);
  header.appendChild(modalTitleEl);

  // Body
  modalBodyEl = document.createElement("div");
  modalBodyEl.className = "pw-modal-body";
  modalBodyEl.id = "pwModalBody";

  // Footer
  modalFooterEl = document.createElement("div");
  modalFooterEl.className = "pw-modal-footer";
  modalFooterEl.id = "pwModalFooter";

  // Default OK button
  const okBtn = document.createElement("button");
  okBtn.type = "button";
  okBtn.className = "pw-modal-btn";
  okBtn.textContent = "OK";
  okBtn.addEventListener("click", closeModal);

  modalFooterEl.appendChild(okBtn);

  modalCard.appendChild(header);
  modalCard.appendChild(modalBodyEl);
  modalCard.appendChild(modalFooterEl);
  modalOverlay.appendChild(modalCard);
  document.body.appendChild(modalOverlay);

  // Backdrop click closes (unless disabled)
  modalOverlay.addEventListener("click", (e) => {
    const allowBackdropClose = modalOverlay.getAttribute("data-backdrop-close");
    if (e.target === modalOverlay && allowBackdropClose !== "false")
      closeModal();
  });

  // Escape key closes
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      modalOverlay &&
      modalOverlay.style.display === "flex"
    ) {
      closeModal();
    }
  });

  return modalOverlay;
}

function setModalVariant(type) {
  const iconEl = document.getElementById("pwModalIcon");
  if (!iconEl) return;

  // Keep this simple; you can theme later
  if (type === "success") iconEl.textContent = "✅";
  else if (type === "error") iconEl.textContent = "⛔";
  else if (type === "warning") iconEl.textContent = "⚠️";
  else if (type === "form") iconEl.textContent = "📝";
  else iconEl.textContent = "💬";
}

function setFooterButtons(buttons) {
  // buttons: [{ label, variant, onClick, closeOnClick }]
  if (!modalFooterEl) return;
  modalFooterEl.innerHTML = "";

  const safeButtons =
    Array.isArray(buttons) && buttons.length
      ? buttons
      : [{ label: "OK", variant: "primary" }];

  safeButtons.forEach((b) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `pw-modal-btn${b.variant === "secondary" ? " secondary" : ""}`;
    btn.textContent = b.label || "OK";
    btn.addEventListener("click", () => {
      if (typeof b.onClick === "function") b.onClick();
      if (b.closeOnClick !== false) closeModal();
    });
    modalFooterEl.appendChild(btn);
  });
}

function showModal(message, options = {}) {
  // Nikolas pattern: page JS calls showModal(responseData.message)
  // options: { title, type, html, backdropClose, buttons }
  createModal();

  const title = options.title || "Message";
  const type = options.type || "info";
  const backdropClose = options.backdropClose !== false;

  modalOverlay.setAttribute(
    "data-backdrop-close",
    backdropClose ? "true" : "false",
  );
  setModalVariant(type);

  if (modalTitleEl) modalTitleEl.textContent = title;

  // If html is provided, trust the caller (use carefully).
  // Otherwise render message as text.
  if (modalBodyEl) {
    modalBodyEl.innerHTML = "";
    if (options.html) {
      modalBodyEl.innerHTML = options.html;
    } else {
      const p = document.createElement("p");
      p.textContent = message ?? "";
      modalBodyEl.appendChild(p);
    }
  }

  setFooterButtons(options.buttons);

  modalOverlay.style.display = "flex";
}

function closeModal() {
  if (!modalOverlay) return;
  modalOverlay.style.display = "none";
}

// Convenience wrappers (Nikolas: “many types later”)
function successModal(message, title = "Success") {
  showModal(message, { type: "success", title });
}

function errorModal(message, title = "Error") {
  showModal(message, { type: "error", title });
}

function warningModal(message, title = "Warning") {
  showModal(message, { type: "warning", title });
}

// A simple confirm modal (optional)
function confirmModal(message, onConfirm, options = {}) {
  showModal(message, {
    type: options.type || "warning",
    title: options.title || "Confirm",
    backdropClose: false,
    buttons: [
      { label: options.cancelLabel || "Cancel", variant: "secondary" },
      {
        label: options.confirmLabel || "Confirm",
        onClick: onConfirm,
        closeOnClick: true,
      },
    ],
  });
}

// A basic form modal (optional; pass html + handler yourself)
function formModal(title, html, buttons) {
  showModal("", { type: "form", title, html, backdropClose: false, buttons });
}
