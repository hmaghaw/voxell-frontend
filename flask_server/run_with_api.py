#!/usr/bin/env python3
"""
Flask server using external appointment API
"""
import os
import logging
from flask import Flask, jsonify, request
from flask_cors import CORS
from api_client import api_client

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "api_endpoint": "https://2b474c57fe64.ngrok-free.app",
        "message": "Connected to external appointment API"
    })

@app.route('/api/businesses', methods=['GET'])
def get_businesses():
    """Get all businesses"""
    try:
        businesses = api_client.get_businesses()
        return jsonify(businesses)
    except Exception as e:
        logger.error(f"Error fetching businesses: {e}")
        return jsonify({"error": "Failed to fetch businesses"}), 500

@app.route('/api/services', methods=['GET'])
def get_services():
    """Get services for a business"""
    try:
        business_id = request.args.get('businessId', 1, type=int)
        language = request.args.get('language', 'en')
        
        logger.info(f"Fetching services for business_id={business_id}, language={language}")
        services = api_client.get_services(business_id, language)
        
        return jsonify(services)
    except Exception as e:
        logger.error(f"Error fetching services: {e}")
        return jsonify({"error": "Failed to fetch services"}), 500

@app.route('/api/customers', methods=['GET'])
def get_customers():
    """Get customers for a business"""
    try:
        business_id = request.args.get('businessId', 1, type=int)
        customers = api_client.get_customers(business_id)
        return jsonify(customers)
    except Exception as e:
        logger.error(f"Error fetching customers: {e}")
        return jsonify({"error": "Failed to fetch customers"}), 500

@app.route('/api/dashboard/metrics', methods=['GET'])
def get_dashboard_metrics():
    """Get dashboard metrics"""
    try:
        business_id = request.args.get('businessId', 1, type=int)
        metrics = api_client.get_dashboard_metrics(business_id)
        return jsonify(metrics)
    except Exception as e:
        logger.error(f"Error fetching dashboard metrics: {e}")
        return jsonify({"error": "Failed to fetch metrics"}), 500

@app.route('/api/test-services', methods=['GET'])
def test_services():
    """Test endpoint to verify services API connection"""
    try:
        business_id = 1
        language = "en"
        
        logger.info(f"Testing services API with business_id={business_id}, language={language}")
        services = api_client.get_services(business_id, language)
        
        return jsonify({
            "test_status": "success",
            "business_id": business_id,
            "language": language,
            "services_count": len(services),
            "services": services
        })
    except Exception as e:
        logger.error(f"Test failed: {e}")
        return jsonify({
            "test_status": "failed",
            "error": str(e)
        }), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    host = os.getenv('HOST', '0.0.0.0')
    
    print(f"🚀 Starting Flask server on {host}:{port}")
    print(f"🔗 Connected to API: https://2b474c57fe64.ngrok-free.app")
    print(f"📋 Services endpoint: /api/business/services")
    
    app.run(host=host, port=port, debug=False)