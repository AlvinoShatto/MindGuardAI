from flask import Flask, request, jsonify, session
from flask_cors import CORS
from transformers import pipeline, AutoTokenizer, AutoModelForSequenceClassification
from datetime import datetime
from functools import wraps
import os
import pymysql
from contextlib import contextmanager
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from flask_login import (
    LoginManager,
    UserMixin,
    login_user,
    login_required,
    logout_user,
    current_user
)

from flask_bcrypt import Bcrypt

# ======================================================
# APP SETUP
# ======================================================
app = Flask(__name__)
app.secret_key = "mindguard-secret-key"

app.config.update(
    SESSION_COOKIE_SAMESITE="Lax",  # Use Lax for localhost development (None requires Secure=True)
    SESSION_COOKIE_SECURE=False,     # False for localhost (True for HTTPS)
    SESSION_COOKIE_HTTPONLY=True     # Security: prevent JavaScript access
)

# ======================================================
# DATABASE CONFIGURATION
# ======================================================
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_NAME', 'mindguard_db'),
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor
}

@contextmanager
def get_db_connection():
    """Context manager for database connections"""
    connection = None
    try:
        connection = pymysql.connect(**DB_CONFIG)
        yield connection
        connection.commit()
    except Exception as e:
        if connection:
            connection.rollback()
        print(f"Database error: {e}")
        raise
    finally:
        if connection:
            connection.close()

def init_database():
    """Initialize database connection and verify tables exist"""
    try:
        with get_db_connection() as conn:
            print("✅ Database connection successful!")
            # Verify tables exist by checking for students table
            with conn.cursor() as cursor:
                cursor.execute("SHOW TABLES LIKE 'students'")
                if not cursor.fetchone():
                    print("⚠️ Warning: Database tables not found. Please run database_schema.sql")
        return True
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        print("Please ensure MySQL is running and database is created.")
        return False

CORS(
    app,
    supports_credentials=True,
    origins=["http://localhost:3000", "http://localhost:3001"]  # Allow both Next.js dev ports
)

bcrypt = Bcrypt(app)

print("### MINDGUARD BACKEND RUNNING ###")

# ======================================================
# LOGIN MANAGER
# ======================================================
login_manager = LoginManager()
login_manager.init_app(app)
login_manager.login_view = None

# ======================================================
# DATABASE INITIALIZATION
# ======================================================
# Initialize database connection on startup
if not init_database():
    print("⚠️ Running without database. Some features may not work.")

# ======================================================
# USER MODELS
# ======================================================
class Admin(UserMixin):
    id = "admin"
    role = "admin"

class User(UserMixin):
    def __init__(self, user_id, email=None):
        self.id = user_id
        self.email = email
        self.role = "student"

@login_manager.user_loader
def load_user(user_id):
    if user_id == "admin":
        # Check if admin exists in database
        try:
            with get_db_connection() as conn:
                with conn.cursor() as cursor:
                    cursor.execute("SELECT id FROM admins WHERE username = %s", ("admin",))
                    if cursor.fetchone():
                        return Admin()
        except:
            pass
        return Admin()
    else:
        # Load student from database
        try:
            with get_db_connection() as conn:
                with conn.cursor() as cursor:
                    cursor.execute("SELECT id, email FROM students WHERE id = %s", (user_id,))
                    user_data = cursor.fetchone()
                    if user_data:
                        return User(str(user_data['id']), user_data['email'])
        except:
            pass
        return None

# ======================================================
# AUTH STATE
# ======================================================
@app.route("/auth/me")
@login_required
def auth_me():
    return jsonify({
        "authenticated": True,
        "role": current_user.role
    })

# ======================================================
# AI MODEL (LAZY LOAD) - Custom MindGuard Model
# ======================================================
risk_analyzer = None

def get_risk_model():
    """
    Load the custom MindGuard trained model for 3-class risk classification
    Returns: Pipeline for text classification with LOW/MEDIUM/HIGH risk levels
    """
    global risk_analyzer
    if risk_analyzer is None:
        print("Loading custom MindGuard AI model...")
        
        # Get the absolute path to the trained model
        # Assumes backend is in mindguard-backend/ and model is in ../mindguard-ai/mindguard-model/
        script_dir = os.path.dirname(os.path.abspath(__file__))
        base_model_path = os.path.join(script_dir, "..", "mindguard-ai", "mindguard-model")
        model_path = base_model_path
        
        # Try to use the latest checkpoint (higher number = more training)
        # Checkpoints are typically checkpoint-5, checkpoint-10, checkpoint-15, etc.
        checkpoints = [25, 20, 15, 10, 5]
        for checkpoint_num in checkpoints:
            checkpoint_path = os.path.join(base_model_path, f"checkpoint-{checkpoint_num}")
            if os.path.exists(checkpoint_path) and os.path.exists(os.path.join(checkpoint_path, "model.safetensors")):
                model_path = checkpoint_path
                print(f"Using checkpoint-{checkpoint_num} model from: {checkpoint_path}")
                break
        else:
            print(f"Using base model from: {model_path}")
        
        try:
            # Load the custom trained model
            tokenizer = AutoTokenizer.from_pretrained(model_path)
            model = AutoModelForSequenceClassification.from_pretrained(model_path)
            
            # Update label mapping to be more readable before creating pipeline
            # LABEL_0 = LOW, LABEL_1 = MEDIUM, LABEL_2 = HIGH
            if hasattr(model.config, 'id2label'):
                model.config.id2label = {
                    0: "LOW",
                    1: "MEDIUM", 
                    2: "HIGH"
                }
            if hasattr(model.config, 'label2id'):
                model.config.label2id = {
                    "LOW": 0,
                    "MEDIUM": 1,
                    "HIGH": 2
                }
            
            # Create text-classification pipeline
            risk_analyzer = pipeline(
                "text-classification",
                model=model,
                tokenizer=tokenizer,
                return_all_scores=True  # Get probabilities for all classes
            )
            
            print("✅ MindGuard custom model loaded successfully!")
        except Exception as e:
            print(f"❌ Error loading custom model: {e}")
            print("Falling back to base model path...")
            # Fallback: try loading from base model directory
            try:
                model_path = os.path.join(script_dir, "..", "mindguard-ai", "mindguard-model")
                tokenizer = AutoTokenizer.from_pretrained(model_path)
                model = AutoModelForSequenceClassification.from_pretrained(model_path)
                risk_analyzer = pipeline(
                    "text-classification",
                    model=model,
                    tokenizer=tokenizer,
                    return_all_scores=True
                )
                print("✅ MindGuard model loaded from base path!")
            except Exception as e2:
                print(f"❌ Failed to load model: {e2}")
                raise
    
    return risk_analyzer

# ======================================================
# STUDENT AUTH
# ======================================================
@app.route("/student/register", methods=["POST"])
def student_register():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Missing fields"}), 400

    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                # Check if email already exists
                cursor.execute("SELECT id FROM students WHERE email = %s", (email,))
                if cursor.fetchone():
                    return jsonify({"error": "User already exists"}), 409

                # Hash password and insert new student
                password_hash = bcrypt.generate_password_hash(password).decode("utf-8")
                cursor.execute(
                    "INSERT INTO students (email, password_hash) VALUES (%s, %s)",
                    (email, password_hash)
                )
                return jsonify({"success": True})
    except Exception as e:
        print(f"Registration error: {e}")
        return jsonify({"error": "Registration failed"}), 500


@app.route("/student/login", methods=["POST"])
def student_login():
    data = request.json
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Invalid credentials"}), 401

    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    "SELECT id, email, password_hash FROM students WHERE email = %s",
                    (email,)
                )
                user_data = cursor.fetchone()

                if not user_data:
                    return jsonify({"error": "Invalid credentials"}), 401

                if not bcrypt.check_password_hash(user_data["password_hash"], password):
                    return jsonify({"error": "Invalid credentials"}), 401

                # Login successful
                user = User(str(user_data["id"]), user_data["email"])
                login_user(user, remember=True)
                session.permanent = True
                return jsonify({"success": True})
    except Exception as e:
        print(f"Login error: {e}")
        return jsonify({"error": "Login failed"}), 500


@app.route("/student/logout")
@login_required
def student_logout():
    logout_user()
    return jsonify({"success": True})


# ✅ OPTION A — RESTORED ROUTE
@app.route("/student/login-check")
@login_required
def student_login_check():
    # Verify user is a student, not an admin
    if current_user.role != "student":
        return jsonify({"error": "Not a student"}), 403
    return jsonify({"logged_in": True})

# ======================================================
# STUDENT CHECK-IN
# ======================================================
@app.route("/checkin", methods=["POST"])
@login_required
def checkin():
    data = request.json
    text = data.get("text")
    mood = data.get("mood", "")

    # High-risk keyword detection (safety override)
    high_risk_keywords = [
        "kill myself","killing myself","suicide","suicidal",
        "end my life","ending my life","take my life",
        "want to die","don't want to live","do not want to live",
        "no reason to live","life is not worth living",
        "ending it all","only way out"
    ]

    if not text:
        return jsonify({"risk": "LOW", "confidence": 0.0})

    # Check for high-risk keywords first (immediate override)
    text_lower = text.lower()
    for phrase in high_risk_keywords:
        if phrase in text_lower:
            # Save to database
            try:
                student_id = int(current_user.id) if current_user.id.isdigit() else None
                with get_db_connection() as conn:
                    with conn.cursor() as cursor:
                        cursor.execute(
                            """INSERT INTO high_risk_cases 
                               (student_id, text, mood, severity, confidence, source) 
                               VALUES (%s, %s, %s, %s, %s, %s)""",
                            (student_id, text[:200], mood, "HIGH", 1.0, "keyword_detection")
                        )
            except Exception as e:
                print(f"Error saving high risk case: {e}")
            return jsonify({
                "risk": "HIGH",
                "confidence": 1.0,
                "source": "keyword_detection"
            })

    # Use custom MindGuard model for classification
    try:
        model = get_risk_model()
        results = model(text)
        
        # Parse results - return_all_scores returns a list of dicts for all classes
        if isinstance(results, list) and len(results) > 0:
            # Results should be: [{'label': 'LOW', 'score': 0.7}, {'label': 'MEDIUM', 'score': 0.2}, ...]
            # Handle both nested and flat list formats
            if isinstance(results[0], list):
                scores = results[0]
            else:
                scores = results
            
            # Map labels to risk levels (handle both LABEL_X and readable labels)
            label_to_risk = {
                "LABEL_0": "LOW",
                "LABEL_1": "MEDIUM", 
                "LABEL_2": "HIGH",
                "LOW": "LOW",
                "MEDIUM": "MEDIUM",
                "HIGH": "HIGH"
            }
            
            # Find the highest confidence prediction
            best_prediction = max(scores, key=lambda x: x.get('score', 0))
            predicted_label = best_prediction.get('label', 'LABEL_0')
            confidence = best_prediction.get('score', 0.0)
            
            # Map to risk level (normalize any label format)
            risk_level = label_to_risk.get(predicted_label, "LOW")
            
            # Apply confidence thresholds for accuracy improvement
            # If confidence is low, be more conservative
            if confidence < 0.5:
                # Low confidence: default to MEDIUM if model predicts HIGH, otherwise trust the prediction
                if risk_level == "HIGH":
                    risk_level = "MEDIUM"
                    confidence = 0.4  # Lower confidence score
            
            # Log high and medium risk cases to database
            if risk_level in ["HIGH", "MEDIUM"]:
                try:
                    student_id = int(current_user.id) if current_user.id.isdigit() else None
                    with get_db_connection() as conn:
                        with conn.cursor() as cursor:
                            cursor.execute(
                                """INSERT INTO high_risk_cases 
                                   (student_id, text, mood, severity, confidence, source) 
                                   VALUES (%s, %s, %s, %s, %s, %s)""",
                                (student_id, text[:200], mood, risk_level, confidence, "ai_model")
                            )
                except Exception as e:
                    print(f"Error saving risk case: {e}")
            
            return jsonify({
                "risk": risk_level,
                "confidence": round(confidence, 3),
                "source": "ai_model"
            })
        else:
            # Fallback if model output format is unexpected
            print(f"Unexpected model output format: {results}")
            return jsonify({"risk": "LOW", "confidence": 0.0})
            
    except Exception as e:
        print(f"Error in model prediction: {e}")
        # Fallback: simple keyword-based classification
        negative_indicators = ["sad", "depressed", "anxious", "stressed", "worried", "overwhelmed", "lonely", "tired", "exhausted"]
        positive_indicators = ["happy", "good", "great", "fine", "well", "better", "calm", "relaxed"]
        
        text_lower = text.lower()
        negative_count = sum(1 for word in negative_indicators if word in text_lower)
        positive_count = sum(1 for word in positive_indicators if word in text_lower)
        
        if negative_count > positive_count:
            return jsonify({"risk": "MEDIUM", "confidence": 0.3, "source": "fallback"})
        return jsonify({"risk": "LOW", "confidence": 0.3, "source": "fallback"})

# ======================================================
# ADMIN AUTH
# ======================================================
@app.route("/admin/login", methods=["POST"])
def admin_login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if not username or not password:
        return jsonify({"success": False}), 401

    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    "SELECT id, username, password_hash FROM admins WHERE username = %s",
                    (username,)
                )
                admin_data = cursor.fetchone()

                if admin_data:
                    # Check password hash
                    if bcrypt.check_password_hash(admin_data["password_hash"], password):
                        login_user(Admin())
                        return jsonify({"success": True})
                else:
                    # Fallback: Check for default admin credentials (for initial setup)
                    if username == "admin" and password == "mindguard123":
                        # Create default admin in database if it doesn't exist
                        password_hash = bcrypt.generate_password_hash(password).decode("utf-8")
                        cursor.execute(
                            "INSERT INTO admins (username, password_hash, email) VALUES (%s, %s, %s) ON DUPLICATE KEY UPDATE password_hash = %s",
                            (username, password_hash, "admin@mindguard.ai", password_hash)
                        )
                        login_user(Admin())
                        return jsonify({"success": True})

        return jsonify({"success": False}), 401
    except Exception as e:
        print(f"Admin login error: {e}")
        return jsonify({"success": False}), 401


@app.route("/admin/logout")
@login_required
def admin_logout():
    logout_user()
    return jsonify({"success": True})

# ======================================================
# ADMIN DASHBOARD
# ======================================================

def require_admin(f):
    """Decorator to require admin role"""
    @wraps(f)
    @login_required
    def decorated_function(*args, **kwargs):
        if current_user.role != "admin":
            return jsonify({"error": "Admin access required"}), 403
        return f(*args, **kwargs)
    return decorated_function

@app.route("/admin/dashboard")
@login_required
def admin_dashboard():
    return jsonify({"message": "Admin dashboard access granted"})


@app.route("/admin/high-risk")
@login_required
def admin_high_risk():
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """SELECT id, student_id, text, mood, severity, confidence, source, 
                              timestamp, status, created_at 
                       FROM high_risk_cases 
                       ORDER BY timestamp DESC"""
                )
                cases = cursor.fetchall()
                
                # Convert to list and format timestamps
                result = []
                for case in cases:
                    result.append({
                        "id": case["id"],
                        "timestamp": case["timestamp"].isoformat() if case["timestamp"] else None,
                        "text": case["text"],
                        "mood": case["mood"],
                        "userId": case["student_id"],
                        "severity": case["severity"],
                        "confidence": float(case["confidence"]) if case["confidence"] else 0.0,
                        "source": case["source"],
                        "status": case["status"]
                    })
                return jsonify(result)
    except Exception as e:
        print(f"Error fetching high risk cases: {e}")
        return jsonify([])


@app.route("/admin/analytics")
@require_admin
def admin_analytics():
    """Return analytics data for admin dashboard"""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                # Get total users
                cursor.execute("SELECT COUNT(*) as count FROM students")
                total_users = cursor.fetchone()["count"]
                
                # Get total sessions (all risk cases)
                cursor.execute("SELECT COUNT(*) as count FROM high_risk_cases")
                total_sessions = cursor.fetchone()["count"]
                
                # Get active sessions (not resolved)
                cursor.execute("SELECT COUNT(*) as count FROM high_risk_cases WHERE status != 'resolved' OR status IS NULL")
                active_sessions = cursor.fetchone()["count"]
                
                # Count risk distribution
                cursor.execute("SELECT COUNT(*) as count FROM high_risk_cases WHERE severity = 'HIGH'")
                high_risk_count = cursor.fetchone()["count"]
                
                cursor.execute("SELECT COUNT(*) as count FROM high_risk_cases WHERE severity = 'MEDIUM'")
                medium_risk_count = cursor.fetchone()["count"]
                
                cursor.execute("SELECT COUNT(*) as count FROM high_risk_cases WHERE severity = 'LOW'")
                low_risk_count = cursor.fetchone()["count"]
                
                # Get sessions in last 24 hours
                cursor.execute("""
                    SELECT COUNT(*) as count FROM high_risk_cases 
                    WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
                """)
                sessions24h = cursor.fetchone()["count"]
                
                # Get sessions in last 7 days
                cursor.execute("""
                    SELECT COUNT(*) as count FROM high_risk_cases 
                    WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)
                """)
                sessions7d = cursor.fetchone()["count"]
                
                # Get sessions in last 30 days
                cursor.execute("""
                    SELECT COUNT(*) as count FROM high_risk_cases 
                    WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                """)
                sessions30d = cursor.fetchone()["count"]
                
                return jsonify({
                    "totalSessions": total_sessions,
                    "totalUsers": total_users,
                    "sessions24h": sessions24h,
                    "sessions7d": sessions7d,
                    "sessions30d": sessions30d,
                    "riskDistribution": {
                        "high": high_risk_count,
                        "medium": medium_risk_count,
                        "low": low_risk_count
                    },
                    "avgResponseTime": "2.3s",
                    "satisfactionScore": 4.8
                })
    except Exception as e:
        print(f"Analytics error: {e}")
        return jsonify({
            "totalSessions": 0,
            "totalUsers": 0,
            "sessions24h": 0,
            "sessions7d": 0,
            "sessions30d": 0,
            "riskDistribution": {"high": 0, "medium": 0, "low": 0},
            "avgResponseTime": "2.3s",
            "satisfactionScore": 4.8
        })


@app.route("/admin/risk-alerts")
@require_admin
def admin_risk_alerts():
    """Return risk alerts for admin dashboard"""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                # Get high risk alerts
                cursor.execute("""
                    SELECT id, student_id, text, mood, severity, timestamp 
                    FROM high_risk_cases 
                    WHERE severity = 'HIGH' 
                    ORDER BY timestamp DESC 
                    LIMIT 50
                """)
                high_risk_data = cursor.fetchall()
                
                # Get medium risk alerts
                cursor.execute("""
                    SELECT id, student_id, text, mood, severity, timestamp 
                    FROM high_risk_cases 
                    WHERE severity = 'MEDIUM' 
                    ORDER BY timestamp DESC 
                    LIMIT 50
                """)
                medium_risk_data = cursor.fetchall()
                
                high_risk_alerts = []
                for case in high_risk_data:
                    high_risk_alerts.append({
                        "id": case["id"],
                        "timestamp": case["timestamp"].isoformat() if case["timestamp"] else datetime.now().isoformat(),
                        "text": case["text"][:200] if case["text"] else "",
                        "risk": "HIGH",
                        "mood": case["mood"] or "",
                        "userId": case["student_id"] or f"user_{case['id']}"
                    })
                
                medium_risk_alerts = []
                for case in medium_risk_data:
                    medium_risk_alerts.append({
                        "id": case["id"],
                        "timestamp": case["timestamp"].isoformat() if case["timestamp"] else datetime.now().isoformat(),
                        "text": case["text"][:200] if case["text"] else "",
                        "risk": "MEDIUM",
                        "mood": case["mood"] or "",
                        "userId": case["student_id"] or f"user_{case['id']}"
                    })
                
                return jsonify({
                    "highRisk": high_risk_alerts,
                    "mediumRisk": medium_risk_alerts,
                    "highRiskCount": len(high_risk_alerts),
                    "mediumRiskCount": len(medium_risk_alerts)
                })
    except Exception as e:
        print(f"Risk alerts error: {e}")
        return jsonify({
            "highRisk": [],
            "mediumRisk": [],
            "highRiskCount": 0,
            "mediumRiskCount": 0
        })


@app.route("/admin/trends")
@require_admin
def admin_trends():
    """Return trend data for admin dashboard"""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                # Get total users
                cursor.execute("SELECT COUNT(*) as count FROM students")
                total_users = cursor.fetchone()["count"]
                
                # Get weekly sessions (last 7 days)
                cursor.execute("""
                    SELECT COUNT(*) as count FROM high_risk_cases 
                    WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 7 DAY)
                """)
                weekly_sessions = cursor.fetchone()["count"]
                
                # Get weekly new users (last 7 days)
                cursor.execute("""
                    SELECT COUNT(*) as count FROM students 
                    WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
                """)
                weekly_new_users = cursor.fetchone()["count"]
                
                # Get recent activity (last 4 high risk cases)
                cursor.execute("""
                    SELECT id, severity, timestamp 
                    FROM high_risk_cases 
                    ORDER BY timestamp DESC 
                    LIMIT 4
                """)
                recent_cases = cursor.fetchall()
                
                recent_activity = []
                for idx, case in enumerate(recent_cases):
                    severity = case["severity"] or "HIGH"
                    recent_activity.append({
                        "id": f"activity_{case['id']}",
                        "title": f"Risk assessment completed - {severity} risk detected",
                        "time": f"{idx + 1} hours ago"
                    })
                
                # If no real activity, add mock data
                if len(recent_activity) == 0:
                    recent_activity = [
                        {"id": "act_1", "title": "New support session completed", "time": "2 hours ago"},
                        {"id": "act_2", "title": "User wellness check-in submitted", "time": "4 hours ago"},
                        {"id": "act_3", "title": "Risk assessment completed - LOW risk", "time": "6 hours ago"},
                        {"id": "act_4", "title": "New user registration", "time": "8 hours ago"}
                    ]
                
                return jsonify({
                    "weeklySessions": weekly_sessions,
                    "weeklyNewUsers": weekly_new_users,
                    "avgSatisfaction": "4.8/5",
                    "totalGrowth": "+23%",
                    "recentActivity": recent_activity
                })
    except Exception as e:
        print(f"Trends error: {e}")
        return jsonify({
            "weeklySessions": 0,
            "weeklyNewUsers": 0,
            "avgSatisfaction": "4.8/5",
            "totalGrowth": "+23%",
            "recentActivity": []
        })


@app.route("/admin/resources", methods=["GET"])
@require_admin
def get_resources():
    """Get all resources"""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("""
                    SELECT id, title, description, category, type, read_time, url, 
                           created_by, created_at, updated_at 
                    FROM resources 
                    ORDER BY created_at DESC
                """)
                resources_data = cursor.fetchall()
                
                result = []
                for resource in resources_data:
                    result.append({
                        "id": resource["id"],
                        "title": resource["title"],
                        "description": resource["description"],
                        "category": resource["category"],
                        "type": resource["type"],
                        "readTime": resource["read_time"] or "",
                        "url": resource["url"] or "",
                        "createdBy": resource["created_by"] or "admin",
                        "createdAt": resource["created_at"].isoformat() if resource["created_at"] else None
                    })
                return jsonify(result)
    except Exception as e:
        print(f"Get resources error: {e}")
        return jsonify([])


@app.route("/admin/resources", methods=["POST"])
@require_admin
def add_resource():
    """Add a new resource"""
    data = request.json
    
    required_fields = ["title", "description", "category", "type"]
    for field in required_fields:
        if not data.get(field):
            return jsonify({"error": f"Missing required field: {field}"}), 400
    
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("""
                    INSERT INTO resources (title, description, category, type, read_time, url, created_by)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                """, (
                    data.get("title"),
                    data.get("description"),
                    data.get("category"),
                    data.get("type"),
                    data.get("readTime", ""),
                    data.get("url", ""),
                    "admin"
                ))
                resource_id = cursor.lastrowid
                
                # Fetch the created resource
                cursor.execute("SELECT * FROM resources WHERE id = %s", (resource_id,))
                resource_data = cursor.fetchone()
                
                resource = {
                    "id": resource_data["id"],
                    "title": resource_data["title"],
                    "description": resource_data["description"],
                    "category": resource_data["category"],
                    "type": resource_data["type"],
                    "readTime": resource_data["read_time"] or "",
                    "url": resource_data["url"] or "",
                    "createdAt": resource_data["created_at"].isoformat() if resource_data["created_at"] else None,
                    "createdBy": resource_data["created_by"] or "admin"
                }
                
                return jsonify({"success": True, "resource": resource}), 201
    except Exception as e:
        print(f"Add resource error: {e}")
        return jsonify({"error": "Failed to add resource"}), 500


@app.route("/admin/resources/<int:resource_id>", methods=["DELETE"])
@require_admin
def delete_resource(resource_id):
    """Delete a resource"""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("DELETE FROM resources WHERE id = %s", (resource_id,))
                if cursor.rowcount == 0:
                    return jsonify({"error": "Resource not found"}), 404
                return jsonify({"success": True})
    except Exception as e:
        print(f"Delete resource error: {e}")
        return jsonify({"error": "Failed to delete resource"}), 500


# ======================================================
# RISK-BASED RESOURCES ENDPOINT
# ======================================================
RISK_BASED_RESOURCES = {
    "low": {
        "greeting": "You're doing great! Here are some resources to keep you feeling good.",
        "helpline": None,
        "resources": [
            {
                "id": 1,
                "title": "Calming Music Playlist",
                "description": "Soothing instrumental music to help you relax and unwind.",
                "category": "music",
                "type": "audio",
                "icon": "🎵",
                "action": "Play",
                "riskLevel": "low",
                "url": "https://open.spotify.com/playlist/calm-music"
            },
            {
                "id": 2,
                "title": "Focus & Study Playlist",
                "description": "Uplifting music to boost concentration and productivity.",
                "category": "music",
                "type": "audio",
                "icon": "🎧",
                "action": "Play",
                "riskLevel": "low",
                "url": "https://open.spotify.com/playlist/focus-music"
            },
            {
                "id": 3,
                "title": "60-Second Grounding Exercise",
                "description": "Quick mindfulness exercise to anchor yourself in the present moment.",
                "category": "mindfulness",
                "type": "audio",
                "icon": "🧘",
                "action": "Start",
                "riskLevel": "low",
                "url": "#grounding-exercise"
            }
        ]
    },
    "medium": {
        "greeting": "We're here to support you. Please take a moment for yourself with these resources.",
        "helpline": None,
        "resources": [
            {
                "id": 4,
                "title": "Emotional Support Playlist",
                "description": "Uplifting and empowering music to support your emotional wellbeing.",
                "category": "music",
                "type": "audio",
                "icon": "💙",
                "action": "Play",
                "riskLevel": "medium",
                "url": "https://open.spotify.com/playlist/emotional-support"
            },
            {
                "id": 5,
                "title": "Guided Breathing Exercise",
                "description": "A 5-minute guided breathing session to calm your nervous system.",
                "category": "wellness",
                "type": "audio",
                "icon": "🌬️",
                "action": "Start",
                "riskLevel": "medium",
                "url": "#breathing-exercise"
            },
            {
                "id": 6,
                "title": "Thought-Dump Journaling",
                "description": "Free-form journaling prompts to help you express and process your feelings.",
                "category": "journaling",
                "type": "worksheet",
                "icon": "📝",
                "action": "Start",
                "riskLevel": "medium",
                "url": "#journaling-prompt"
            },
            {
                "id": 7,
                "title": "Gentle Check-In Follow-Up",
                "description": "Schedule a gentle reminder to check in with yourself later today.",
                "category": "wellness",
                "type": "tool",
                "icon": "⏰",
                "action": "Schedule",
                "riskLevel": "medium",
                "url": "#schedule-checkin"
            }
        ]
    },
    "high": {
        "greeting": "We care about you. Please reach out for support right now.",
        "helpline": {
            "title": "🚨 Get Help Now",
            "contacts": [
                {
                    "name": "KIRAN Mental Health Helpline",
                    "number": "1800-599-0019",
                    "available": "24/7",
                    "icon": "📞"
                },
                {
                    "name": "Emergency Services",
                    "number": "112",
                    "available": "24/7",
                    "icon": "🚑"
                },
                {
                    "name": "Suicide Prevention Lifeline",
                    "number": "9152987821",
                    "available": "24/7",
                    "icon": "💬"
                }
            ],
            "message": "You are not alone. Please reach out to one of these resources immediately. A trained counselor is ready to listen and support you."
        },
        "resources": [
            {
                "id": 8,
                "title": "Immediate Grounding Audio",
                "description": "Instrumental grounding exercise designed for moments of distress.",
                "category": "emergency",
                "type": "audio",
                "icon": "🎵",
                "action": "Play Now",
                "riskLevel": "high",
                "priority": True,
                "url": "#grounding-audio"
            },
            {
                "id": 9,
                "title": "Counselor Escalation",
                "description": "Connect with a school counselor or mental health professional immediately.",
                "category": "support",
                "type": "tool",
                "icon": "👥",
                "action": "Connect Now",
                "riskLevel": "high",
                "priority": True,
                "url": "#counselor-request"
            },
            {
                "id": 10,
                "title": "Safety Plan",
                "description": "Create or review your personal safety plan with guidance.",
                "category": "support",
                "type": "worksheet",
                "icon": "🛡️",
                "action": "Start",
                "riskLevel": "high",
                "url": "#safety-plan"
            }
        ]
    }
}

@app.route("/resources/<risk_level>", methods=["GET"])
def get_risk_based_resources(risk_level):
    """
    Get resources based on detected risk level
    
    Args:
        risk_level: 'low', 'medium', or 'high'
    
    Returns:
        JSON with risk-appropriate resources and helpline info for high-risk cases
    """
    if risk_level.lower() not in RISK_BASED_RESOURCES:
        return jsonify({"error": "Invalid risk level. Use 'low', 'medium', or 'high'"}), 400
    
    try:
        resources = RISK_BASED_RESOURCES[risk_level.lower()]
        
        response = {
            "riskLevel": risk_level.lower(),
            "greeting": resources["greeting"],
            "resources": resources["resources"],
            "helpline": resources["helpline"],
            "disclaimer": "⚠️ These resources are supplementary. They do not replace professional mental health care. If you're in crisis, please contact emergency services or a mental health professional immediately."
        }
        
        return jsonify(response), 200
    except Exception as e:
        print(f"Get risk-based resources error: {e}")
        return jsonify({"error": "Failed to fetch resources"}), 500

@app.route("/resources", methods=["GET"])
def get_public_resources():
    """Get all resources for public view (students)"""
    try:
        with get_db_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("""
                    SELECT id, title, description, category, type, read_time, url, 
                           created_by, created_at 
                    FROM resources 
                    ORDER BY created_at DESC
                """)
                resources_data = cursor.fetchall()
                
                result = []
                for resource in resources_data:
                    result.append({
                        "id": resource["id"],
                        "title": resource["title"],
                        "description": resource["description"],
                        "category": resource["category"],
                        "type": resource["type"],
                        "readTime": resource["read_time"] or "",
                        "url": resource["url"] or "",
                        "createdBy": resource["created_by"] or "admin",
                        "createdAt": resource["created_at"].isoformat() if resource["created_at"] else None
                    })
                return jsonify(result)
    except Exception as e:
        print(f"Get public resources error: {e}")
        return jsonify([])

# ======================================================
# RUN SERVER
# ======================================================
if __name__ == "__main__":
    app.run(debug=True)
