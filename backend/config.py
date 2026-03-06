import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY      = os.getenv("SECRET_KEY", "medipredict-super-secret-key-2026")
    MONGODB_URI     = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
    MONGODB_DB      = os.getenv("MONGODB_DB", "medipredict")
    JWT_EXPIRY_HRS  = int(os.getenv("JWT_EXPIRY_HRS", 24))
    ADMIN_SECRET    = os.getenv("ADMIN_SECRET", "admin123")   # pass this at register to get admin role
