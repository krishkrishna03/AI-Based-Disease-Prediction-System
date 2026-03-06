"""
Auth routes: /api/auth/register, /api/auth/login, /api/auth/me
"""

import jwt
from datetime import datetime, timezone, timedelta
from flask import Blueprint, request, jsonify, g
from werkzeug.security import generate_password_hash, check_password_hash
from bson import ObjectId

from config import Config
from utils.db import get_db, serialize
from middleware.auth import token_required

auth_bp = Blueprint("auth", __name__)


def _make_token(user_id: str, email: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "email":   email,
        "role":    role,
        "exp":     datetime.now(timezone.utc) + timedelta(hours=Config.JWT_EXPIRY_HRS),
    }
    return jwt.encode(payload, Config.SECRET_KEY, algorithm="HS256")


# ─────────────────────────────────────────────
# POST /api/auth/register
# ─────────────────────────────────────────────
@auth_bp.route("/register", methods=["POST"])
def register():
    data  = request.get_json() or {}
    name  = (data.get("name")  or "").strip()
    email = (data.get("email") or "").strip().lower()
    pwd   = (data.get("password") or "")
    admin_code = data.get("admin_code", "")

    if not name or not email or not pwd:
        return jsonify({"error": "name, email, and password are required"}), 400
    if len(pwd) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    role = "admin" if admin_code == Config.ADMIN_SECRET else "patient"

    db = get_db()
    if db is not None:
        if db.users.find_one({"email": email}):
            return jsonify({"error": "Email already registered"}), 409

        user = {
            "name":          name,
            "email":         email,
            "password_hash": generate_password_hash(pwd),
            "role":          role,
            "created_at":    datetime.now(timezone.utc).isoformat(),
        }
        result  = db.users.insert_one(user)
        user_id = str(result.inserted_id)
    else:
        user_id = email     # use email as id in memory-only mode

    token = _make_token(user_id, email, role)
    return jsonify({
        "message": "Registration successful",
        "token":   token,
        "user": {"id": user_id, "name": name, "email": email, "role": role},
    }), 201


# ─────────────────────────────────────────────
# POST /api/auth/login
# ─────────────────────────────────────────────
@auth_bp.route("/login", methods=["POST"])
def login():
    data  = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    pwd   = (data.get("password") or "")

    if not email or not pwd:
        return jsonify({"error": "email and password are required"}), 400

    db = get_db()
    if db is not None:
        user = db.users.find_one({"email": email})
        if not user or not check_password_hash(user["password_hash"], pwd):
            return jsonify({"error": "Invalid credentials"}), 401
        user_id = str(user["_id"])
        name    = user["name"]
        role    = user.get("role", "patient")
    else:
        return jsonify({"error": "Database unavailable — cannot authenticate"}), 503

    token = _make_token(user_id, email, role)
    return jsonify({
        "message": "Login successful",
        "token":   token,
        "user": {"id": user_id, "name": name, "email": email, "role": role},
    })


# ─────────────────────────────────────────────
# GET /api/auth/me
# ─────────────────────────────────────────────
@auth_bp.route("/me", methods=["GET"])
@token_required
def me():
    db = get_db()
    if db is None:
        return jsonify({"user_id": g.user_id, "email": g.email, "role": g.role})
    try:
        user = db.users.find_one({"_id": ObjectId(g.user_id)})
    except Exception:
        user = None
    if not user:
        return jsonify({"error": "User not found"}), 404
    user = serialize(user)
    user.pop("password_hash", None)
    return jsonify({"user": user})
