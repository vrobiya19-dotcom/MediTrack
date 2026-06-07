import {
  patients,
  doctors,
  diseases,
  apiRequest
}
from "../data.js";

import { Modal } from "../components/modal.js";
import { showToast } from "../components/toast.js";

export function PatientDetailPage(id) {
  const patient = patients.find(p => p.id == id);

  if (!patient) {
    return `
      <div class="page-content">
        Bemor topilmadi
      </div>
    `;
  }

  const doctor = doctors.find(d => d.id === patient.doctorId);

  const patientDiseases = (patient.diseases || []).map(pd => {
    const disease = diseases.find(d => d.id === pd.diseaseId);
    return {
      ...pd,
      name: disease?.name || "Noma'lum",
      category: disease?.category || "Umumiy"
    };
  });

  const user = JSON.parse(localStorage.getItem("user"));
  const isClinician = user?.role === "clinician";
  const canAddDiagnosis = isClinician;

  const docName = doctor?.name || "Tayinlanmagan";
  const docDisplayName = docName === "Tayinlanmagan" || docName.startsWith("Dr.") || docName.startsWith("Hamshira")
    ? docName
    : `Dr. ${docName}`;

  const messages = [];

  let currentSenderName = user?.name || "Foydalanuvchi";
  if (user?.role === "admin" && (!user?.name || user.name.toLowerCase() === "admin")) {
    currentSenderName = "Administrator";
  } else if (user?.role === "reception" && !user?.name) {
    currentSenderName = "Qabulxona";
  }

  if (patient.initialDescription && patient.initialDescription.trim()) {
    const initialTimestamp = patient.createdAtTimestamp || (typeof patient.id === 'number' ? patient.id : 0);
    const creatorName = patient.creatorName || "Qabulxona";
    const creatorRole = patient.creatorRole || "reception";

    let roleText = "Qabulxona";
    let avatarBg = "linear-gradient(135deg, #3b82f6, #1d4ed8)";
    let avatarInitials = "Q";

    if (creatorRole === "admin") {
      roleText = "Administrator";
      avatarBg = "linear-gradient(135deg, #ef4444, #b91c1c)";
      avatarInitials = "A";
    } else if (creatorRole === "clinician") {
      roleText = "Shifokor";
      avatarBg = "linear-gradient(135deg, #10b981, #047857)";
      avatarInitials = creatorName.replace(/^(Dr\.|Hamshira)\s+/i, "").substring(0, 1).toUpperCase() || "S";
    }

    messages.push({
      sender: creatorName,
      role: creatorRole,
      roleText: `${roleText} (Dastlabki)`,
      text: patient.initialDescription,
      date: patient.createdAt || "Dastlabki yozuv",
      edited: patient.initialDescriptionEdited,
      isInitial: true,
      timestamp: initialTimestamp,
      avatarBg,
      avatarInitials
    });
  }

  if (isClinician) {
    patientDiseases.forEach((pd, index) => {
      if (pd.notes && pd.notes.trim()) {
        const creatorName = pd.creatorName || docDisplayName;
        const creatorRole = pd.creatorRole || "clinician";

        let avatarBg = "linear-gradient(135deg, #10b981, #047857)";
        let initials = creatorName.replace(/^(Dr\.|Hamshira)\s+/i, "").substring(0, 1).toUpperCase() || "S";
        let roleText = "Shifokor";

        if (creatorRole === "admin") {
          avatarBg = "linear-gradient(135deg, #ef4444, #b91c1c)";
          initials = "A";
          roleText = "Administrator";
        } else if (creatorRole === "reception") {
          avatarBg = "linear-gradient(135deg, #3b82f6, #1d4ed8)";
          initials = "Q";
          roleText = "Qabulxona";
        }

        const diagTimestamp = pd.timestamp || (pd.date ? new Date(pd.date).getTime() : (typeof patient.id === 'number' ? patient.id + 1000 + index : Date.now()));

        messages.push({
          sender: creatorName,
          role: creatorRole,
          roleText: `${roleText} tashxisi: ${pd.name}`,
          text: pd.notes,
          date: pd.date || "Tashxis sanasi",
          edited: pd.edited,
          isDiagnosis: true,
          diagnosisIndex: index,
          timestamp: diagTimestamp,
          avatarBg,
          avatarInitials: initials
        });
      }
    });
  }

  if (patient.comments && patient.comments.length > 0) {
    patient.comments.forEach((c, index) => {
      let avatarBg = "linear-gradient(135deg, #6b7280, #374151)";
      let avatarInitials = c.sender.substring(0, 1).toUpperCase();
      let roleText = "Foydalanuvchi";

      if (c.role === "admin") {
        avatarBg = "linear-gradient(135deg, #ef4444, #b91c1c)";
        avatarInitials = "A";
        roleText = "Administrator";
      } else if (c.role === "clinician") {
        avatarBg = "linear-gradient(135deg, #10b981, #047857)";
        avatarInitials = c.sender.replace(/^(Dr\.|Hamshira)\s+/i, "").substring(0, 1).toUpperCase() || "S";
        roleText = "Shifokor";
      } else if (c.role === "reception") {
        avatarBg = "linear-gradient(135deg, #3b82f6, #1d4ed8)";
        avatarInitials = c.sender.replace(/^(Dr\.|Hamshira)\s+/i, "").substring(0, 1).toUpperCase() || "Q";
        roleText = "Qabulxona";
      }

      const commentTimestamp = c.timestamp || (typeof patient.id === 'number' ? patient.id + 2000 + index : Date.now() + index);

      messages.push({
        sender: c.sender,
        role: c.role,
        roleText: roleText,
        text: c.text,
        date: c.date,
        edited: c.edited,
        isComment: true,
        commentIndex: index,
        timestamp: commentTimestamp,
        avatarBg,
        avatarInitials
      });
    });
  }

  messages.sort((a, b) => a.timestamp - b.timestamp);

  return `
    <style>
      @keyframes chatSlideUp {
        from {
          opacity: 0;
          transform: translateY(15px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .chat-message.new-message {
        animation: chatSlideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
    </style>

    <div class="page-content">

      <div class="page-header">
        <h1 class="page-title">
          ${patient.name}
          <span style="font-size: 16px; font-weight: 500; color: var(--text-muted); margin-left: 12px;">
            (${patient.age} yosh, ${patient.gender})
          </span>
        </h1>
        <div class="actions">
          ${canAddDiagnosis ? `
            <button class="primary-btn" id="addDiagnosisBtn">
              <i class="ph ph-plus-circle"></i> Yangi tashxis qo'shish
            </button>
          ` : ""}
        </div>
      </div>

      <div class="patient-info-grid">
        <div class="info-card">
          <div class="info-icon" style="background: #e0f2fe; color: #0369a1;">
            <i class="ph ph-phone"></i>
          </div>
          <div class="info-content">
            <span class="info-label">Telefon</span>
            <span class="info-value" style="word-break: break-all;">${patient.phone || "Kiritilmagan"}</span>
          </div>
        </div>

        <div class="info-card">
          <div class="info-icon" style="background: #fdf2f8; color: #9d174d;">
            <i class="ph ph-envelope"></i>
          </div>
          <div class="info-content">
            <span class="info-label">Email</span>
            <span class="info-value" style="word-break: break-all; font-size: 14px;">${patient.email || "Kiritilmagan"}</span>
          </div>
        </div>

        <div class="info-card">
          <div class="info-icon" style="background: #f0fdf4; color: #166534;">
            <i class="ph ph-stethoscope"></i>
          </div>
          <div class="info-content">
            <span class="info-label">Mas'ul Shifokor</span>
            <span class="info-value">${docDisplayName}</span>
          </div>
        </div>

        ${isClinician ? `
        <div class="info-card">
          <div class="info-icon" style="background: #fffbeb; color: #92400e;">
            <i class="ph ph-clipboard-text"></i>
          </div>
          <div class="info-content">
            <span class="info-label">Tashxislar soni</span>
            <span class="info-value">${patientDiseases.length} ta yozuv</span>
          </div>
        </div>
        ` : ""}
      </div>

      ${isClinician ? `
      <div class="table-wrapper" style="margin-top: 24px;">
        <div class="section-title" style="padding: 24px 24px 0 24px;">
          Kasalliklar tarixi (Diagnoses)
        </div>
        <table>
          <thead>
            <tr>
              <th>Kasallik nomi</th>
              <th>Sana</th>
            </tr>
          </thead>
          <tbody>
            ${patientDiseases.map((pd) => `
              <tr>
                <td style="font-weight:600;">${pd.name} <br> <small style="color:var(--muted)">${pd.category}</small></td>
                <td style="color:var(--muted);">${pd.date || "-"} ${pd.edited ? `<span style="font-style:italic; font-size:11px; color:var(--primary); margin-left:4px; font-weight:600;">(tahrirlandi)</span>` : ""}</td>
              </tr>
            `).join('')}
            ${patientDiseases.length === 0 ? `<tr><td colspan="2" style="text-align:center;">Kasalliklar topilmadi</td></tr>` : ''}
          </tbody>
        </table>
      </div>
      ` : ""}

      <!-- Telegram-style Comments & Description Chat Feed -->
      <div class="card" style="margin-top: 24px; padding: 24px; background: var(--card); border-radius: 16px; border: 1px solid var(--border);">
         <h3 style="margin-bottom: 20px; color: var(--primary); display:flex; align-items:center; gap:8px;">
           <i class="ph ph-chat-circle-dots" style="font-size:24px;"></i> Muloqot va Tavsiflar tarixi
         </h3>

         <div class="chat-container" style="background:#f8fafc; border:1px solid var(--border); border-radius:12px; padding:20px; max-height:450px; overflow-y:auto; display:flex; flex-direction:column; gap:16px;">
            ${messages.map(msg => {
              const isCommentOwner = msg.isComment && (msg.sender === currentSenderName || user?.role === "admin");
              const isInitialOwner = msg.isInitial && (user?.role === "reception" || user?.role === "admin" || (user?.role === "clinician" && msg.role === "clinician"));
              const isDiagnosisOwner = msg.isDiagnosis && (user?.role === "clinician" || user?.role === "admin");
              const canEditChatMsg = isCommentOwner || isInitialOwner || isDiagnosisOwner;

              return `
              <div class="chat-message" style="display:flex; gap:12px; align-items:flex-start;">
                <div class="chat-avatar" style="width:40px; height:40px; border-radius:50%; background:${msg.avatarBg}; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:bold; font-size:16px; flex-shrink:0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  ${msg.avatarInitials}
                </div>
                <div class="chat-bubble-wrapper" style="display:flex; flex-direction:column; max-width:80%;">
                  <div class="chat-meta" style="display:flex; align-items:center; gap:8px; margin-bottom:4px; flex-wrap: wrap;">
                    <span class="chat-sender" style="font-weight:600; font-size:13px; color:var(--text);">${msg.sender}</span>
                    <span class="chat-role-badge" style="background:rgba(0,0,0,0.05); padding:2px 8px; border-radius:12px; font-size:11px; font-weight:500; color:var(--text-muted);">${msg.roleText}</span>
                    <span class="chat-time" style="font-size:11px; color:var(--muted);">
                      ${msg.date} ${msg.edited ? `<span style="font-style:italic; font-size:10px; color:var(--primary); margin-left:4px; font-weight:600;">edited</span>` : ""}
                    </span>
                  </div>
                  <div class="chat-bubble" style="position:relative; background:#fff; border:1px solid var(--border); border-radius:0 16px 16px 16px; padding:12px ${canEditChatMsg ? '48px' : '16px'} 12px 16px; box-shadow:0 1px 3px rgba(0,0,0,0.05); line-height:1.5; color:var(--text); font-size:14px; white-space:pre-line;">${msg.text.trim()}${msg.isComment && canEditChatMsg ? `<div style="position:absolute; right:8px; top:8px; display:flex; gap:4px;"><button onclick="window.editPatientComment(${patient.id}, ${msg.commentIndex})" style="background:none; border:none; color:var(--muted); cursor:pointer; font-size:14px; padding:4px;" title="Tahrirlash"><i class="ph ph-pencil-simple"></i></button><button onclick="window.deletePatientComment(${patient.id}, ${msg.commentIndex})" style="background:none; border:none; color:var(--muted); cursor:pointer; font-size:14px; padding:4px;" title="O'chirish"><i class="ph ph-trash"></i></button></div>` : ""}${msg.isInitial && canEditChatMsg ? `<button onclick="window.editPatientInitialComplaint(${patient.id})" style="position:absolute; right:8px; top:8px; background:none; border:none; color:var(--muted); cursor:pointer; font-size:14px; padding:4px;" title="Dastlabki tavsifni tahrirlash"><i class="ph ph-pencil-simple"></i></button>` : ""}${msg.isDiagnosis && canEditChatMsg ? `<div style="position:absolute; right:8px; top:8px; display:flex; gap:4px;"><button onclick="window.editPatientDiagnosis(${patient.id}, ${msg.diagnosisIndex})" style="background:none; border:none; color:var(--muted); cursor:pointer; font-size:14px; padding:4px;" title="Tashxis tavsifini tahrirlash"><i class="ph ph-pencil-simple"></i></button><button onclick="window.deletePatientDiagnosis(${patient.id}, ${msg.diagnosisIndex})" style="background:none; border:none; color:var(--muted); cursor:pointer; font-size:14px; padding:4px;" title="Tashxisni o'chirib tashlash"><i class="ph ph-trash"></i></button></div>` : ""}</div>
                </div>
              </div>
            `;
            }).join('')}

            ${messages.length === 0 ? `
              <div style="text-align:center; padding:40px 0; color:var(--text-muted);">
                <i class="ph ph-chat-circle-dots" style="font-size:48px; opacity:0.3; display:block; margin-bottom:12px;"></i>
                Tavsiflar hozircha mavjud emas.
              </div>
            ` : ''}
         </div>

         <!-- Chat input form -->
         <div class="chat-input-wrapper" style="display:flex; gap:12px; margin-top:20px;">
           <input type="text" id="newCommentText" placeholder="Yangi tavsif yoki eslatma yozing..." style="flex:1; padding:12px 16px; border:1px solid var(--border); border-radius:10px; font-size:14px; background:#fff; color:var(--text); outline:none;" />
           <button class="primary-btn" id="sendCommentBtn" style="padding:10px 20px; border-radius:10px; display:flex; align-items:center; gap:6px; font-weight:600;">
             <i class="ph ph-paper-plane-tilt" style="font-size:18px;"></i> Jo'natish
           </button>
         </div>
      </div>

    </div>
  `;
}

// Add diagnosis functionality for details page
export function attachDetailEvents(patientId) {
  // Smooth scroll to bottom on initial load
  setTimeout(() => {
    const chatContainer = document.querySelector(".chat-container");
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }, 100);

  const addBtn = document.getElementById("addDiagnosisBtn");
  if (addBtn) {
    addBtn.addEventListener("click", () => openAddDiagnosisModal(patientId));
  }

  // Handle Telegram-style chat send button
  const sendBtn = document.getElementById("sendCommentBtn");
  const commentInput = document.getElementById("newCommentText");

  if (sendBtn && commentInput) {
    const postComment = () => {
      const text = commentInput.value.trim();
      if (!text) return;

      const patient = patients.find(p => p.id == patientId);
      if (patient) {
        const currentUser = JSON.parse(localStorage.getItem("user"));

        let senderName = currentUser?.name || "Foydalanuvchi";
        if (currentUser?.role === "admin" && (!currentUser?.name || currentUser.name.toLowerCase() === "admin")) {
          senderName = "Administrator";
        } else if (currentUser?.role === "reception" && !currentUser?.name) {
          senderName = "Qabulxona";
        }

        const avatarBg = currentUser?.role === "admin"
          ? "linear-gradient(135deg, #ef4444, #b91c1c)"
          : currentUser?.role === "clinician"
            ? "linear-gradient(135deg, #10b981, #047857)"
            : "linear-gradient(135deg, #3b82f6, #1d4ed8)";

        const avatarInitials = senderName.replace(/^(Dr\.|Hamshira)\s+/i, "").substring(0, 1).toUpperCase() || "F";
        const roleText = currentUser?.role === "admin" ? "Administrator" : currentUser?.role === "clinician" ? "Shifokor" : "Qabulxona";

        const dateStr = new Date().toLocaleString("uz-UZ", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        });

        // 1. Backendga izohni yuboramiz
        apiRequest(`/patients/${patientId}/comments`, {
          method: "POST",
          body: JSON.stringify({ text })
        })
        .then(res => res.json())
        .then(resData => {
          if (resData.success) {
            // Xotiradagi ma'lumotni ham yangilaymiz (kelgusida sahifa yangilanmasdan turib tahrirlansa kerak bo'ladi)
            patient.comments = patient.comments || [];
            patient.comments.push(resData.data);
            const newCommentIndex = patient.comments.length - 1;

            // 2. Chat interfeysida yangi xabarni slide-up animatsiyasi bilan qo'shamiz
            const chatContainer = document.querySelector(".chat-container");
            if (chatContainer) {
              if (chatContainer.querySelector("div[style*='opacity: 0.3']")) {
                chatContainer.innerHTML = "";
              }

              const newMsgEl = document.createElement("div");
              newMsgEl.className = "chat-message new-message";
              newMsgEl.style.display = "flex";
              newMsgEl.style.gap = "12px";
              newMsgEl.style.alignItems = "flex-start";
              newMsgEl.innerHTML = `
                <div class="chat-avatar" style="width:40px; height:40px; border-radius:50%; background:${avatarBg}; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:bold; font-size:16px; flex-shrink:0; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                  ${avatarInitials}
                </div>
                <div class="chat-bubble-wrapper" style="display:flex; flex-direction:column; max-width:80%;">
                  <div class="chat-meta" style="display:flex; align-items:center; gap:8px; margin-bottom:4px; flex-wrap: wrap;">
                    <span class="chat-sender" style="font-weight:600; font-size:13px; color:var(--text);">${senderName}</span>
                    <span class="chat-role-badge" style="background:rgba(0,0,0,0.05); padding:2px 8px; border-radius:12px; font-size:11px; font-weight:500; color:var(--text-muted);">${roleText}</span>
                    <span class="chat-time" style="font-size:11px; color:var(--muted);">${dateStr}</span>
                  </div>
                  <div class="chat-bubble" style="position:relative; background:#fff; border:1px solid var(--border); border-radius:0 16px 16px 16px; padding:12px 48px 12px 16px; box-shadow:0 1px 3px rgba(0,0,0,0.05); line-height:1.5; color:var(--text); font-size:14px; white-space:pre-line;">${text}<div style="position:absolute; right:8px; top:8px; display:flex; gap:4px;"><button onclick="window.editPatientComment(${patient.id}, ${newCommentIndex})" style="background:none; border:none; color:var(--muted); cursor:pointer; font-size:14px; padding:4px;" title="Tahrirlash"><i class="ph ph-pencil-simple"></i></button><button onclick="window.deletePatientComment(${patient.id}, ${newCommentIndex})" style="background:none; border:none; color:var(--muted); cursor:pointer; font-size:14px; padding:4px;" title="O'chirish"><i class="ph ph-trash"></i></button></div></div>
                </div>
              `;
              chatContainer.appendChild(newMsgEl);

              chatContainer.scrollTo({
                top: chatContainer.scrollHeight,
                behavior: "smooth"
              });
            }

            commentInput.value = "";
          } else {
            showToast(resData.message || "Tavsif qo'shishda xatolik yuz berdi", "error");
          }
        })
        .catch(err => {
          console.error(err);
          showToast("Serverga ulanishda xatolik yuz berdi", "error");
        });
      }
    };

    sendBtn.addEventListener("click", postComment);
    commentInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        postComment();
      }
    });
  }

  window.deletePatientDiagnosis = (pId, idx) => {
    if (confirm("Ushbu tashxisni o'chirmoqchimisiz?")) {
      apiRequest(`/patients/${pId}/diagnoses/${idx}`, {
        method: "DELETE"
      })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          location.reload();
          showToast("Tashxis muvaffaqiyatli o'chirildi", "success");
        } else {
          showToast(resData.message || "Xatolik yuz berdi", "error");
        }
      })
      .catch(err => {
        console.error(err);
        showToast("Tashxisni o'chirishda xatolik yuz berdi", "error");
      });
    }
  };

  window.editPatientDiagnosis = (pId, idx) => {
    const p = patients.find(pat => pat.id == pId);
    if (p && p.diseases && p.diseases[idx]) {
      const diag = p.diseases[idx];
      const diseaseObj = diseases.find(d => d.id === diag.diseaseId);

      const modal = document.createElement("div");
      modal.innerHTML = Modal(`
        <h2>Tashxis tavsifini tahrirlash</h2>
        <h4 style="color:var(--text-muted); margin-bottom:16px;">${diseaseObj?.name || 'Kasallik'}</h4>
        <form id="editDiagNotesForm">
          <div class="form-group">
            <label>Tavsif / Eslatmalar</label>
            <textarea id="editDiagNotes" style="height:120px; width:100%; border-radius:8px; border:1px solid var(--border); padding:12px; outline:none;" placeholder="Davolash kursi, tavsiyalar, holat bo'yicha izohlar..." required>${diag.notes || ""}</textarea>
          </div>
          <button class="primary-btn" style="width:100%;">Saqlash</button>
        </form>
      `);
      document.body.appendChild(modal);
      document.getElementById("closeModal").onclick = () => modal.remove();

      document.getElementById("editDiagNotesForm").onsubmit = (e) => {
        e.preventDefault();
        const notes = document.getElementById("editDiagNotes").value.trim();

        apiRequest(`/patients/${pId}/diagnoses/${idx}`, {
          method: "PUT",
          body: JSON.stringify({ notes })
        })
        .then(res => res.json())
        .then(resData => {
          if (resData.success) {
            modal.remove();
            location.reload();
            showToast("Tashxis tavsifi yangilandi", "success");
          } else {
            showToast(resData.message || "Xatolik yuz berdi", "error");
          }
        })
        .catch(err => {
          console.error(err);
          showToast("Tashxisni yangilashda xatolik yuz berdi", "error");
        });
      };
    }
  };

  window.deletePatientComment = (pId, cIdx) => {
    if (confirm("Ushbu tavsifni o'chirmoqchimisiz?")) {
      apiRequest(`/patients/${pId}/comments/${cIdx}`, {
        method: "DELETE"
      })
      .then(res => res.json())
      .then(resData => {
        if (resData.success) {
          location.reload();
          showToast("Tavsif muvaffaqiyatli o'chirildi", "success");
        } else {
          showToast(resData.message || "Xatolik yuz berdi", "error");
        }
      })
      .catch(err => {
        console.error(err);
        showToast("Tavsifni o'chirishda xatolik yuz berdi", "error");
      });
    }
  };

  window.editPatientComment = (pId, cIdx) => {
    const p = patients.find(pat => pat.id == pId);
    if (p && p.comments && p.comments[cIdx]) {
      const comment = p.comments[cIdx];

      const modal = document.createElement("div");
      modal.innerHTML = Modal(`
        <h2>Tavsifni tahrirlash</h2>
        <form id="editCommentModalForm">
          <div class="form-group">
            <label>Tavsif matni</label>
            <textarea id="editCommentModalText" style="height:120px; width:100%; border-radius:8px; border:1px solid var(--border); padding:12px; outline:none;" required>${comment.text}</textarea>
          </div>
          <button class="primary-btn" style="width:100%;">Saqlash</button>
        </form>
      `);
      document.body.appendChild(modal);
      document.getElementById("closeModal").onclick = () => modal.remove();

      document.getElementById("editCommentModalForm").onsubmit = (e) => {
        e.preventDefault();
        const text = document.getElementById("editCommentModalText").value.trim();

        apiRequest(`/patients/${pId}/comments/${cIdx}`, {
          method: "PUT",
          body: JSON.stringify({ text })
        })
        .then(res => res.json())
        .then(resData => {
          if (resData.success) {
            modal.remove();
            location.reload();
            showToast("Tavsif muvaffaqiyatli tahrirlandi", "success");
          } else {
            showToast(resData.message || "Xatolik yuz berdi", "error");
          }
        })
        .catch(err => {
          console.error(err);
          showToast("Tavsifni tahrirlashda xatolik yuz berdi", "error");
        });
      };
    }
  };

  window.editPatientInitialComplaint = (pId) => {
    const p = patients.find(pat => pat.id == pId);
    if (p) {
      const modal = document.createElement("div");
      modal.innerHTML = Modal(`
        <h2>Dastlabki shikoyatlarni tahrirlash</h2>
        <form id="editInitialComplaintForm">
          <div class="form-group">
            <label>Dastlabki shikoyat / Izohlar</label>
            <textarea id="editInitialComplaintText" style="height:120px; width:100%; border-radius:8px; border:1px solid var(--border); padding:12px; outline:none;" required>${p.initialDescription}</textarea>
          </div>
          <button class="primary-btn" style="width:100%;">Saqlash</button>
        </form>
      `);
      document.body.appendChild(modal);
      document.getElementById("closeModal").onclick = () => modal.remove();

      document.getElementById("editInitialComplaintForm").onsubmit = (e) => {
        e.preventDefault();
        const initialDescription = document.getElementById("editInitialComplaintText").value.trim();

        apiRequest(`/patients/${pId}/initial-complaint`, {
          method: "PUT",
          body: JSON.stringify({ initialDescription })
        })
        .then(res => res.json())
        .then(resData => {
          if (resData.success) {
            modal.remove();
            location.reload();
            showToast("Dastlabki shikoyatlar yangilandi", "success");
          } else {
            showToast(resData.message || "Xatolik yuz berdi", "error");
          }
        })
        .catch(err => {
          console.error(err);
          showToast("Dastlabki shikoyatni yangilashda xatolik yuz berdi", "error");
        });
      };
    }
  };
}

function openAddDiagnosisModal(patientId) {
  const modal = document.createElement("div");
  modal.innerHTML = Modal(`
    <h2>Yangi tashxis qo'shish</h2>
    <form id="addDiagForm">
      <div class="form-group">
        <label>Kasallik</label>
        <select id="diagDiseaseId" required>
          ${diseases.map(d => `<option value="${d.id}">${d.name}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label>Tavsif / Shifokor eslatmalari</label>
        <textarea id="diagNotes" placeholder="Davolash kursi, tavsiyalar, holat bo'yicha izohlar..." style="height:100px;"></textarea>
      </div>
      <button class="primary-btn">Saqlash</button>
    </form>
  `);
  document.body.appendChild(modal);
  document.getElementById("closeModal").onclick = () => modal.remove();

  document.getElementById("addDiagForm").onsubmit = (e) => {
    e.preventDefault();
    const diseaseId = Number(document.getElementById("diagDiseaseId").value);
    const notes = document.getElementById("diagNotes").value.trim();

    apiRequest(`/patients/${patientId}/diagnoses`, {
      method: "POST",
      body: JSON.stringify({ diseaseId, notes })
    })
    .then(res => res.json())
    .then(resData => {
      if (resData.success) {
        modal.remove();
        location.reload();
        showToast("Yangi tashxis qo'shildi", "success");
      } else {
        showToast(resData.message || "Xatolik yuz berdi", "error");
      }
    })
    .catch(err => {
      console.error(err);
      showToast("Tashxis qo'shishda xatolik yuz berdi", "error");
    });
  };
}