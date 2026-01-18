# MindGuard Database Setup Guide

This guide will help you set up the MySQL database for the MindGuard application.

## Prerequisites

- MySQL Server installed and running
- Python 3.8 or higher
- Access to MySQL command line or a MySQL client (like phpMyAdmin, MySQL Workbench, or DBeaver)

## Step 1: Install MySQL (if not already installed)

### Windows:
Download and install MySQL from: https://dev.mysql.com/downloads/installer/

### macOS:
```bash
brew install mysql
brew services start mysql
```

### Linux (Ubuntu/Debian):
```bash
sudo apt-get update
sudo apt-get install mysql-server
sudo systemctl start mysql
sudo systemctl enable mysql
```

## Step 2: Create Database and Tables

1. Open MySQL command line or your MySQL client
2. Connect to MySQL as root (or an admin user):
   ```bash
   mysql -u root -p
   ```
3. Run the database schema file:
   ```bash
   source mindguard-backend/database_schema.sql
   ```
   
   OR copy and paste the contents of `database_schema.sql` into your MySQL client and execute it.

## Step 3: Configure Database Connection

The application uses environment variables for database configuration. You can either:

### Option A: Set Environment Variables
Create a `.env` file in the `mindguard-backend` directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=mindguard_db
```

### Option B: Update app.py directly
Edit the `DB_CONFIG` dictionary in `app.py`:
```python
DB_CONFIG = {
    'host': 'localhost',
    'user': 'root',
    'password': 'Alvino@141005',
    'database': 'mindguard_db',
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor
}
```

## Step 4: Install Python Dependencies

Make sure you have all required packages:
```bash
cd mindguard-backend
pip install -r requirements.txt
```

## Step 5: Verify Database Connection

Start the Flask application:
```bash
python app.py
```

You should see:
- `✅ Database connection successful!` if the connection works
- `⚠️ Warning: Database tables not found...` if tables are missing
- `❌ Database connection failed: ...` if there's a connection error

## Step 6: Create Default Admin (Optional)

The default admin credentials are:
- Username: `admin`
- Password: `mindguard123`

The admin account will be automatically created in the database on first login.

Alternatively, you can manually insert the admin:
```sql
USE mindguard_db;

-- The password hash will be generated automatically on first login
-- Or you can generate it using bcrypt in Python first
```

## Troubleshooting

### Connection Refused
- Make sure MySQL server is running
- Check if MySQL is listening on the correct port (default: 3306)
- Verify your MySQL user has proper permissions

### Access Denied
- Check your MySQL username and password
- Ensure the MySQL user has privileges on the `mindguard_db` database:
  ```sql
  GRANT ALL PRIVILEGES ON mindguard_db.* TO 'your_user'@'localhost';
  FLUSH PRIVILEGES;
  ```

### Table Doesn't Exist
- Run the `database_schema.sql` script again
- Check if you're connected to the correct database:
  ```sql
  USE mindguard_db;
  SHOW TABLES;
  ```

## Database Structure

The database includes the following tables:

1. **students** - Stores student user accounts
2. **admins** - Stores admin user accounts
3. **high_risk_cases** - Stores risk assessment data from check-ins
4. **resources** - Stores mental health resources

## Testing the Setup

1. Register a student account through the frontend
2. Login as a student
3. Submit a check-in
4. Verify data appears in the database tables

## Notes

- All passwords are hashed using bcrypt before storage
- The database uses UTF8MB4 encoding for full Unicode support
- Foreign keys are set up for referential integrity
- Timestamps are automatically managed by MySQL

