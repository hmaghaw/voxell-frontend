# Flask API Specification for Elite Wellness Spa Authentication

## Authentication Endpoint

**URL:** `POST /api/auth/login`

### Request Headers
```
Content-Type: application/json
X-Domain: {client_domain}
User-Agent: EliteWellnessSpa/1.0
```

### Request Payload
```json
{
  "email": "admin@elitewellnessspa.com",
  "password": "spa123",
  "business_id": "1",
  "business_type": "wellness_spa",
  "client_type": "spa_admin_portal"
}
```

#### Payload Fields:
- `email` (string, required): Admin/user email address
- `password` (string, required): User password (will be hashed on your server)
- `business_id` (string, optional): Specific business ID for multi-tenant setup
- `business_type` (string): Always "wellness_spa" for spa applications
- `client_type` (string): Always "spa_admin_portal" for admin access

### Success Response (200 OK)
```json
{
  "success": true,
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "Bearer",
  "expires_in": 86400,
  "admin": {
    "id": "admin_12345",
    "email": "admin@elitewellnessspa.com",
    "first_name": "Sarah",
    "last_name": "Manager",
    "full_name": "Sarah Manager",
    "role": "admin",
    "permissions": ["read", "write", "delete", "manage_staff", "manage_appointments"],
    "avatar_url": "https://example.com/avatar.jpg"
  },
  "business": {
    "id": "1",
    "name": "Elite Wellness Spa",
    "type": "wellness_spa",
    "timezone": "America/New_York",
    "status": "active",
    "subscription_tier": "premium"
  }
}
```

### Error Response (401 Unauthorized)
```json
{
  "success": false,
  "error": "invalid_credentials",
  "message": "Invalid email or password",
  "error_code": 4001
}
```

### Error Response (403 Forbidden)
```json
{
  "success": false,
  "error": "account_suspended",
  "message": "Account has been suspended. Contact support.",
  "error_code": 4003
}
```

### Error Response (429 Too Many Requests)
```json
{
  "success": false,
  "error": "rate_limit_exceeded",
  "message": "Too many login attempts. Try again in 15 minutes.",
  "retry_after": 900,
  "error_code": 4029
}
```

## Flask Implementation Example

```python
from flask import Flask, request, jsonify
from werkzeug.security import check_password_hash, generate_password_hash
import jwt
import datetime
import hashlib
import secrets
from functools import wraps

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'

# Password hashing configuration
HASH_METHOD = 'pbkdf2:sha256'  # Strong hashing algorithm
SALT_LENGTH = 32

@app.route('/api/auth/login', methods=['POST'])
def authenticate_admin():
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data or not data.get('email') or not data.get('password'):
            return jsonify({
                'success': False,
                'error': 'missing_credentials',
                'message': 'Email and password are required',
                'error_code': 4000
            }), 400
        
        email = data.get('email')
        password = data.get('password')
        business_id = data.get('business_id', '1')
        
        # Authenticate user (replace with your database logic)
        user = authenticate_user(email, password, business_id)
        
        if not user:
            return jsonify({
                'success': False,
                'error': 'invalid_credentials',
                'message': 'Invalid email or password',
                'error_code': 4001
            }), 401
        
        # Generate JWT token
        token_payload = {
            'user_id': user['id'],
            'email': user['email'],
            'business_id': business_id,
            'role': user['role'],
            'exp': datetime.datetime.utcnow() + datetime.timedelta(hours=24),
            'iat': datetime.datetime.utcnow()
        }
        
        access_token = jwt.encode(token_payload, app.config['SECRET_KEY'], algorithm='HS256')
        
        # Get business info
        business = get_business_info(business_id)
        
        return jsonify({
            'success': True,
            'access_token': access_token,
            'token_type': 'Bearer',
            'expires_in': 86400,
            'admin': {
                'id': user['id'],
                'email': user['email'],
                'first_name': user['first_name'],
                'last_name': user['last_name'],
                'full_name': f"{user['first_name']} {user['last_name']}",
                'role': user['role'],
                'permissions': user['permissions'],
                'avatar_url': user.get('avatar_url')
            },
            'business': {
                'id': business['id'],
                'name': business['name'],
                'type': 'wellness_spa',
                'timezone': business['timezone'],
                'status': business['status'],
                'subscription_tier': business.get('subscription_tier', 'basic')
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': 'server_error',
            'message': 'Internal server error',
            'error_code': 5000
        }), 500

def authenticate_user(email, password, business_id):
    """
    Secure user authentication with encrypted password verification
    """
    try:
        # Query user from database (replace with your actual DB query)
        user = get_user_from_database(email, business_id)
        
        if not user:
            return None
            
        # Verify the password against the stored hash
        if check_password_hash(user['password_hash'], password):
            # Remove password hash from returned user data
            user_data = {k: v for k, v in user.items() if k != 'password_hash'}
            return user_data
        
        return None
        
    except Exception as e:
        print(f"Authentication error: {e}")
        return None

def get_user_from_database(email, business_id):
    """
    Database query to get user with encrypted password
    Replace this with your actual database implementation
    """
    # Example with SQLAlchemy:
    # user = User.query.filter_by(email=email, business_id=business_id, active=True).first()
    # return user.to_dict() if user else None
    
    # Example with MongoDB:
    # user = db.users.find_one({'email': email, 'business_id': business_id, 'active': True})
    # return user
    
    # Demo implementation with hashed password
    demo_users = {
        "admin@elitewellnessspa.com": {
            'id': 'admin_12345',
            'email': 'admin@elitewellnessspa.com',
            'password_hash': generate_password_hash('spa123', method=HASH_METHOD),  # Encrypted password
            'first_name': 'Sarah',
            'last_name': 'Manager',
            'role': 'admin',
            'permissions': ['read', 'write', 'delete', 'manage_staff', 'manage_appointments'],
            'avatar_url': None,
            'business_id': business_id,
            'active': True,
            'created_at': '2024-01-15T10:00:00Z'
        },
        "manager@elitewellnessspa.com": {
            'id': 'manager_67890',
            'email': 'manager@elitewellnessspa.com', 
            'password_hash': generate_password_hash('manager123', method=HASH_METHOD),
            'first_name': 'John',
            'last_name': 'Smith',
            'role': 'manager',
            'permissions': ['read', 'write', 'manage_appointments'],
            'avatar_url': None,
            'business_id': business_id,
            'active': True
        }
    }
    
    return demo_users.get(email)

def create_user_account(user_data):
    """
    Create new user account with encrypted password
    """
    # Hash the password before storing
    password_hash = generate_password_hash(
        user_data['password'], 
        method=HASH_METHOD
    )
    
    # Store user with encrypted password (never store plain text)
    user_record = {
        'id': generate_user_id(),
        'email': user_data['email'],
        'password_hash': password_hash,  # Encrypted password
        'first_name': user_data['first_name'],
        'last_name': user_data['last_name'],
        'role': user_data.get('role', 'staff'),
        'business_id': user_data['business_id'],
        'permissions': get_default_permissions(user_data.get('role', 'staff')),
        'active': True,
        'created_at': datetime.datetime.utcnow().isoformat()
    }
    
    # Save to database (replace with your DB logic)
    # db.users.insert_one(user_record)
    
    return user_record

def generate_user_id():
    """Generate unique user ID"""
    return f"user_{secrets.token_hex(8)}"

def get_default_permissions(role):
    """Get default permissions based on role"""
    role_permissions = {
        'admin': ['read', 'write', 'delete', 'manage_staff', 'manage_appointments', 'manage_business'],
        'manager': ['read', 'write', 'manage_appointments', 'view_reports'],
        'staff': ['read', 'manage_own_appointments']
    }
    return role_permissions.get(role, ['read'])

def get_business_info(business_id):
    """
    Replace this with your actual business lookup logic
    """
    return {
        'id': business_id,
        'name': 'Elite Wellness Spa',
        'timezone': 'America/New_York',
        'status': 'active',
        'subscription_tier': 'premium'
    }

if __name__ == '__main__':
    app.run(debug=True)
```

## Security Considerations

### 1. **Password Encryption (CRITICAL)**
```python
# ALWAYS hash passwords before storing in database
from werkzeug.security import generate_password_hash, check_password_hash

# When creating user account:
password_hash = generate_password_hash(plain_password, method='pbkdf2:sha256')

# When verifying login:
is_valid = check_password_hash(stored_hash, provided_password)
```

### 2. **Database Schema for Users Table**
```sql
CREATE TABLE users (
    id VARCHAR(50) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,  -- NEVER store plain passwords
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    role VARCHAR(50) DEFAULT 'staff',
    business_id VARCHAR(50),
    permissions JSON,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 3. **Additional Security Measures**
- **JWT Secret**: Use a strong, random secret key for JWT signing
- **HTTPS Only**: Always use HTTPS in production
- **Rate Limiting**: Implement rate limiting to prevent brute force attacks
- **Token Expiration**: Set appropriate token expiration times (24 hours recommended)
- **CORS**: Configure CORS properly for your frontend domain
- **SQL Injection**: Use parameterized queries or ORM
- **Password Policy**: Enforce strong password requirements (min 8 chars, mixed case, numbers)

### 4. **Environment Variables for Production**
```bash
# .env file
DATABASE_URL=your_database_connection_string
JWT_SECRET_KEY=your_super_secure_random_secret_key
FLASK_ENV=production
BCRYPT_ROUNDS=12
```

## Integration with Frontend

Once your Flask API is running, update the endpoint URL in `secureAuth.ts`:

```typescript
const response = await fetch('https://your-flask-api.com/api/auth/login', {
  // ... rest of the configuration
});
```