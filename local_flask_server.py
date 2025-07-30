#!/usr/bin/env python3
"""
Local Flask API Server for Testing Signup Functionality
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import uuid
import hashlib
import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app, origins=["*"], supports_credentials=True)

# In-memory storage for testing
users_db = []
businesses_db = []

def hash_password(password):
    """Hash password with salt"""
    salt = "elite_spa_secret"
    return hashlib.sha256((password + salt).encode()).hexdigest()

@app.route('/api/auth/signup', methods=['POST', 'OPTIONS'])
def signup():
    """User registration endpoint"""
    logger.info(f"=== SIGNUP REQUEST RECEIVED ===")
    logger.info(f"Method: {request.method}")
    logger.info(f"Headers: {dict(request.headers)}")
    
    # Handle preflight request
    if request.method == 'OPTIONS':
        logger.info("Handling OPTIONS preflight request")
        return '', 200
        
    try:
        # Get and log raw request data
        raw_data = request.get_data()
        logger.info(f"Raw request data: {raw_data}")
        
        data = request.get_json()
        logger.info(f"✅ Parsed JSON data: {data}")
        
        if not data:
            logger.error("❌ No JSON data received")
            return jsonify({
                'success': False,
                'error': 'no_data',
                'message': 'No data received'
            }), 400
        
        # Extract and validate signup data
        business_name = data.get('businessName')
        admin_name = data.get('adminName')
        email = data.get('email')
        password = data.get('password')
        admin_phone = data.get('adminPhone')
        
        logger.info(f"✅ Extracted data:")
        logger.info(f"  - Business: {business_name}")
        logger.info(f"  - Admin: {admin_name}")
        logger.info(f"  - Email: {email}")
        logger.info(f"  - Phone: {admin_phone}")
        
        # Validate required fields
        if not all([business_name, admin_name, email, password]):
            logger.error("❌ Missing required fields")
            return jsonify({
                'success': False,
                'error': 'missing_fields',
                'message': 'All fields are required'
            }), 400
        
        # Check if user already exists
        existing_user = next((u for u in users_db if u['email'] == email), None)
        if existing_user:
            logger.error(f"❌ User already exists: {email}")
            return jsonify({
                'success': False,
                'error': 'user_exists',
                'message': 'User with this email already exists'
            }), 400
        
        # Create business
        business_id = f"biz_{uuid.uuid4().hex[:8]}"
        business = {
            'id': business_id,
            'name': business_name,
            'timezone': 'America/Toronto',
            'status': 'active',
            'created_at': datetime.datetime.utcnow().isoformat()
        }
        businesses_db.append(business)
        logger.info(f"✅ Created business: {business_id}")
        
        # Create admin user
        user_id = f"user_{uuid.uuid4().hex[:8]}"
        user = {
            'id': user_id,
            'email': email,
            'full_name': admin_name,
            'phone': admin_phone,
            'role': 'admin',
            'business_id': business_id,
            'password_hash': hash_password(password),
            'permissions': ['all'],
            'is_active': True,
            'email_verified': True,
            'created_at': datetime.datetime.utcnow().isoformat()
        }
        users_db.append(user)
        logger.info(f"✅ Created user: {user_id}")
        
        # Generate access token (simple for testing)
        access_token = f"token_{uuid.uuid4().hex}"
        
        # Return success response
        response_data = {
            'success': True,
            'message': 'Account created successfully',
            'access_token': access_token,
            'admin': {
                'id': user_id,
                'email': email,
                'full_name': admin_name,
                'role': 'admin',
                'permissions': ['all']
            },
            'business': {
                'id': business_id,
                'name': business_name
            }
        }
        
        logger.info(f"✅ Signup successful for {email}")
        return jsonify(response_data), 201
        
    except Exception as e:
        logger.error(f"❌ Signup error: {e}")
        import traceback
        logger.error(f"Full traceback: {traceback.format_exc()}")
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': str(e)
        }), 500

@app.route('/api/auth/login', methods=['POST', 'OPTIONS'])
def login():
    """Login endpoint"""
    if request.method == 'OPTIONS':
        return '', 200
        
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    # Find user
    user = next((u for u in users_db if u['email'] == email), None)
    if not user or user['password_hash'] != hash_password(password):
        return jsonify({
            'success': False,
            'error': 'invalid_credentials',
            'message': 'Invalid email or password'
        }), 401
    
    # Generate token
    access_token = f"token_{uuid.uuid4().hex}"
    
    return jsonify({
        'success': True,
        'access_token': access_token,
        'admin': {
            'id': user['id'],
            'email': user['email'],
            'full_name': user['full_name'],
            'role': user['role']
        }
    })

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'users': len(users_db), 'businesses': len(businesses_db)})

if __name__ == '__main__':
    logger.info("🚀 Starting Flask API server for signup testing...")
    app.run(host='0.0.0.0', port=5001, debug=True)