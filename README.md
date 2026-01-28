Perfect — here’s a **clean, hackathon-ready README.md** tailored exactly to **your current working state**, **local testing on Windows / VS Code**, **PowerShell**, **no API versioning**, **complaints public**, **electricity microservice only**.

You can **copy-paste this directly** as `README.md`.

---

# ⚡ Electricity Service – SUVIDHA (Local Setup & Testing)

This repository contains the **Electricity Microservice** for the SUVIDHA system.
It handles **electricity connections, bills, and citizen complaints** and is designed to run **locally for hackathon demos and evaluation**.

---

## 📌 Features Implemented

* ✅ Health check
* ✅ Fetch electricity connection details
* ✅ View current electricity bill
* ✅ Register electricity complaints (public / kiosk-friendly)
* ✅ PostgreSQL integration
* ✅ Input validation
* ✅ Modular MVC structure
* ✅ Local testing via PowerShell / VS Code terminal

---

## 🧱 Tech Stack

* **Node.js** (v18+)
* **Express.js**
* **PostgreSQL**
* **JWT** (optional – currently disabled for complaints)
* **Joi** (validation)
* **nodemon** (development)

---

## 📂 Project Structure

```
electricity-services/
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   ├── services/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   └── server.js
├── database/
│   ├── schema.sql
│   ├── setup.js
│   └── seed.js
├── tests/
├── .env
├── .env.example
├── package.json
└── README.md
```

---

## ⚙️ Environment Configuration

Create a `.env` file in the root:

```env
PORT=3001
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=suvidha_db
DB_USER=postgres
DB_PASSWORD=postgres

JWT_SECRET=suvidha_secret_key_2026
```

---

## 🗄️ Database Setup (PostgreSQL)

### 1️⃣ Ensure PostgreSQL is running

```powershell
psql --version
```

If installed but not running, start it from **Services** or **pgAdmin**.

---

### 2️⃣ Create Database

```sql
CREATE DATABASE suvidha_db;
```

---

### 3️⃣ Create Tables

```bash
npm run setup-db
```

---

### 4️⃣ Seed Sample Data

```bash
npm run seed-db
```

This inserts:

* Sample users
* Electricity connections
* Bills
* Complaints

---

## 🚀 Start the Service

```bash
npm run dev
```

### Expected Output

```
🚀 ELECTRICITY SERVICE STARTED
📍 Port: 3001
📍 Base URL: http://localhost:3001/api/electricity
```

---

## 🧪 Local Testing (PowerShell / VS Code Terminal)

> ⚠️ **Use `Invoke-RestMethod` in PowerShell (recommended)**
> `curl` behaves differently on Windows.

---

### ✅ 1. Health Check

```powershell
Invoke-RestMethod http://localhost:3001/api/electricity/health
```

**Expected Response**

```json
{
  "success": true,
  "message": "Electricity Service is running"
}
```

---

### ✅ 2. Get Connection Details

```powershell
Invoke-RestMethod `
  -Method GET `
  -Uri http://localhost:3001/api/electricity/connections/ELC2026001
```

---

### ✅ 3. Get Current Bill

```powershell
Invoke-RestMethod `
  -Method GET `
  -Uri http://localhost:3001/api/electricity/bills/connection/ELC2026001/current
```

---

### ✅ 4. Register Complaint (PUBLIC – No Auth)

```powershell
Invoke-RestMethod `
  -Method POST `
  -Uri http://localhost:3001/api/electricity/complaints `
  -ContentType "application/json" `
  -Body (@{
    connectionId = "ELC2026001"
    category     = "power_outage"
    description  = "No power since morning"
  } | ConvertTo-Json)
```

**Expected Response**

```json
{
  "success": true,
  "message": "Complaint registered successfully"
}
```

---

## 🔓 Authentication Notes

* Complaint registration is **public** (kiosk-friendly)
* Other routes can be secured later via JWT
* Authentication middleware is already implemented and reusable

---

## ❗ Common Issues & Fixes

### ❌ PostgreSQL password not showing

✔ Password input is **hidden by design** — type and press Enter.

---

### ❌ JSON parse errors

✔ Use `Invoke-RestMethod` with `ConvertTo-Json`
✔ Do **not** manually escape quotes

---

### ❌ `argument handler must be a function`

✔ Happens when a controller method does not exist
✔ Ensure route handlers match controller exports

---


## 🏁 Hackathon Notes

* Designed for **local demo**
* Citizen-friendly (no login required for complaints)
* Clean microservice boundaries
* Ready to integrate with API Gateway later

---

## ✅ Status

✔ Local deployment working
✔ Database connected
✔ Routes tested
✔ Complaint flow functional

