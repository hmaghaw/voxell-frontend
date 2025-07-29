#!/usr/bin/env python3
"""
Flask backend for Elite Wellness Spa appointment management system.
Provides appointment search API compatible with the calendar frontend.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timedelta
from dateutil import parser
import os
import psycopg2
from psycopg2.extras import RealDictCursor
import json

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Database connection
def get_db_connection():
    """Get PostgreSQL database connection"""
    try:
        conn = psycopg2.connect(
            host=os.getenv('PGHOST', 'localhost'),
            database=os.getenv('PGDATABASE', 'replit'),
            user=os.getenv('PGUSER', 'replit'),
            password=os.getenv('PGPASSWORD', ''),
            port=os.getenv('PGPORT', '5432')
        )
        return conn
    except Exception as e:
        print(f"Database connection error: {e}")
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
        conn = get_db_connection()
        if not conn:
            return jsonify({
                "success": False,
                "error": {
                    "code": "DATABASE_ERROR",
                    "message": "Unable to connect to database"
                }
            }), 500
            
        try:
            # Build SQL query
            query = """
                SELECT 
                    a.appointment_id as "appointmentId",
                    a.start_time as "startTime",
                    a.end_time as "endTime", 
                    a.status,
                    a.notes,
                    a.call_transcript as "callTranscript",
                    json_build_object(
                        'customerId', c.customer_id,
                        'firstName', c.first_name,
                        'lastName', c.last_name,
                        'customerPhone', c.customer_phone,
                        'email', c.email
                    ) as customer,
                    json_build_object(
                        'serviceId', s.service_id,
                        'name', s.name,
                        'description', s.description,
                        'price', s.price,
                        'durationMinutes', s.duration_minutes
                    ) as service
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
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                cur.execute(query, params)
                rows = cur.fetchall()
                
                # Convert to list of dictionaries
                appointments = []
                for row in rows:
                    appointment = dict(row)
                    # Convert datetime objects to ISO strings
                    if appointment['startTime']:
                        appointment['startTime'] = appointment['startTime'].isoformat() + 'Z'
                    if appointment['endTime']:  
                        appointment['endTime'] = appointment['endTime'].isoformat() + 'Z'
                    appointments.append(appointment)
                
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
        conn = get_db_connection()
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