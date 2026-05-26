# 💻 DeskFlow — Support Ticket Triage Board

DeskFlow is a premium, high-performance **MERN-Stack Support Ticket Triage Board** designed to monitor, track, and process customer support requests. Featuring dynamic SLA breach calculations, interactive drag-and-drop state transitions, and a sleek modern UI with glassmorphism design accents.

---

## ✨ Features

- **📊 Control Room Triage Dashboard:** Monitor status counts, priority levels, and SLA breach volumes at a glance.
- **🛹 Interactive Triage Board:** Move tickets seamlessly through standard workflow columns: `Open` ➡️ `In Progress` ➡️ `Resolved` ➡️ `Closed`.
- **⏱️ Real-time SLA Calculations:** Computes ticket age and breaches dynamically based on priority levels (Urgent: 1h, High: 4h, Medium: 24h, Low: 72h).
- **🛡️ High-Fidelity Input Validator:** Safe validation of ticket formats, email validations, and workflow transitions.
- **⚡ Dynamic Database Resiliency (Safe-Fallback):** A custom self-healing database proxy layer. Attempts to connect to cloud **MongoDB Atlas**; if offline or unconfigured, it transparently hot-swaps to a local persistent database (`tickets.json`) so the application never crashes.
- **💫 Modern Glassmorphism UI:** Harmonic dark-mode tailored color palettes, subtle glowing micro-animations, and Inter typography.

---

## 🛠️ Technology Stack

- **Frontend:** React, Vanilla CSS, Vite, Lucide-React, Axios.
- **Backend:** Node.js, Express, Mongoose, Express-Validator, Dotenv.
- **Database:** MongoDB Atlas (Cloud) / Local JSON Persistence Fallback.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18.0.0 or later)

### 2. Database & Environment Configuration
In the **`backend/`** directory, create a `.env` file containing:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster1.qqkpjyq.mongodb.net/deskflow?appName=Cluster1
CLIENT_URL=http://localhost:5173
```
*(Replace `<username>` and `<password>` with your MongoDB Atlas database user credentials).*

In the **`frontend/`** directory, create a `.env` file containing:
```env
VITE_API_URL=http://localhost:5000
```

### 3. Setup and Run Backend
```bash
cd backend
npm install
npm run dev
```

### 4. Setup and Run Frontend
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to access the control room.

---

## 📐 Business Logic & SLA Metrics

| Priority | SLA Limit | Target Use Case |
| :--- | :--- | :--- |
| 🔴 **Urgent** | 1 Hour (60m) | Core service outages, security exploits. |
| 🟡 **High** | 4 Hours (240m) | Major functional blocks broken. |
| 🔵 **Medium** | 24 Hours (1440m) | Minor blockages, general inquiries. |
| 🟢 **Low** | 72 Hours (4320m) | Minor layout bugs, design tweaks. |

---

## 🔒 Security & Best Practices
- **No Credentials Leaks:** All `.env` files and local database backups (`tickets.json`) are secured via `.gitignore`.
- **CORS Configured:** Backend CORS matches your active local development ports dynamically.
- **Unified Error Payload:** Input validation errors gracefully render user-friendly, singular JSON error messages.
