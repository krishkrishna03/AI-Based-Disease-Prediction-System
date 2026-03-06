"""
GET /api/predictions/history     → user's prediction history
GET /api/predictions/stats       → quick stats for dashboard
"""

from flask import Blueprint, jsonify, g, request
from middleware.auth import token_required
from utils.db import get_db

history_bp = Blueprint("history", __name__)


@history_bp.route("/history", methods=["GET"])
@token_required
def get_history():
    db = get_db()
    if db is None:
        return jsonify({"predictions": [], "message": "MongoDB unavailable"})

    limit  = int(request.args.get("limit", 50))
    cursor = db.predictions.find(
        {"user_id": g.user_id},
        {"inputs": 0}          # exclude raw inputs from list response
    ).sort("created_at", -1).limit(limit)

    predictions = []
    for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        predictions.append({
            "id":         doc["id"],
            "disease":    doc.get("disease"),
            "result":     doc.get("result", {}).get("result"),
            "probability":doc.get("result", {}).get("probability"),
            "risk_level": doc.get("result", {}).get("risk_level"),
            "created_at": doc.get("created_at"),
        })
    return jsonify({"predictions": predictions})


@history_bp.route("/stats", methods=["GET"])
@token_required
def get_stats():
    db = get_db()
    if db is None:
        return jsonify({"total": 0, "high_risk": 0, "disease_counts": {}})

    total      = db.predictions.count_documents({"user_id": g.user_id})
    high_risk  = db.predictions.count_documents({"user_id": g.user_id, "result.risk_level": "High"})

    pipeline = [
        {"$match": {"user_id": g.user_id}},
        {"$group": {"_id": "$disease", "count": {"$sum": 1}}},
    ]
    disease_counts = {d["_id"]: d["count"] for d in db.predictions.aggregate(pipeline)}

    return jsonify({"total": total, "high_risk": high_risk, "disease_counts": disease_counts})
