"""
Admin routes — JWT + admin role required
GET  /api/admin/users
GET  /api/admin/predictions
GET  /api/admin/stats
"""

from flask import Blueprint, jsonify, request
from bson import ObjectId

from middleware.auth import token_required, admin_required
from utils.db import get_db, serialize

admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/users", methods=["GET"])
@token_required
@admin_required
def get_users():
    db = get_db()
    if db is None:
        return jsonify({"users": []})
    limit = int(request.args.get("limit", 100))
    users = []
    for u in db.users.find({}, {"password_hash": 0}).sort("created_at", -1).limit(limit):
        u["id"] = str(u.pop("_id"))
        users.append(u)
    return jsonify({"users": users, "total": len(users)})


@admin_bp.route("/predictions", methods=["GET"])
@token_required
@admin_required
def get_predictions():
    db = get_db()
    if db is None:
        return jsonify({"predictions": []})
    limit = int(request.args.get("limit", 200))
    preds = []
    for p in db.predictions.find({}, {"inputs": 0}).sort("created_at", -1).limit(limit):
        p["id"] = str(p.pop("_id"))
        preds.append({
            "id":         p["id"],
            "user_id":    p.get("user_id"),
            "disease":    p.get("disease"),
            "result":     p.get("result", {}).get("result"),
            "probability":p.get("result", {}).get("probability"),
            "risk_level": p.get("result", {}).get("risk_level"),
            "created_at": p.get("created_at"),
        })
    return jsonify({"predictions": preds, "total": len(preds)})


@admin_bp.route("/stats", methods=["GET"])
@token_required
@admin_required
def stats():
    db = get_db()
    if db is None:
        return jsonify({"total_users": 0, "total_predictions": 0})

    total_users  = db.users.count_documents({})
    total_preds  = db.predictions.count_documents({})
    high_risk    = db.predictions.count_documents({"result.risk_level": "High"})

    pipeline = [{"$group": {"_id": "$disease", "count": {"$sum": 1}}}]
    by_disease = {d["_id"]: d["count"] for d in db.predictions.aggregate(pipeline)}

    return jsonify({
        "total_users":       total_users,
        "total_predictions": total_preds,
        "high_risk":         high_risk,
        "by_disease":        by_disease,
    })
