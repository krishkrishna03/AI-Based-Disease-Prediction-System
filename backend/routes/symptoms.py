"""
AI Symptom Checker
POST /api/symptoms/check   → {symptoms: "fever, headache, fatigue"}
"""

import re
from flask import Blueprint, request, jsonify

symptoms_bp = Blueprint("symptoms", __name__)

# Symptom → disease scoring map
DISEASE_SYMPTOMS = {
    "Diabetes": {
        "tags": ["frequent urination","excessive thirst","weight loss","fatigue",
                 "blurred vision","slow healing","hunger","tingling","nausea",
                 "glucose","sugar","urination","thirst"],
        "base": 0.05,
    },
    "Heart Disease": {
        "tags": ["chest pain","shortness of breath","palpitations","dizziness",
                 "swelling","fatigue","irregular heartbeat","jaw pain","arm pain",
                 "heart","angina","breathless","pressure"],
        "base": 0.05,
    },
    "Breast Cancer": {
        "tags": ["breast lump","nipple discharge","skin changes","breast pain",
                 "swelling","lump","mass","discharge","dimpling"],
        "base": 0.03,
    },
    "Hypertension": {
        "tags": ["headache","dizziness","nosebleed","shortness of breath",
                 "chest pain","visual changes","high blood pressure","blurry","nose bleed"],
        "base": 0.05,
    },
    "Pneumonia": {
        "tags": ["fever","cough","chest pain","shortness of breath","fatigue",
                 "chills","phlegm","mucus","cold","wet cough","breathless"],
        "base": 0.05,
    },
    "Influenza (Flu)": {
        "tags": ["fever","headache","fatigue","muscle pain","sore throat","runny nose",
                 "chills","body ache","flu","influenza"],
        "base": 0.05,
    },
    "Anemia": {
        "tags": ["fatigue","weakness","pale skin","shortness of breath","dizziness",
                 "cold hands","cold feet","brittle nails","headache","pallor"],
        "base": 0.04,
    },
    "Thyroid Disorder": {
        "tags": ["weight gain","weight loss","fatigue","hair loss","cold intolerance",
                 "heat intolerance","palpitations","mood changes","thyroid","metabolism"],
        "base": 0.03,
    },
}


@symptoms_bp.route("/check", methods=["POST"])
def check():
    data     = request.get_json() or {}
    raw      = (data.get("symptoms") or "").lower()
    if not raw.strip():
        return jsonify({"error": "symptoms field is required"}), 400

    # Tokenise input
    tokens = set(re.split(r"[,\s]+", raw))

    scores = {}
    for disease, cfg in DISEASE_SYMPTOMS.items():
        score = cfg["base"]
        for tag in cfg["tags"]:
            # check if any token is a substring of the tag or vice-versa
            for tok in tokens:
                if tok and (tok in tag or tag.startswith(tok)):
                    score += 0.12
        scores[disease] = min(score, 0.99)

    # Normalise so the total sums roughly to 1 for the top candidates
    top = sorted(scores.items(), key=lambda x: -x[1])[:5]
    total = sum(v for _, v in top) or 1
    results = [
        {
            "disease":     d,
            "probability": round(v / total * 100, 1),
            "risk":        "High" if v > 0.5 else "Medium" if v > 0.25 else "Low",
        }
        for d, v in top if v > cfg["base"]    # only include triggered diseases
    ]
    if not results:
        results = [{"disease": "No match found", "probability": 0, "risk": "Low"}]

    return jsonify({"symptoms": raw, "results": results})
