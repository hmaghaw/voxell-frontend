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
from werkzeug.security import check_password_hash
import jwt
import datetime
from functools import wraps

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'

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
    Replace this with your actual database authentication logic
    """
    # Example database query (replace with your implementation)
    # user = db.users.find_one({'email': email, 'business_id': business_id})
    # if user and check_password_hash(user['password_hash'], password):
    #     return user
    # return None
    
    # Demo implementation
    if email == "admin@elitewellnessspa.com" and password == "spa123":
        return {
            'id': 'admin_12345',
            'email': email,
            'first_name': 'Sarah',
            'last_name': 'Manager',
            'role': 'admin',
            'permissions': ['read', 'write', 'delete', 'manage_staff', 'manage_appointments'],
            'avatar_url': None
        }
    return None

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

1. **Password Hashing**: Use `werkzeug.security.generate_password_hash()` for storing passwords
2. **JWT Secret**: Use a strong, random secret key for JWT signing
3. **HTTPS Only**: Always use HTTPS in production
4. **Rate Limiting**: Implement rate limiting to prevent brute force attacks
5. **Token Expiration**: Set appropriate token expiration times
6. **CORS**: Configure CORS properly for your frontend domain

## Integration with Frontend

Once your Flask API is running, update the endpoint URL in `secureAuth.ts`:

```typescript
const response = await fetch('https://your-flask-api.com/api/auth/login', {
  // ... rest of the configuration
});
```