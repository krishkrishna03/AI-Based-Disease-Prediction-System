"""
MediPredict — Main Flask Application
"""

from flask import Flask
from flask_cors import CORS

from routes.auth      import auth_bp
from routes.predict   import predict_bp
from routes.history   import history_bp
from routes.admin     import admin_bp
from routes.symptoms  import symptoms_bp
from routes.hospitals import hospitals_bp
from utils.db         import get_db

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:3000"])

# Register blueprints
app.register_blueprint(auth_bp,      url_prefix="/api/auth")
app.register_blueprint(predict_bp,   url_prefix="/api/predict")
app.register_blueprint(history_bp,   url_prefix="/api/predictions")
app.register_blueprint(admin_bp,     url_prefix="/api/admin")
app.register_blueprint(symptoms_bp,  url_prefix="/api/symptoms")
app.register_blueprint(hospitals_bp, url_prefix="/api/hospitals")


@app.route("/api/health")
def health():
    return {"status": "ok", "service": "MediPredict API v2"}


if __name__ == "__main__":
    get_db()   # attempt DB connection at startup
    print("🚀 MediPredict API  →  http://localhost:5000")
    app.run(debug=True, host="0.0.0.0", port=5000)
