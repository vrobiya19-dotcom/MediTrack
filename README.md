# medical_robiya - Medical Records Management System

medical_robiya is a clean, modern, and lightweight Medical Records Management System designed to handle clinical records, patient histories, doctor lists, and diagnosis registries.

The project features a **Node.js/Express** backend with a lightweight JSON-based file database and a **pure HTML/CSS/Vanilla JavaScript** Single Page Application (SPA) frontend.

---

## 📂 Project Structure

```text
medical_robiya/
├── backend/                  # Node.js Express Backend
│   ├── src/
│   │   ├── config/           # Constants and system configurations
│   │   ├── controllers/      # Route controllers (Auth, Doctor, Patient, Disease)
│   │   ├── data/             # JSON database (`database.json` and `db.js`)
│   │   ├── middleware/       # Authentication (JWT verification, role validation)
│   │   ├── routes/           # Express router endpoints
│   │   └── server.js         # Backend entry point
│   ├── .env                  # Environment configurations (Port, JWT Secret)
│   └── package.json          # Node dependencies and scripts
│
└── frontend/                 # Static Frontend
    ├── css/                  # Styling sheets (Layout, components, responsive styles)
    ├── js/
    │   ├── components/       # Reusable UI components (Sidebar, Navbar, Modal, Toast)
    │   ├── pages/            # Page controllers (Dashboard, Patients, Doctors, Diseases, Settings)
    │   ├── utils/            # Helper files and validation logic
    │   ├── app.js            # Main application bootstrapper
    │   ├── data.js           # API communication layer
    │   └── router.js         # Client-side router
    └── index.html            # Main HTML wrapper
```

---

## 🚀 Getting Started

Follow the steps below to set up and run the project locally.

### 1. Prerequisites
Ensure you have **Node.js** (v18 or higher recommended) installed on your system.

### 2. Set Up & Start the Backend Server
Open your terminal and execute:

```bash
# Navigate to the backend directory
cd backend

# Install the required dependencies
npm install

# Start the server (Development mode with watch enabled)
node --watch src/server.js
# Or run: npm run dev
```

The backend server will successfully boot up on **`http://localhost:5000`**. It will automatically initialize a fresh `database.json` file inside the `src/data/` folder if it does not already exist.

### 3. Open the Frontend
Since the frontend is a pure static web app, you do not need to run npm commands for it.
* Simply open `frontend/index.html` using a local server extension (like **Live Server** in VS Code).
* Alternatively, you can double-click the `frontend/index.html` file to open it directly in your web browser.

---

## 🔑 Login Credentials

The system provides three pre-configured user roles, each with different dashboard accesses and features:

| Role / User | Email | Password | Allowed Access / Permissions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@meditrack.uz` | `admin123` | Full access. Manage doctors, patients, diseases, settings, and view all clinical stats. |
| **Doctor (Dr. Aliyev)** | `clinician@meditrack.uz` | `clinician123` | Access to patients and diseases. Manage assigned patients, add/edit diagnoses, write comments, view charts. |
| **Receptionist** | `reception@meditrack.uz` | `reception123` | Access to patients and doctors. Register new patients, view doctor directory and schedules. |

---

## 🌟 Key Features

* **Role-Based Access Control (RBAC)**: Secure pages and API endpoints dynamically based on JWT token roles (Admin, Clinician, Receptionist).
* **Dynamic Dashboard**: Responsive charts powered by Chart.js representing disease distributions, patient age brackets, and doctor workloads.
* **Unified Chronological Timeline (Chat Feed)**: A sleek, Telegram-style patient profile history combining initial complaints, clinical diagnoses, and timeline comments.
* **Interactive Modals**: Seamlessly create or edit doctors, patients, and diseases inside modal windows.
* **Dark Mode Support**: Aesthetic dark-mode switcher built with native CSS custom properties.
