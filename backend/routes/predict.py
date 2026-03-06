"""
Prediction routes — save results to MongoDB.
POST /api/predict/diabetes
POST /api/predict/heart
POST /api/predict/cancer
"""

import os
import pandas as pd
import joblib
from datetime import datetime, timezone
from flask import Blueprint, request, jsonify, g

from middleware.auth import token_required
from utils.db import get_db
from utils.explainer import explain

predict_bp = Blueprint("predict", __name__)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "..", "models")

# ── Lazy model cache ─────────────────────────────────────────────────
_cache = {}

def _get(name: str):
    if name not in _cache:
        _cache[name] = (
            joblib.load(os.path.join(MODEL_DIR, f"{name}_model.pkl")),
            joblib.load(os.path.join(MODEL_DIR, f"{name}_scaler.pkl")),
        )
    return _cache[name]


def _risk(p: float) -> str:
    return "High" if p > 0.7 else "Medium" if p > 0.4 else "Low"


def _save(user_id, disease, inputs, result_payload):
    db = get_db()
    if db is None:
        return
    db.predictions.insert_one({
        "user_id":    user_id,
        "disease":    disease,
        "inputs":     inputs,
        "result":     result_payload,
        "created_at": datetime.now(timezone.utc).isoformat(),
    })


# ══════════════════════════════════════════════════════════════════
# Diabetes
# ══════════════════════════════════════════════════════════════════
DIABETES_COLS = [
    "Pregnancies", "Glucose", "BloodPressure", "SkinThickness",
    "Insulin", "BMI", "DiabetesPedigreeFunction", "Age",
]

@predict_bp.route("/diabetes", methods=["POST"])
@token_required
def diabetes():
    data    = request.get_json() or {}
    missing = [c for c in DIABETES_COLS if c not in data]
    if missing:
        return jsonify({"error": f"Missing: {missing}"}), 400

    vals    = [float(data[c]) for c in DIABETES_COLS]
    df      = pd.DataFrame([vals], columns=DIABETES_COLS)
    model, scaler = _get("diabetes")
    df_s    = pd.DataFrame(scaler.transform(df), columns=DIABETES_COLS)
    pred    = int(model.predict(df_s)[0])
    prob    = float(model.predict_proba(df_s)[0][1])
    risk    = _risk(prob)
    expl    = explain(model, DIABETES_COLS, vals)

    payload = {
        "disease":      "Diabetes",
        "prediction":   pred,
        "result":       "Positive" if pred == 1 else "Negative",
        "probability":  round(prob * 100, 2),
        "risk_level":   risk,
        "message":      _dmsg(pred, risk),
        "precautions":  _dprec(pred, risk),
        "explanations": expl,
    }
    _save(g.user_id, "Diabetes", data, payload)
    return jsonify(payload)


# ══════════════════════════════════════════════════════════════════
# Heart
# ══════════════════════════════════════════════════════════════════
HEART_COLS = [
    "age","sex","cp","trestbps","chol","fbs","restecg",
    "thalach","exang","oldpeak","slope","ca","thal",
]

@predict_bp.route("/heart", methods=["POST"])
@token_required
def heart():
    data    = request.get_json() or {}
    missing = [c for c in HEART_COLS if c not in data]
    if missing:
        return jsonify({"error": f"Missing: {missing}"}), 400

    vals    = [float(data[c]) for c in HEART_COLS]
    df      = pd.DataFrame([vals], columns=HEART_COLS)
    model, scaler = _get("heart")
    df_s    = pd.DataFrame(scaler.transform(df), columns=HEART_COLS)
    pred    = int(model.predict(df_s)[0])
    prob    = float(model.predict_proba(df_s)[0][1])
    risk    = _risk(prob)
    expl    = explain(model, HEART_COLS, vals)

    payload = {
        "disease":      "Heart Disease",
        "prediction":   pred,
        "result":       "Positive" if pred == 1 else "Negative",
        "probability":  round(prob * 100, 2),
        "risk_level":   risk,
        "message":      _hmsg(pred, risk),
        "precautions":  _hprec(pred, risk),
        "explanations": expl,
    }
    _save(g.user_id, "Heart Disease", data, payload)
    return jsonify(payload)


# ══════════════════════════════════════════════════════════════════
# Cancer
# ══════════════════════════════════════════════════════════════════
@predict_bp.route("/cancer", methods=["POST"])
@token_required
def cancer():
    data         = request.get_json() or {}
    feature_names = joblib.load(os.path.join(MODEL_DIR, "cancer_features.pkl"))
    missing = [f for f in feature_names if f not in data]
    if missing:
        return jsonify({"error": f"Missing: {missing}"}), 400

    vals    = [float(data[f]) for f in feature_names]
    df      = pd.DataFrame([vals], columns=feature_names)
    model, scaler = _get("cancer")
    df_s    = pd.DataFrame(scaler.transform(df), columns=feature_names)
    pred    = int(model.predict(df_s)[0])
    prob    = float(model.predict_proba(df_s)[0][1])
    risk    = _risk(prob)
    expl    = explain(model, feature_names, vals)

    payload = {
        "disease":      "Breast Cancer",
        "prediction":   pred,
        "result":       "Malignant" if pred == 1 else "Benign",
        "probability":  round(prob * 100, 2),
        "risk_level":   risk,
        "message":      _cmsg(pred, risk),
        "precautions":  _cprec(pred, risk),
        "explanations": expl,
    }
    _save(g.user_id, "Breast Cancer", data, payload)
    return jsonify(payload)


# ══════════════════════════════════════════════════════════════════
# Health check (no auth)
# ══════════════════════════════════════════════════════════════════
@predict_bp.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


# ══════════════════════════════════════════════════════════════════
# Messages & Precautions helpers
# ══════════════════════════════════════════════════════════════════
def _dmsg(p, r):
    if p == 1:
        return "High likelihood of diabetes detected. Immediate medical consultation advised." if r == "High" else "Moderate diabetes indicators detected. Consult a healthcare professional."
    return "No significant diabetes indicators. Maintain a healthy lifestyle."

def _hmsg(p, r):
    if p == 1:
        return "High cardiac risk detected. Seek immediate medical attention." if r == "High" else "Moderate cardiac risk. Schedule a cardiologist appointment soon."
    return "No significant heart disease indicators. Keep up cardiovascular health."

def _cmsg(p, r):
    if p == 1:
        return "High probability of malignant tissue. Urgent oncologist consultation recommended." if r == "High" else "Moderate malignancy probability. Follow up with an oncologist."
    return "Result suggests benign tissue. Continue routine screenings."


def _dprec(p, r):
    if p == 1:
        if r == "High":
            return [{"icon":"🏥","text":"Book an endocrinologist appointment immediately"},{"icon":"🩸","text":"Monitor fasting & post-meal blood glucose daily"},{"icon":"💊","text":"Follow doctor-prescribed medication/insulin regimen"},{"icon":"🥗","text":"Adopt strict low-glycaemic diet, eliminate refined sugars"},{"icon":"🚶","text":"30 minutes moderate exercise (walking, swimming) daily"},{"icon":"⚖️","text":"Work towards healthy BMI (18.5 – 24.9)"},{"icon":"💧","text":"Drink 8-10 glasses of water daily, avoid sugary beverages"},{"icon":"🧪","text":"Get HbA1c tested every 3 months"},{"icon":"👁️","text":"Annual eye, kidney, and foot exams for diabetic complications"}]
        return [{"icon":"🏥","text":"Schedule a diabetes screening (fasting glucose + HbA1c) within 2 weeks"},{"icon":"🥗","text":"Reduce refined carbs, increase fibre intake"},{"icon":"🚶","text":"Target 150 minutes of moderate exercise per week"},{"icon":"⚖️","text":"Reduce body weight by 5-10% if overweight"},{"icon":"💧","text":"Replace sugary drinks with water or unsweetened teas"},{"icon":"😴","text":"Ensure 7-8 hours of quality sleep nightly"},{"icon":"🧘","text":"Practice stress-reduction techniques (meditation, yoga)"}]
    return [{"icon":"✅","text":"Great result! Maintain a balanced diet with whole foods"},{"icon":"🏃","text":"Keep exercising regularly — at least 150 min/week"},{"icon":"🩺","text":"Annual fasting glucose check, especially with family history"},{"icon":"⚖️","text":"Maintain healthy weight — obesity is the biggest modifiable risk factor"},{"icon":"💧","text":"Limit alcohol and avoid sugary drinks"},{"icon":"😴","text":"Prioritise quality sleep and stress management"}]


def _hprec(p, r):
    if p == 1:
        if r == "High":
            return [{"icon":"🏥","text":"Seek immediate cardiologist consultation"},{"icon":"💓","text":"Request ECG, stress test, echocardiogram if advised"},{"icon":"💊","text":"Take prescribed medications (statins, beta-blockers, aspirin)"},{"icon":"🚭","text":"Stop smoking immediately — doubles heart attack risk"},{"icon":"🥗","text":"Low-sodium, low-saturated-fat diet (Mediterranean/DASH)"},{"icon":"🏋️","text":"Avoid strenuous exercise until cardiologist clears you"},{"icon":"🩺","text":"Monitor BP and cholesterol weekly; keep BP below 130/80 mmHg"},{"icon":"🍷","text":"Eliminate alcohol or limit to ≤1 drink/day"},{"icon":"😰","text":"Know warning signs: chest pain, jaw/arm pain — call emergency immediately"}]
        return [{"icon":"🏥","text":"Cardiology check-up within 2 weeks"},{"icon":"🥗","text":"Heart-healthy diet — omega-3 fatty acids, reduce saturated fats"},{"icon":"🚭","text":"Quit smoking and avoid second-hand smoke"},{"icon":"🩺","text":"Monitor blood pressure and cholesterol monthly"},{"icon":"🏃","text":"30 min aerobic exercise, 5 days/week"},{"icon":"⚖️","text":"Even 5% weight loss significantly improves cardiac markers"},{"icon":"🧘","text":"Reduce stress with mindfulness — a major cardiac trigger"}]
    return [{"icon":"✅","text":"Good result! Maintain regular aerobic exercise (150 min/week)"},{"icon":"🥗","text":"Follow Mediterranean-style diet"},{"icon":"🩺","text":"Annual BP, cholesterol, and glucose check-ups"},{"icon":"🚭","text":"Avoid smoking and limit alcohol"},{"icon":"⚖️","text":"Maintain healthy weight and waist circumference"},{"icon":"😴","text":"Get 7-9 hours of sleep and manage stress proactively"}]


def _cprec(p, r):
    if p == 1:
        if r == "High":
            return [{"icon":"🏥","text":"Urgently consult an oncologist or breast specialist"},{"icon":"🔬","text":"Request core-needle biopsy to confirm malignancy"},{"icon":"📸","text":"Schedule bilateral mammography and breast MRI"},{"icon":"🧬","text":"Ask about BRCA1/BRCA2 genomic testing"},{"icon":"💊","text":"Discuss treatment: surgery, chemotherapy, radiation, hormone therapy"},{"icon":"👨‍👩‍👧","text":"Inform female family members to increase screening frequency"},{"icon":"🥗","text":"Anti-inflammatory diet: cruciferous vegetables, antioxidants"},{"icon":"🤝","text":"Seek psychological support or join a cancer support group"}]
        return [{"icon":"🏥","text":"Immediate follow-up with an oncologist"},{"icon":"📸","text":"Request diagnostic mammography and breast ultrasound"},{"icon":"🔬","text":"A biopsy may be recommended — do not postpone"},{"icon":"🧬","text":"Discuss BRCA testing if you have family history"},{"icon":"🥗","text":"Limit alcohol, avoid smoking, maintain healthy weight"},{"icon":"🤸","text":"Regular physical activity reduces breast cancer recurrence risk"}]
    return [{"icon":"✅","text":"Result suggests benign tissue — continue annual mammograms"},{"icon":"🤲","text":"Monthly breast self-examinations; report any new changes"},{"icon":"🏥","text":"Attend all scheduled follow-up appointments"},{"icon":"🥗","text":"High-fibre diet rich in fruits and vegetables"},{"icon":"🏃","text":"Exercise regularly — lowers breast cancer risk"},{"icon":"💊","text":"Discuss hormone therapy risks if post-menopausal"},{"icon":"🧬","text":"Consider genetic counselling if family history of cancer"}]
