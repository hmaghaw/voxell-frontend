#!/usr/bin/env python3
"""
Demo Flask server with MySQL connection handling
"""
import os
import sys
import logging
from flask import Flask, jsonify, request
from flask_cors import CORS

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

# MySQL connection configuration
MYSQL_CONFIG = {
    'host': os.getenv('MYSQL_HOST', 'localhost'),
    'user': os.getenv('MYSQL_USER', 'user'),
    'password': os.getenv('MYSQL_PASSWORD', 'password'),
    'database': os.getenv('MYSQL_DATABASE', 'appointment_db'),
    'port': int(os.getenv('MYSQL_PORT', 3306))
}

# Global database connection
db_connection = None

def get_db_connection():
    """Get database connection with error handling"""
    global db_connection
    try:
        import mysql.connector
        if db_connection is None or not db_connection.is_connected():
            db_connection = mysql.connector.connect(**MYSQL_CONFIG)
        return db_connection
    except Exception as e:
        logger.error(f"Database connection error: {e}")
        return None

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    db = get_db_connection()
    if db and db.is_connected():
        return jsonify({
            "status": "healthy",
            "database": "connected",
            "mysql_host": MYSQL_CONFIG['host'],
            "mysql_database": MYSQL_CONFIG['database']
        })
    else:
        return jsonify({
            "status": "database_unavailable",
            "message": "MySQL connection failed - container may not be running",
            "mysql_config": {
                "host": MYSQL_CONFIG['host'],
                "database": MYSQL_CONFIG['database'],
                "user": MYSQL_CONFIG['user']
            }
        }), 503

@app.route('/api/businesses', methods=['GET'])
def get_businesses():
    """Get all businesses"""
    db = get_db_connection()
    if not db:
        return jsonify({"error": "Database unavailable"}), 503
    
    try:
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM business WHERE status = 'active'")
        businesses = cursor.fetchall()
        cursor.close()
        return jsonify(businesses)
    except Exception as e:
        logger.error(f"Error fetching businesses: {e}")
        return jsonify({"error": "Database query failed"}), 500

@app.route('/api/services', methods=['GET'])
def get_services():
    """Get services, optionally filtered by business"""
    db = get_db_connection()
    if not db:
        return jsonify({"error": "Database unavailable"}), 503
    
    try:
        cursor = db.cursor(dictionary=True)
        business_id = request.args.get('businessId')
        
        if business_id:
            cursor.execute("SELECT * FROM service WHERE business_id = %s", (business_id,))
        else:
            cursor.execute("SELECT * FROM service")
        
        services = cursor.fetchall()
        cursor.close()
        return jsonify(services)
    except Exception as e:
        logger.error(f"Error fetching services: {e}")
        return jsonify({"error": "Database query failed"}), 500

@app.route('/api/customers', methods=['GET'])
def get_customers():
    """Get customers, optionally filtered by business"""
    db = get_db_connection()
    if not db:
        return jsonify({"error": "Database unavailable"}), 503
    
    try:
        cursor = db.cursor(dictionary=True)
        business_id = request.args.get('businessId')
        
        if business_id:
            cursor.execute("SELECT * FROM customer WHERE business_id = %s", (business_id,))
        else:
            cursor.execute("SELECT * FROM customer")
        
        customers = cursor.fetchall()
        cursor.close()
        return jsonify(customers)
    except Exception as e:
        logger.error(f"Error fetching customers: {e}")
        return jsonify({"error": "Database query failed"}), 500

@app.route('/api/dashboard/metrics', methods=['GET'])
def get_dashboard_metrics():
    """Get dashboard metrics"""
    db = get_db_connection()
    if not db:
        return jsonify({"error": "Database unavailable"}), 503
    
    try:
        cursor = db.cursor()
        
        # Count today's appointments
        cursor.execute("SELECT COUNT(*) FROM appointment WHERE DATE(appointment_date) = CURDATE()")
        appointments_today = cursor.fetchone()[0]
        
        # Count upcoming appointments
        cursor.execute("SELECT COUNT(*) FROM appointment WHERE appointment_date > NOW()")
        upcoming_appointments = cursor.fetchone()[0]
        
        # Count total customers
        cursor.execute("SELECT COUNT(*) FROM customer")
        total_customers = cursor.fetchone()[0]
        
        # Calculate monthly revenue (mock calculation)
        cursor.execute("SELECT SUM(CAST(s.price AS DECIMAL(10,2))) FROM appointment a JOIN service s ON a.service_id = s.service_id WHERE MONTH(a.appointment_date) = MONTH(CURDATE())")
        result = cursor.fetchone()
        monthly_revenue = float(result[0]) if result[0] else 0.0
        
        cursor.close()
        
        return jsonify({
            "appointmentsToday": str(appointments_today),
            "upcomingAppointments": str(upcoming_appointments),
            "totalCustomers": str(total_customers),
            "monthlyRevenue": f"{monthly_revenue:.2f}"
        })
    except Exception as e:
        logger.error(f"Error fetching dashboard metrics: {e}")
        return jsonify({"error": "Database query failed"}), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    host = os.getenv('HOST', '0.0.0.0')
    
    print(f"🚀 Starting Flask server on {host}:{port}")
    print(f"📊 MySQL Config: {MYSQL_CONFIG['user']}@{MYSQL_CONFIG['host']}:{MYSQL_CONFIG['port']}/{MYSQL_CONFIG['database']}")
    print("💡 Note: MySQL container must be running for full functionality")
    
    app.run(host=host, port=port, debug=False)