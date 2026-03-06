# 🧬 MediPredict — AI-Based Disease Prediction System

> **Disclaimer:** This application is for **educational purposes only** and is **not** a substitute for professional medical advice, diagnosis, or treatment.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Setup](#local-setup)
  - [Prerequisites](#prerequisites)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Deploy Backend on Render](#deploy-backend-on-render)
- [Deploy Frontend on Vercel / Netlify](#deploy-frontend-on-vercel--netlify)
- [Default Credentials](#default-credentials)

---

## Overview

MediPredict is a full-stack AI healthcare application that predicts disease risk using machine learning models trained on clinical datasets. Users receive instant risk assessments, AI-generated explanations, personalised precautions, and can locate nearby hospitals.

---

## Features

| Feature | Description |
|---|---|
| 🔐 JWT Authentication | Register / Login with role-based access (Patient, Admin) |
| 🩸 Diabetes Predictor | RandomForestClassifier — PIMA Indians dataset |
| ❤️ Heart Disease Predictor | GradientBoostingClassifier — UCI Heart dataset |
| 🔬 Breast Cancer Predictor | SVM — Wisconsin Breast Cancer dataset |
| 🧠 AI Explanations | Feature importance breakdown for every prediction |
| 🛡️ Precautions Panel | Risk-level-aware medical precautions |
| 📊 Patient Dashboard | Charts, history, stats (Recharts) |
| 🩺 Symptom Checker | Keyword-based analysis across 8 diseases |
| 🏥 Hospital Finder | Nearby hospitals via OpenStreetMap (no API key) |
| 👤 Admin Panel | View all users, predictions, and system stats |
| 📄 PDF Download | Download prediction report as PDF |
| 🌙 Dark Mode UI | Full dark-theme Tailwind CSS design |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS v3 + Recharts |
| Backend | Python 3.11 + Flask 2.3 |
| Machine Learning | Scikit-learn + Pandas + NumPy + Joblib |
| Database | MongoDB (via PyMongo) |
| Auth | JWT (PyJWT) + Werkzeug password hashing |
| Hospital API | OpenStreetMap Overpass API (free, no key needed) |

---

## Project Structure

```
dieasepredict/
├── backend/
│   ├── app.py                  # Main Flask app (blueprints)
│   ├── config.py               # Configuration & env vars
│   ├── train_models.py         # ML model training script
│   ├── requirements.txt
│   ├── models/                 # Saved .pkl model files
│   ├── routes/
│   │   ├── auth.py             # /api/auth/*
│   │   ├── predict.py          # /api/predict/*
│   │   ├── history.py          # /api/predictions/*
│   │   ├── admin.py            # /api/admin/*
│   │   ├── symptoms.py         # /api/symptoms/*
│   │   └── hospitals.py        # /api/hospitals/*
│   ├── middleware/
│   │   └── auth.py             # JWT decorators
│   └── utils/
│       ├── db.py               # MongoDB connection
│       └── explainer.py        # Feature importance explainer
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── App.jsx             # Routes
        ├── index.css           # Tailwind + global styles
        ├── config.js           # Disease field definitions
        ├── context/
        │   └── AuthContext.jsx
        ├── services/
        │   └── api.js          # Axios service layer
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── AppLayout.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── Landing.jsx
            ├── Login.jsx
            ├── Dashboard.jsx
            ├── Predict.jsx
            ├── History.jsx
            ├── SymptomChecker.jsx
            ├── Hospitals.jsx
            └── Admin.jsx
```

---

## Local Setup

### Prerequisites

- **Python** 3.9 or higher
- **Node.js** 18 or higher + npm
- **MongoDB** running locally on port `27017`
  - Download: https://www.mongodb.com/try/download/community
  - Or use a free **MongoDB Atlas** cluster (see [Environment Variables](#environment-variables))

---

### Backend Setup

```bash
# 1. Navigate to backend folder
cd backend

# 2. (Optional) Create a virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

# 3. Install dependencies
pip install -r requirements.txt

# 4. Train ML models (only needed once)
python train_models.py

# 5. Start the Flask server
python app.py
```

Backend runs at → **http://localhost:5000**

---

### Frontend Setup

```bash
# 1. Navigate to frontend folder
cd frontend

# 2. Install dependencies
npm install

# 3. Start the Vite dev server
npm run dev
```

Frontend runs at → **http://localhost:5173**

---

## Environment Variables

Create a `.env` file inside the `backend/` folder:

```env
# Flask secret key — change this in production!
SECRET_KEY=your-super-secret-key-here

# MongoDB connection string
# Local:
MONGODB_URI=mongodb://localhost:27017/
# Atlas (cloud):
# MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/?retryWrites=true&w=majority

# Database name
MONGODB_DB=medipredict

# JWT token expiry (hours)
JWT_EXPIRY_HRS=24

# Admin registration secret code
ADMIN_SECRET=admin123
```

> 💡 For the **frontend**, update `src/services/api.js` → change `baseURL` to your deployed backend URL before building.

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get current user info |

### Predictions *(JWT required)*
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/predict/diabetes` | Diabetes prediction |
| POST | `/api/predict/heart` | Heart disease prediction |
| POST | `/api/predict/cancer` | Breast cancer prediction |

### History *(JWT required)*
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/predictions/history` | User's prediction history |
| GET | `/api/predictions/stats` | Dashboard stats |

### Other
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/symptoms/check` | AI symptom checker |
| GET | `/api/hospitals/nearby?lat=&lon=` | Find nearby hospitals |
| GET | `/api/admin/users` | All users *(admin only)* |
| GET | `/api/admin/predictions` | All predictions *(admin only)* |
| GET | `/api/admin/stats` | System-wide stats *(admin only)* |

---

## Deploy Backend on Render

[Render](https://render.com) offers a **free tier** for Flask web services. Follow these steps:

### Step 1 — Create a `render.yaml` (optional but recommended)

Create `backend/render.yaml`:

```yaml
services:
  - type: web
    name: medipredict-api
    env: python
    buildCommand: pip install -r requirements.txt
    startCommand: gunicorn app:app --bind 0.0.0.0:$PORT
    envVars:
      - key: SECRET_KEY
        generateValue: true
      - key: MONGODB_URI
        sync: false          # set manually in Render dashboard
      - key: MONGODB_DB
        value: medipredict
      - key: ADMIN_SECRET
        sync: false
```

### Step 2 — Add Gunicorn to requirements.txt

```bash
echo "gunicorn==21.2.0" >> backend/requirements.txt
```

Or manually add `gunicorn==21.2.0` to `backend/requirements.txt`.

### Step 3 — Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — MediPredict"
git remote add origin https://github.com/YOUR_USERNAME/medipredict.git
git push -u origin main
```

### Step 4 — Create Web Service on Render

1. Go to **https://render.com** → Sign up / Log in
2. Click **"New +"** → **"Web Service"**
3. Connect your **GitHub** account and select the `medipredict` repository
4. Fill in the settings:

   | Setting | Value |
   |---|---|
   | **Name** | `medipredict-api` |
   | **Region** | Choose closest to you |
   | **Branch** | `main` |
   | **Root Directory** | `backend` |
   | **Runtime** | `Python 3` |
   | **Build Command** | `pip install -r requirements.txt` |
   | **Start Command** | `gunicorn app:app --bind 0.0.0.0:$PORT` |
   | **Instance Type** | `Free` |

5. Under **"Environment Variables"**, add:

   | Key | Value |
   |---|---|
   | `SECRET_KEY` | *(click Generate)* |
   | `MONGODB_URI` | *(your MongoDB Atlas URI)* |
   | `MONGODB_DB` | `medipredict` |
   | `ADMIN_SECRET` | *(your chosen admin password)* |

6. Click **"Create Web Service"** → Render will build and deploy automatically.

> ⚠️ **Free tier caveat:** Render free services spin down after 15 minutes of inactivity and take ~30 seconds to wake up on the next request. For production use, upgrade to a paid instance.

### Step 5 — Get your backend URL

After deployment, Render gives you a URL like:
```
https://medipredict-api.onrender.com
```

### Step 6 — Update the Frontend API URL

In `frontend/src/services/api.js`, change:
```js
// Before (local dev)
const API = axios.create({ baseURL: "http://localhost:5000/api" });

// After (production)
const API = axios.create({ baseURL: "https://medipredict-api.onrender.com/api" });
```

Or use a `.env` file in the frontend:

```env
# frontend/.env
VITE_API_BASE=https://medipredict-api.onrender.com/api
```

And update `api.js`:
```js
const API = axios.create({ baseURL: import.meta.env.VITE_API_BASE || "http://localhost:5000/api" });
```

### Step 7 — Deploy Frontend on Vercel / Netlify

**Vercel (recommended):**
```bash
cd frontend
npm run build        # creates dist/ folder
npx vercel --prod    # deploy to Vercel
```

Or connect GitHub repo to [vercel.com](https://vercel.com) and set:
- **Framework**: Vite
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

---

## Default Credentials

### 👤 Patient Account
Register on the app with any email + password. No special code needed.

---

### 🔐 Admin Account

To create an **Admin** account, use the following during registration:

| Field | Value |
|---|---|
| **Name** | Any name (e.g. `Admin User`) |
| **Email** | Any email (e.g. `admin@medipredict.com`) |
| **Password** | Any password ≥ 6 chars (e.g. `admin123456`) |
| **Admin Code** | `admin123` |

> The **Admin Code** is the secret that grants admin role.
> Default value is **`admin123`** — change it by setting the `ADMIN_SECRET` environment variable.

**Step-by-step to create the admin account:**
1. Open the app → click **"Get Started"**
2. Switch to the **"Create Account"** tab
3. Fill in Name, Email, Password
4. In the **"Admin Code"** field, type: `admin123`
5. Click **"Create Account"**
6. You will be logged in as **Admin** and see the **Admin Panel** link in the sidebar

---

### 🧪 Quick Test Credentials (for local development)

| Role | Email | Password | Admin Code |
|---|---|---|---|
| **Patient** | `patient@test.com` | `test123456` | *(leave blank)* |
| **Admin** | `admin@test.com` | `admin123456` | `admin123` |

> These are just suggested credentials — register them yourself on first run.

---

## MongoDB Atlas Setup (for cloud deployment)

1. Go to **https://cloud.mongodb.com** → Create free account
2. Create a **Free Cluster** (M0 tier)
3. Under **Database Access** → Add a database user with a password
4. Under **Network Access** → Add IP `0.0.0.0/0` (allow all — for Render)
5. Click **Connect** → **Drivers** → Copy the connection string:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. Paste this as `MONGODB_URI` in your Render environment variables.

---

## License

MIT License — free to use, modify, and distribute.

---

*Built with ❤️ using Flask, React, Scikit-learn, MongoDB, and Tailwind CSS.*
