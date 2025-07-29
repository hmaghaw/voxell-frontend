#!/usr/bin/env python3
"""
Flask backend for appointment management system.
Supports both appointment_db and call_history MySQL databases.
"""

from flask import Flask, request, jsonify, render_template_string
from flask_cors import CORS
from datetime import datetime, timedelta
from dateutil import parser
import os
import mysql.connector
from mysql.connector import Error
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Database connections
def get_appointment_db_connection():
    """Get appointment_db MySQL database connection"""
    try:
        conn = mysql.connector.connect(
            host=os.getenv('MYSQL_HOST', 'localhost'),
            database='appointment_db',
            user=os.getenv('MYSQL_USER', 'root'),
            password=os.getenv('MYSQL_PASSWORD', ''),
            port=os.getenv('MYSQL_PORT', '3306'),
            charset='utf8mb4',
            collation='utf8mb4_unicode_ci'
        )
        return conn
    except Error as e:
        print(f"Appointment DB connection error: {e}")
        return None

def get_call_history_db_connection():
    """Get call_history MySQL database connection"""
    try:
        conn = mysql.connector.connect(
            host=os.getenv('MYSQL_HOST', 'localhost'),
            database='call_history',
            user=os.getenv('MYSQL_USER', 'root'),
            password=os.getenv('MYSQL_PASSWORD', ''),
            port=os.getenv('MYSQL_PORT', '3306'),
            charset='utf8mb4',
            collation='utf8mb4_unicode_ci'
        )
        return conn
    except Error as e:
        print(f"Call history DB connection error: {e}")
        return None

def get_call_transcript_for_customer(customer_phone):
    """Get call transcript from call_history database for a customer phone number"""
    try:
        conn = get_call_history_db_connection()
        if not conn:
            return None
            
        cursor = conn.cursor(dictionary=True)
        
        # Get the most recent call conversation for this phone number
        query = """
            SELECT cc.content, cc.role, cm.meta
            FROM call_conversation cc
            INNER JOIN call_meta cm ON cc.call_sid = cm.call_sid
            WHERE JSON_EXTRACT(cm.meta, '$.from') = %s 
               OR JSON_EXTRACT(cm.meta, '$.to') = %s
            ORDER BY cc.created_at DESC
            LIMIT 10
        """
        
        cursor.execute(query, [customer_phone, customer_phone])
        rows = cursor.fetchall()
        
        if rows:
            # Build conversation transcript
            transcript_parts = []
            for row in rows:
                if row['content'] and row['role']:
                    role_label = "Customer" if row['role'] == 'user' else "Staff"
                    transcript_parts.append(f"{role_label}: {row['content']}")
            
            cursor.close()
            conn.close()
            return "\n".join(transcript_parts)
            
        cursor.close()
        conn.close()
        return None
        
    except Exception as e:
        print(f"Error getting call transcript: {e}")
        return None

@app.route('/api/appointments/search', methods=['GET'])
def search_appointments():
    """
    Search appointments by date range and business ID
    
    Query Parameters:
    - startDate: Start date (YYYY-MM-DD)
    - endDate: End date (YYYY-MM-DD)  
    - businessId: Business identifier
    - viewType: Calendar view type (day/week/month)
    - status: Filter by appointment status (optional)
    - serviceId: Filter by service ID (optional)
    """
    try:
        # Get query parameters
        start_date = request.args.get('startDate')
        end_date = request.args.get('endDate') 
        business_id = request.args.get('businessId', '1')
        view_type = request.args.get('viewType', 'week')
        status = request.args.get('status')
        service_id = request.args.get('serviceId')
        
        # Validate required parameters
        if not start_date or not end_date:
            return jsonify({
                "success": False,
                "error": {
                    "code": "MISSING_PARAMETERS",
                    "message": "startDate and endDate are required",
                    "details": {
                        "startDate": start_date,
                        "endDate": end_date
                    }
                }
            }), 400
            
        # Validate date format
        try:
            start_dt = parser.parse(start_date).date()
            end_dt = parser.parse(end_date).date()
        except ValueError as e:
            return jsonify({
                "success": False,
                "error": {
                    "code": "INVALID_DATE_FORMAT",
                    "message": "Dates must be in YYYY-MM-DD format",
                    "details": str(e)
                }
            }), 400
            
        # Validate date range
        if start_dt > end_dt:
            return jsonify({
                "success": False,
                "error": {
                    "code": "INVALID_DATE_RANGE", 
                    "message": "Start date cannot be after end date",
                    "details": {
                        "startDate": start_date,
                        "endDate": end_date
                    }
                }
            }), 400
        
        # Get database connection
        conn = get_appointment_db_connection()
        if not conn:
            return jsonify({
                "success": False,
                "error": {
                    "code": "DATABASE_ERROR",
                    "message": "Unable to connect to appointment database"
                }
            }), 500
            
        try:
            # Build SQL query for MySQL
            query = """
                SELECT 
                    a.appointment_id as appointmentId,
                    a.start_time as startTime,
                    a.end_time as endTime, 
                    a.status,
                    a.notes,
                    c.customer_id as customerId,
                    c.first_name as customerFirstName,
                    c.last_name as customerLastName,
                    c.customer_phone as customerPhone,
                    c.email as customerEmail,
                    c.language as customerLanguage,
                    s.service_id as serviceId,
                    s.name as serviceName,
                    s.description as serviceDescription,
                    s.price as servicePrice,
                    s.duration_minutes as serviceDurationMinutes
                FROM appointment a
                INNER JOIN customer c ON a.customer_id = c.customer_id
                INNER JOIN service s ON a.service_id = s.service_id
                WHERE a.business_id = %s
                    AND DATE(a.start_time) >= %s
                    AND DATE(a.start_time) <= %s
            """
            
            params = [business_id, start_date, end_date]
            
            # Add optional filters
            if status:
                query += " AND a.status = %s"
                params.append(status)
                
            if service_id:
                query += " AND a.service_id = %s"
                params.append(service_id)
                
            query += " ORDER BY a.start_time ASC"
            
            # Execute query
            cursor = conn.cursor(dictionary=True)
            cursor.execute(query, params)
            rows = cursor.fetchall()
            
            # Convert to proper format and get call transcripts
            appointments = []
            for row in rows:
                # Get call transcript from call_history database
                call_transcript = get_call_transcript_for_customer(row['customerPhone'])
                
                appointment = {
                    'appointmentId': row['appointmentId'],
                    'startTime': row['startTime'].isoformat() + 'Z' if row['startTime'] else None,
                    'endTime': row['endTime'].isoformat() + 'Z' if row['endTime'] else None,
                    'status': row['status'],
                    'notes': row['notes'],
                    'callTranscript': call_transcript,
                    'customer': {
                        'customerId': row['customerId'],
                        'firstName': row['customerFirstName'],
                        'lastName': row['customerLastName'],
                        'customerPhone': row['customerPhone'],
                        'email': row['customerEmail'],
                        'language': row['customerLanguage']
                    },
                    'service': {
                        'serviceId': row['serviceId'],
                        'name': row['serviceName'],
                        'description': row['serviceDescription'],
                        'price': str(row['servicePrice']) if row['servicePrice'] else '0.00',
                        'durationMinutes': row['serviceDurationMinutes']
                    }
                }
                appointments.append(appointment)
            
            cursor.close()
                
                # Build response
                response = {
                    "success": True,
                    "data": appointments,
                    "metadata": {
                        "totalCount": len(appointments),
                        "dateRange": {
                            "start": start_date,
                            "end": end_date
                        },
                        "viewType": view_type,
                        "businessId": business_id,
                        "filters": {
                            "status": status,
                            "serviceId": service_id
                        }
                    }
                }
                
                return jsonify(response), 200
                
        finally:
            conn.close()
            
    except Exception as e:
        print(f"API Error: {e}")
        return jsonify({
            "success": False,
            "error": {
                "code": "INTERNAL_SERVER_ERROR",
                "message": str(e)
            }
        }), 500

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    try:
        conn = get_appointment_db_connection()
        if conn:
            conn.close()
            db_status = "connected"
        else:
            db_status = "disconnected"
            
        return jsonify({
            "status": "healthy",
            "database": db_status,
            "timestamp": datetime.now().isoformat()
        }), 200
    except Exception as e:
        return jsonify({
            "status": "unhealthy", 
            "error": str(e),
            "timestamp": datetime.now().isoformat()
        }), 500

# Management APIs

@app.route('/api/businesses', methods=['GET'])
def get_businesses():
    """Get all businesses"""
    try:
        conn = get_appointment_db_connection()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM business ORDER BY name")
        businesses = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return jsonify({"success": True, "data": businesses})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/services', methods=['GET'])
def get_services():
    """Get all services with translations"""
    business_id = request.args.get('businessId', type=int)
    language = request.args.get('language', 'en')
    
    try:
        conn = get_appointment_db_connection()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor(dictionary=True)
        
        # Get services with translations
        query = """
            SELECT 
                s.service_id, s.business_id, s.name, s.description,
                s.duration_minutes, s.price, s.is_active,
                s.buffer_before_minutes, s.buffer_after_minutes,
                st.name as translated_name,
                st.description as translated_description
            FROM service s
            LEFT JOIN service_translation st ON s.service_id = st.service_id 
                AND st.language_code = %s
            WHERE s.business_id = %s
            ORDER BY s.name
        """
        
        cursor.execute(query, [language, business_id])
        services = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return jsonify({"success": True, "data": services})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/customers', methods=['GET'])
def get_customers():
    """Get all customers for a business"""
    business_id = request.args.get('businessId', type=int)
    
    try:
        conn = get_appointment_db_connection()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT * FROM customer 
            WHERE business_id = %s 
            ORDER BY first_name, last_name
        """, [business_id])
        customers = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return jsonify({"success": True, "data": customers})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/business-hours', methods=['GET'])
def get_business_hours():
    """Get business hours"""
    business_id = request.args.get('businessId', type=int)
    
    try:
        conn = get_appointment_db_connection()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT * FROM business_hours 
            WHERE business_id = %s 
            ORDER BY day_of_week
        """, [business_id])
        hours = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return jsonify({"success": True, "data": hours})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/translations', methods=['GET'])
def get_translations():
    """Get all translations"""
    language = request.args.get('language', 'en')
    
    try:
        conn = get_appointment_db_connection()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT * FROM translations 
            WHERE language_code = %s
            ORDER BY phrase
        """, [language])
        translations = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return jsonify({"success": True, "data": translations})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/business-phones', methods=['GET'])
def get_business_phones():
    """Get business phone numbers"""
    business_id = request.args.get('businessId', type=int)
    
    try:
        conn = get_appointment_db_connection()
        if not conn:
            return jsonify({"error": "Database connection failed"}), 500
            
        cursor = conn.cursor(dictionary=True)
        cursor.execute("""
            SELECT * FROM business_phone 
            WHERE business_id = %s
            ORDER BY is_primary DESC, business_phone
        """, [business_id])
        phones = cursor.fetchall()
        
        cursor.close()
        conn.close()
        
        return jsonify({"success": True, "data": phones})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/appointments/demo', methods=['GET'])
def demo_data():
    """Demo endpoint with sample appointment data for testing"""
    demo_appointments = [
        {
            "appointmentId": 23,
            "startTime": "2025-07-15T13:00:00.000Z",
            "endTime": "2025-07-15T14:30:00.000Z",
            "status": "scheduled",
            "notes": "First time client",
            "callTranscript": "Customer: Hi, I'd like to book a facial treatment please.\nStaff: Of course! I can help you with that. What date and time would work best for you?\nCustomer: How about July 15th around 1pm?\nStaff: Perfect! I have a 1:00 PM slot available on July 15th for our Facial Treatment. That's a 90-minute service for $85.\nCustomer: That sounds great! My name is Sarah Johnson.\nStaff: Excellent Sarah! I've booked you for July 15th at 1:00 PM for our Facial Treatment. Is this the best number to reach you at?\nCustomer: Yes, this number is perfect. Thank you so much!\nStaff: You're welcome! We look forward to seeing you at Elite Wellness Spa.",
            "customer": {
                "customerId": 15,
                "firstName": "Sarah",
                "lastName": "Johnson",
                "customerPhone": "+1234567890",
                "email": "sarah@example.com"
            },
            "service": {
                "serviceId": 5,
                "name": "Facial Treatment",
                "description": "Rejuvenating facial treatment for healthy skin",
                "price": "85.00",
                "durationMinutes": 90
            }
        },
        {
            "appointmentId": 24,
            "startTime": "2025-07-16T17:00:00.000Z",
            "endTime": "2025-07-16T18:30:00.000Z",
            "status": "confirmed",
            "notes": null,
            "callTranscript": null,
            "customer": {
                "customerId": 16,
                "firstName": "Michael",
                "lastName": "Brown",
                "customerPhone": "+1234567891",
                "email": "michael@example.com"
            },
            "service": {
                "serviceId": 2,
                "name": "Deep Tissue Massage",
                "description": "Therapeutic massage for muscle tension relief",
                "price": "120.00",
                "durationMinutes": 60
            }
        }
    ]
    
    return jsonify({
        "success": True,
        "data": demo_appointments,
        "metadata": {
            "totalCount": len(demo_appointments),
            "dateRange": {
                "start": "2025-07-15",
                "end": "2025-07-21"
            },
            "viewType": "demo",
            "businessId": "1"
        }
    })

if __name__ == '__main__':
    port = int(os.getenv('PORT', 8000))
    debug = os.getenv('FLASK_ENV') == 'development'
    
    print(f"Starting Flask server on port {port}")
    print(f"Debug mode: {debug}")
    print(f"Database URL: {os.getenv('DATABASE_URL', 'Not configured')}")
    
    app.run(host='0.0.0.0', port=port, debug=debug)