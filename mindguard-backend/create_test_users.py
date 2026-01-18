#!/usr/bin/env python
"""
Script to create test users in the MindGuard database
"""

import os
import sys
from flask_bcrypt import Bcrypt
import pymysql
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database config
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_NAME', 'mindguard_db'),
    'charset': 'utf8mb4',
}

# Initialize bcrypt (without Flask app)
bcrypt = Bcrypt()

def create_test_users():
    """Create test users in the database"""
    try:
        conn = pymysql.connect(**DB_CONFIG)
        cursor = conn.cursor()
        
        # Create test student
        student_email = "student@test.com"
        student_password = "password123"
        student_hash = bcrypt.generate_password_hash(student_password).decode('utf-8')
        
        try:
            cursor.execute(
                "INSERT INTO students (email, password_hash) VALUES (%s, %s)",
                (student_email, student_hash)
            )
            print(f"✅ Created test student: {student_email} / {student_password}")
        except Exception as e:
            if "Duplicate entry" in str(e):
                print(f"ℹ️  Student {student_email} already exists")
            else:
                raise
        
        # Create test admin
        admin_username = "admin"
        admin_password = "admin123"
        admin_hash = bcrypt.generate_password_hash(admin_password).decode('utf-8')
        
        try:
            cursor.execute(
                "INSERT INTO admins (username, password_hash, email) VALUES (%s, %s, %s)",
                (admin_username, admin_hash, "admin@mindguard.ai")
            )
            print(f"✅ Created test admin: {admin_username} / {admin_password}")
        except Exception as e:
            if "Duplicate entry" in str(e):
                print(f"ℹ️  Admin {admin_username} already exists")
            else:
                raise
        
        conn.commit()
        cursor.close()
        conn.close()
        print("\n✅ Test users setup complete!")
        print("\n📝 Student Login Credentials:")
        print(f"  Email: student@test.com")
        print(f"  Password: password123")
        print("\n📝 Admin Login Credentials:")
        print(f"  Username: admin")
        print(f"  Password: admin123")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    create_test_users()
