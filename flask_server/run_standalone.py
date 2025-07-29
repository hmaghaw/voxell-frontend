#!/usr/bin/env python3
"""
Standalone Flask server that works without MySQL for demo purposes
"""
import os
import sys
from flask import Flask, jsonify, request
from flask_cors import CORS

# Create Flask app
app = Flask(__name__)
CORS(app)

# Mock data based on your sample data
mock_businesses = [
    {"business_id": 1, "name": "Luxe Hair Studio", "timezone": "America/New_York", "status": "active"},
    {"business_id": 2, "name": "TechGadgets Inc.", "timezone": "America/Los_Angeles", "status": "active"},
    {"business_id": 3, "name": "Wellness Medical Center", "timezone": "America/Chicago", "status": "active"},
    {"business_id": 4, "name": "IdeationMax", "timezone": "America/New_York", "status": "active"},
    {"business_id": 5, "name": "CodeCraft Solutions", "timezone": "America/Chicago", "status": "active"},
    {"business_id": 6, "name": "Digital Innovators", "timezone": "America/Los_Angeles", "status": "active"}
]

mock_services = [
    {"service_id": 1, "business_id": 1, "name": "Women's Haircut", "price": "75.00", "duration_minutes": 90},
    {"service_id": 2, "business_id": 1, "name": "Men's Haircut", "price": "40.00", "duration_minutes": 30},
    {"service_id": 3, "business_id": 1, "name": "Hair Coloring", "price": "150.00", "duration_minutes": 180},
    {"service_id": 6, "business_id": 2, "name": "Virus Removal", "price": "99.99", "duration_minutes": 120},
    {"service_id": 7, "business_id": 2, "name": "Data Recovery", "price": "199.99", "duration_minutes": 180},
    {"service_id": 9, "business_id": 3, "name": "General Check-up", "price": "150.00", "duration_minutes": 30}
]

mock_customers = [
    {"customer_id": 1, "business_id": 1, "customer_phone": "+12025551001", "first_name": "John", "last_name": "Smith", "email": "john.smith@example.com"},
    {"customer_id": 2, "business_id": 1, "customer_phone": "+12025551002", "first_name": "Sarah", "last_name": "Johnson", "email": "sarah.j@example.com"},
    {"customer_id": 4, "business_id": 2, "customer_phone": "+18185551001", "first_name": "David", "last_name": "Wilson", "email": "david.w@example.com"}
]

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "database": "mock_data_ready",
        "message": "Flask server running with sample data"
    })

@app.route('/api/businesses', methods=['GET'])
def get_businesses():
    return jsonify(mock_businesses)

@app.route('/api/services', methods=['GET'])
def get_services():
    from flask import request
    business_id = request.args.get('businessId')
    if business_id:
        filtered_services = [s for s in mock_services if s['business_id'] == int(business_id)]
        return jsonify(filtered_services)
    return jsonify(mock_services)

@app.route('/api/customers', methods=['GET'])
def get_customers():
    business_id = request.args.get('businessId')
    if business_id:
        filtered_customers = [c for c in mock_customers if c['business_id'] == int(business_id)]
        return jsonify(filtered_customers)
    return jsonify(mock_customers)

@app.route('/api/dashboard/metrics', methods=['GET'])
def get_dashboard_metrics():
    return jsonify({
        "appointmentsToday": "2",
        "upcomingAppointments": "8",
        "totalCustomers": "7",
        "monthlyRevenue": "1250.00"
    })

@app.route('/api/business-hours', methods=['GET'])
def get_business_hours():
    return jsonify([
        {"business_hours_id": 1, "business_id": 1, "day_of_week": 0, "open_time": "09:00:00", "close_time": "19:00:00", "is_closed": False},
        {"business_hours_id": 2, "business_id": 1, "day_of_week": 1, "open_time": "09:00:00", "close_time": "19:00:00", "is_closed": False}
    ])

@app.route('/api/translations', methods=['GET'])
def get_translations():
    return jsonify({
        "data": [
            {"translation_id": 1, "phrase": "Welcome", "language_code": "en", "translated_phrase": "Welcome to our business"},
            {"translation_id": 2, "phrase": "Welcome", "language_code": "ar", "translated_phrase": "مرحبا بكم في عملنا"}
        ]
    })

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    host = os.getenv('HOST', '0.0.0.0')
    
    print(f"Starting Flask server with mock data on {host}:{port}")
    print("This server provides sample appointment data without requiring MySQL")
    
    app.run(host=host, port=port, debug=False)