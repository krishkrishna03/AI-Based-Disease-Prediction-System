"""
Train ML models for disease prediction and save them as .pkl files.
Models: Diabetes, Heart Disease, Cancer (Breast Cancer)
"""

import numpy as np
import pandas as pd
import joblib
import os
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.svm import SVC
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.datasets import load_breast_cancer
from sklearn.metrics import accuracy_score, classification_report

# Create models directory
os.makedirs("models", exist_ok=True)

# ─────────────────────────────────────────────
# 1. DIABETES MODEL  (Pima Indians Diabetes dataset logic)
# ─────────────────────────────────────────────
print("Training Diabetes model...")

np.random.seed(42)
n = 1200

age          = np.random.randint(20, 80, n)
pregnancies  = np.random.randint(0, 17, n)
glucose      = np.random.randint(70, 200, n)
blood_press  = np.random.randint(40, 130, n)
skin_thick   = np.random.randint(0, 99, n)
insulin      = np.random.randint(0, 850, n)
bmi          = np.round(np.random.uniform(18, 67, n), 1)
dpf          = np.round(np.random.uniform(0.08, 2.5, n), 3)   # diabetes pedigree function

# Realistic outcome
diabetes_risk = (
    (glucose > 140).astype(int) * 2 +
    (bmi > 30).astype(int) * 1 +
    (age > 45).astype(int) * 1 +
    (dpf > 0.5).astype(int) * 1 +
    (pregnancies > 5).astype(int) * 1
)
diabetes_outcome = (diabetes_risk >= 3).astype(int)
noise = np.random.rand(n) < 0.07
diabetes_outcome = np.where(noise, 1 - diabetes_outcome, diabetes_outcome)

diabetes_features = np.column_stack([
    pregnancies, glucose, blood_press, skin_thick, insulin, bmi, dpf, age
])
diabetes_columns = [
    "Pregnancies", "Glucose", "BloodPressure", "SkinThickness",
    "Insulin", "BMI", "DiabetesPedigreeFunction", "Age"
]
df_diab = pd.DataFrame(diabetes_features, columns=diabetes_columns)
df_diab["Outcome"] = diabetes_outcome

X_d = df_diab[diabetes_columns]
y_d = df_diab["Outcome"]
X_train, X_test, y_train, y_test = train_test_split(X_d, y_d, test_size=0.2, random_state=42)

scaler_d = StandardScaler()
X_train_s = scaler_d.fit_transform(X_train)
X_test_s  = scaler_d.transform(X_test)

model_d = RandomForestClassifier(n_estimators=150, random_state=42)
model_d.fit(X_train_s, y_train)
acc_d = accuracy_score(y_test, model_d.predict(X_test_s))
print(f"  Diabetes Accuracy: {acc_d:.4f}")

joblib.dump(model_d,  "models/diabetes_model.pkl")
joblib.dump(scaler_d, "models/diabetes_scaler.pkl")
print("  Saved: diabetes_model.pkl, diabetes_scaler.pkl")

# ─────────────────────────────────────────────
# 2. HEART DISEASE MODEL (Cleveland-style dataset)
# ─────────────────────────────────────────────
print("\nTraining Heart Disease model...")

n = 1200
age_h     = np.random.randint(28, 80, n)
sex       = np.random.randint(0, 2, n)           # 0=Female,1=Male
cp        = np.random.randint(0, 4, n)            # chest pain type
trestbps  = np.random.randint(90, 200, n)         # resting BP
chol      = np.random.randint(120, 570, n)        # cholesterol
fbs       = (np.random.rand(n) > 0.85).astype(int)  # fasting blood sugar >120
restecg   = np.random.randint(0, 3, n)
thalach   = np.random.randint(70, 202, n)         # max heart rate
exang     = np.random.randint(0, 2, n)            # exercise induced angina
oldpeak   = np.round(np.random.uniform(0, 6.2, n), 1)
slope     = np.random.randint(0, 3, n)
ca        = np.random.randint(0, 5, n)            # vessels coloured by fluoroscopy
thal      = np.random.randint(0, 4, n)

heart_risk = (
    (age_h > 55).astype(int) * 2 +
    (sex == 1).astype(int) * 1 +
    (cp > 1).astype(int) * 2 +
    (trestbps > 140).astype(int) * 1 +
    (chol > 240).astype(int) * 1 +
    (thalach < 120).astype(int) * 2 +
    (exang == 1).astype(int) * 1 +
    (oldpeak > 2).astype(int) * 1 +
    (ca > 0).astype(int) * 2
)
heart_outcome = (heart_risk >= 6).astype(int)
noise_h = np.random.rand(n) < 0.07
heart_outcome = np.where(noise_h, 1 - heart_outcome, heart_outcome)

heart_features = np.column_stack([
    age_h, sex, cp, trestbps, chol, fbs, restecg,
    thalach, exang, oldpeak, slope, ca, thal
])
heart_columns = [
    "age", "sex", "cp", "trestbps", "chol", "fbs", "restecg",
    "thalach", "exang", "oldpeak", "slope", "ca", "thal"
]
df_heart = pd.DataFrame(heart_features, columns=heart_columns)
df_heart["target"] = heart_outcome

X_h = df_heart[heart_columns]
y_h = df_heart["target"]
X_train_h, X_test_h, y_train_h, y_test_h = train_test_split(X_h, y_h, test_size=0.2, random_state=42)

scaler_h = StandardScaler()
X_train_hs = scaler_h.fit_transform(X_train_h)
X_test_hs  = scaler_h.transform(X_test_h)

model_h = GradientBoostingClassifier(n_estimators=150, random_state=42)
model_h.fit(X_train_hs, y_train_h)
acc_h = accuracy_score(y_test_h, model_h.predict(X_test_hs))
print(f"  Heart Disease Accuracy: {acc_h:.4f}")

joblib.dump(model_h,  "models/heart_model.pkl")
joblib.dump(scaler_h, "models/heart_scaler.pkl")
print("  Saved: heart_model.pkl, heart_scaler.pkl")

# ─────────────────────────────────────────────
# 3. CANCER MODEL (Breast Cancer - sklearn dataset)
# ─────────────────────────────────────────────
print("\nTraining Cancer (Breast) model...")

bc = load_breast_cancer()
X_c = pd.DataFrame(bc.data, columns=bc.feature_names)
y_c = bc.target  # 0=malignant, 1=benign  → we flip for UI (1=cancer positive)
y_c_flipped = 1 - y_c

X_train_c, X_test_c, y_train_c, y_test_c = train_test_split(
    X_c, y_c_flipped, test_size=0.2, random_state=42
)

scaler_c = StandardScaler()
X_train_cs = scaler_c.fit_transform(X_train_c)
X_test_cs  = scaler_c.transform(X_test_c)

model_c = SVC(kernel="rbf", C=10, probability=True, random_state=42)
model_c.fit(X_train_cs, y_train_c)
acc_c = accuracy_score(y_test_c, model_c.predict(X_test_cs))
print(f"  Cancer Accuracy: {acc_c:.4f}")

joblib.dump(model_c,         "models/cancer_model.pkl")
joblib.dump(scaler_c,        "models/cancer_scaler.pkl")
joblib.dump(list(bc.feature_names), "models/cancer_features.pkl")
print("  Saved: cancer_model.pkl, cancer_scaler.pkl, cancer_features.pkl")

print("\n✅ All models trained and saved successfully!")
print(f"   Diabetes:     {acc_d:.2%}")
print(f"   Heart Disease:{acc_h:.2%}")
print(f"   Cancer:       {acc_c:.2%}")
