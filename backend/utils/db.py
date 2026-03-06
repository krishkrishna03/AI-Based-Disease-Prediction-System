"""MongoDB connection — falls back gracefully when MongoDB is not available."""

from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
from config import Config

_client = None
_db     = None

def get_db():
    global _client, _db
    if _db is not None:
        return _db
    try:
        _client = MongoClient(Config.MONGODB_URI, serverSelectionTimeoutMS=3000)
        _client.admin.command("ping")          # raises if unavailable
        _db = _client[Config.MONGODB_DB]
        print(f"✅ MongoDB connected → {Config.MONGODB_DB}")
    except ConnectionFailure:
        print("⚠️  MongoDB unavailable — running in memory-only mode (predictions won't be persisted)")
        _db = None
    return _db


def serialize(doc):
    """Convert MongoDB document to JSON-safe dict."""
    if doc is None:
        return None
    doc["id"] = str(doc.pop("_id"))
    return doc


# In-memory stores for when MongoDB is offline
_mem_users       = {}
_mem_predictions = []
