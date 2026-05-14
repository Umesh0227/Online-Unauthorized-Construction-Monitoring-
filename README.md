<div align="center">

# 🛰️ GridWatch

### Government Infrastructure Monitoring System

*Satellite-based AI change detection for India's critical infrastructure*

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/Node.js-18+-green.svg)
![Python](https://img.shields.io/badge/Python-3.10+-blue.svg)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green.svg)
![React](https://img.shields.io/badge/React-19-61DAFB.svg)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Features](#features)
- [Tech Stack & Libraries](#tech-stack--libraries)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Local Setup Guide](#local-setup-guide)
- [Environment Variables](#environment-variables)
- [Default Credentials](#default-credentials)
- [API Reference](#api-reference)
- [AI Model](#ai-model)
- [Contributing](#contributing)

---

## Overview

GridWatch is a **restricted government monitoring system** that uses satellite imagery and AI-powered change detection to monitor infrastructure grid zones across India. Authorized government officials can log in, view live satellite data on an interactive map, run AI analysis on grid cells, and manage user accounts through an admin panel.

> ⚠️ **RESTRICTED SYSTEM** — For authorized government officials only. Unauthorized access is a criminal offence under the IT Act 2000.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        GridWatch System                      │
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │   Frontend   │    │   Backend    │    │  AI Service  │  │
│  │  React + Vite│◄──►│  Express.js  │◄──►│   Flask +    │  │
│  │  Port: 5173  │    │  Port: 5001  │    │  PyTorch     │  │
│  └──────────────┘    └──────┬───────┘    │  Port: 5050  │  │
│                             │            └──────────────┘  │
│                      ┌──────▼───────┐                      │
│                      │  MongoDB     │                      │
│                      │  Atlas Cloud │                      │
│                      └──────────────┘                      │
└─────────────────────────────────────────────────────────────┘
```

---

## Features

| Feature | Description |
|---|---|
| 🔐 **JWT Authentication** | Secure login with bcrypt-hashed passwords and 7-day JWT tokens |
| 👑 **Admin Panel** | Admin can create, deactivate, and delete officer accounts |
| 🛡️ **Role-Based Access** | Two roles: `admin` and `officer` with route-level guards |
| 🗺️ **Interactive Map** | 5×5 satellite grid overlay on Leaflet maps with live status colors |
| 📡 **AI Change Detection** | PyTorch model detects construction/deforestation changes between satellite images |
| 🌍 **Google Earth Engine** | Real satellite imagery fetched via GEE Python API |
| 📊 **Dashboard Analytics** | Live stats — total zones, safe zones, suspicious zones |
| 📂 **Image Uploads** | Historical before/after satellite image comparison |
| 🔴 **Real-time Alerts** | Blinking alert banner when suspicious activity is detected |

---

## Tech Stack & Libraries

### 🖥️ Frontend (`/frontend`)

| Library | Version | Purpose |
|---|---|---|
| **React** | 19.x | UI framework |
| **Vite** | 8.x | Dev server & bundler |
| **React Router DOM** | 7.x | Client-side routing & navigation |
| **Axios** | 1.x | HTTP requests to backend API |
| **React Leaflet** | 5.x | Interactive satellite map component |
| **Leaflet** | 1.9.x | Underlying map library |
| **Tailwind CSS** | 4.x | Utility CSS (supplemented by custom CSS vars) |

### ⚙️ Backend (`/backend`)

| Library | Version | Purpose |
|---|---|---|
| **Express.js** | 5.x | REST API server framework |
| **Mongoose** | 9.x | MongoDB ODM — models & queries |
| **bcryptjs** | 2.x | Password hashing |
| **jsonwebtoken** | 9.x | JWT creation & verification |
| **dotenv** | 17.x | Environment variable loading |
| **cors** | 2.x | Cross-origin request handling |
| **nodemon** | 3.x | Dev server auto-restart |
| **Axios** | 1.x | HTTP calls to AI microservice |

### 🤖 AI Model (`/ai-model`)

| Library | Version | Purpose |
|---|---|---|
| **Flask** | 3.x | Python microservice API server |
| **Flask-CORS** | 4.x | Cross-origin support for Flask |
| **PyTorch** | 2.x | Deep learning model inference |
| **OpenCV (cv2)** | 4.x | Image preprocessing & comparison |
| **NumPy** | 1.x | Array operations on image data |
| **Earth Engine (ee)** | 0.x | Google Earth Engine satellite imagery API |
| **Requests** | 2.x | HTTP image downloads |

### ☁️ Infrastructure

| Service | Purpose |
|---|---|
| **MongoDB Atlas** | Cloud database for images, users, grid data |
| **Google Earth Engine** | Satellite imagery source (requires GEE project) |

---

## Project Structure

```
gridwatch/
│
├── 📄 README.md
├── 📄 .gitignore
│
├── 🖥️ frontend/                  # React + Vite app
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.jsx              # App entry point
│       ├── App.jsx               # Router + AuthProvider wrapper
│       ├── index.css             # Premium dark design system
│       │
│       ├── context/
│       │   └── AuthContext.jsx   # Global JWT auth state
│       │
│       ├── components/
│       │   ├── Sidebar.jsx       # Navigation sidebar w/ role-based links
│       │   ├── Navbar.jsx        # Top bar — system status, user info
│       │   ├── PrivateRoute.jsx  # Redirect unauthenticated users
│       │   └── AdminRoute.jsx    # Redirect non-admin users
│       │
│       ├── layout/
│       │   └── MainLayout.jsx    # Sidebar + Navbar shell
│       │
│       └── pages/
│           ├── Login.jsx         # Cinematic login page
│           ├── Dashboard.jsx     # Stats + activity table
│           ├── MapPage.jsx       # Interactive satellite map
│           ├── Reports.jsx       # Reports view
│           ├── Uploads.jsx       # Image upload view
│           └── AdminPanel.jsx    # Officer management (admin only)
│
├── ⚙️ backend/                   # Express.js REST API
│   ├── server.js                 # Entry: DB connect + admin seed
│   ├── package.json
│   ├── .env.example              # ← copy to .env and fill in
│   └── src/
│       ├── app.js                # Express app + route registration
│       │
│       ├── models/
│       │   ├── User.js           # User schema (admin/officer)
│       │   └── Image.js          # Grid satellite image schema
│       │
│       ├── controllers/
│       │   ├── authController.js     # login, getMe
│       │   ├── adminController.js    # CRUD for officers
│       │   └── imageController.js    # Grid image save/fetch
│       │
│       ├── routes/
│       │   ├── authRoutes.js     # /api/auth/*
│       │   ├── adminRoutes.js    # /api/admin/*
│       │   └── imageRoutes.js    # /api/images/*
│       │
│       ├── middleware/
│       │   └── auth.js           # protect + adminOnly JWT guards
│       │
│       └── utils/
│           └── seedAdmin.js      # Seeds default admin on boot
│
└── 🤖 ai-model/                  # Flask + PyTorch microservice
    ├── app.py                    # Flask API server
    ├── scripts/
    │   └── interference.py       # PyTorch inference logic
    └── models/
        └── gridwatch_model_best.pth  # Trained model weights (not in repo — see below)
```

> **Note on model weights:** The `.pth` file is excluded from the repo due to size. Download it separately and place it at `ai-model/models/gridwatch_model_best.pth`.

---

## Prerequisites

Make sure the following are installed on your machine:

| Tool | Version | Download |
|---|---|---|
| **Node.js** | 18+ | https://nodejs.org |
| **npm** | 9+ | Included with Node |
| **Python** | 3.10+ | https://python.org |
| **pip** | latest | Included with Python |
| **Git** | any | https://git-scm.com |

You will also need:
- A **MongoDB Atlas** account and cluster (free tier works)
- A **Google Earth Engine** project (for live satellite imagery)
- The **model weights file** (`gridwatch_model_best.pth`) — get from project owner

---

## Local Setup Guide

### Step 1 — Clone the Repository

```bash
git clone https://github.com/<your-username>/gridwatch.git
cd gridwatch
```

---

### Step 2 — Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create your environment file
cp .env.example .env
```

Now open `backend/.env` and fill in your values (see [Environment Variables](#environment-variables)).

```bash
# Start the backend server (development mode with auto-reload)
npm run dev
```

✅ You should see:
```
MongoDB connected ✅
✅ Default admin account seeded: admin@gridwatch.gov.in
Server running on port 5001 🚀
```

---

### Step 3 — Frontend Setup

Open a **new terminal tab**:

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

✅ You should see:
```
VITE v8.x  ready in Xms
➜  Local:   http://localhost:5173/
```

---

### Step 4 — AI Model Setup (Optional)

The AI microservice is required for satellite image analysis. Skip this step if you only want to test the auth/dashboard flow.

Open another terminal tab:

```bash
cd ai-model

# Create a Python virtual environment
python3 -m venv .venv
source .venv/bin/activate      # On Windows: .venv\Scripts\activate

# Install Python dependencies
pip install flask flask-cors torch torchvision opencv-python numpy requests earthengine-api

# Place the model weights file
# → ai-model/models/gridwatch_model_best.pth
# (get this file from the project owner)

# Authenticate with Google Earth Engine (first time only)
earthengine authenticate

# Start the AI microservice
python app.py
```

✅ You should see:
```
 * Running on http://0.0.0.0:5050
```

---

### Step 5 — Open the App

Go to **http://localhost:5173** in your browser.

Log in with the default admin credentials (see below) and you're in. 🎉

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

```env
# Server port
PORT=5001

# MongoDB Atlas connection string
# Get from: MongoDB Atlas → Connect → Drivers
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?appName=GridWatch

# JWT signing secret — use a long random string (min 32 chars)
JWT_SECRET=replace_with_a_strong_random_secret
```

> 🔐 **Never commit your real `.env` file.** It is already excluded by `.gitignore`.

---

## Default Credentials

When the backend starts for the first time, it automatically creates an admin account:

| Field | Value |
|---|---|
| **Email** | `admin@gridwatch.gov.in` |
| **Password** | `Admin@2026` |
| **Role** | Admin |
| **Employee ID** | `GW-ADMIN-001` |

> ⚠️ Change the admin password after your first login via the Admin Panel.

### Creating Officer Accounts

1. Log in as admin
2. Click **User Management** in the sidebar (Administration section)
3. Click **Create Officer Account**
4. Fill in name, email, department, employee ID, temporary password
5. The officer can now log in at `/login`

---

## API Reference

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Login — returns JWT token + user |
| `GET` | `/api/auth/me` | Protected | Get current logged-in user |

**Login request body:**
```json
{
  "email": "admin@gridwatch.gov.in",
  "password": "Admin@2026"
}
```

**Login response:**
```json
{
  "token": "<jwt>",
  "user": {
    "id": "...",
    "name": "System Administrator",
    "email": "admin@gridwatch.gov.in",
    "role": "admin",
    "department": "Ministry of Infrastructure",
    "employeeId": "GW-ADMIN-001"
  }
}
```

---

### Admin — Officer Management

> All routes require `Authorization: Bearer <token>` header and admin role.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/users` | List all officers |
| `POST` | `/api/admin/users` | Create new officer |
| `DELETE` | `/api/admin/users/:id` | Delete officer |
| `PATCH` | `/api/admin/users/:id/toggle` | Toggle active/inactive |

---

### Grid Images

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/images` | Get latest image for each grid |
| `GET` | `/api/images/stats` | Get total/safe/suspicious counts |
| `GET` | `/api/images/:gridId` | Get image data for a specific grid |
| `GET` | `/api/images/history/:gridId` | Get full scan history for a grid |
| `POST` | `/api/images/save` | Trigger AI analysis for a grid cell |

---

## AI Model

The AI microservice runs on **Flask (port 5050)** and uses a custom-trained **PyTorch change-detection model** to compare satellite imagery across time periods.

### How it works

1. Backend calls `POST http://localhost:5050/analyze` with `lat` and `lng`
2. AI service fetches **two satellite images** from Google Earth Engine:
   - **T1 (Before):** 2020 baseline
   - **T2 (After):** 2023 current
3. Images are passed through the PyTorch model
4. Returns: `status`, `confidence`, `changeType`, bounding box, image URLs

### Inference pipeline

```
GEE (lat/lng) → T1 image (2020) ─┐
                                   ├─► PyTorch Model ─► confidence + bbox
GEE (lat/lng) → T2 image (2023) ─┘
```

---

## Contributing

This is a restricted government project. Only authorized team members should contribute.

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Make your changes, then commit
git add .
git commit -m "feat: describe your change clearly"

# Push and open a PR
git push origin feature/your-feature-name
```

---

<div align="center">

Built for the **Government of India** — Infrastructure Monitoring Division  
*GridWatch © 2026 — All rights reserved*

</div>
