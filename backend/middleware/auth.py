import jwt
import functools
from flask import request, jsonify, g
from config import Config


def token_required(f):
    @functools.wraps(f)
    def decorated(*args, **kwargs):
        token = None
        header = request.headers.get("Authorization", "")
        if header.startswith("Bearer "):
            token = header.split(" ", 1)[1]
        if not token:
            return jsonify({"error": "Authorization token is missing"}), 401
        try:
            payload   = jwt.decode(token, Config.SECRET_KEY, algorithms=["HS256"])
            g.user_id = payload["user_id"]
            g.email   = payload.get("email", "")
            g.role    = payload.get("role", "patient")
        except jwt.ExpiredSignatureError:
            return jsonify({"error": "Token has expired — please log in again"}), 401
        except jwt.InvalidTokenError:
            return jsonify({"error": "Invalid token"}), 401
        return f(*args, **kwargs)
    return decorated


def admin_required(f):
    @functools.wraps(f)
    def decorated(*args, **kwargs):
        if getattr(g, "role", None) != "admin":
            return jsonify({"error": "Admin access required"}), 403
        return f(*args, **kwargs)
    return decorated
