# CORS Solution for Elite Wellness Spa Authentication

## The Problem
Your frontend (Elite Wellness Spa) and Flask API are on different domains:
- **Frontend**: `https://your-spa-domain.com` (or Replit domain)
- **Flask API**: `https://your-flask-api.herokuapp.com`

Browsers block cross-domain requests for security, causing authentication to fail.

## The Solution: Configure CORS in Flask

### 1. Install Flask-CORS
```bash
pip install flask-cors
```

### 2. Configure CORS in Your Flask API
```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import os

app = Flask(__name__)

# **CRITICAL: Configure CORS for your spa frontend**
CORS(app, 
     origins=[
         "https://1b508cc8-944c-4d37-9ed6-0934fa85b53c-00-2jwasb0kbfe30.spock.replit.dev",     # Your frontend domain
         "https://coffeehome.ca",             # Custom domain example
         "https://*.replit.app",              # Replit production domains
         "https://*.replit.dev",              # Replit development domains
         "http://localhost:3000",             # Local development (if needed)
         "http://localhost:5000",             # Local development (if needed)
     ],
     methods=['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
     allow_headers=[
         'Content-Type', 
         'Authorization', 
         'X-Domain', 
         'Accept', 
         'Origin'
     ],
     supports_credentials=True)

# Your existing Flask routes...
@app.route('/api/auth/social/callback', methods=['POST'])
def handle_social_callback():
    # Your OAuth handling code...
    pass
```

### 3. Environment-Based CORS Configuration
```python
# More flexible CORS setup using environment variables
allowed_origins = os.getenv('ALLOWED_ORIGINS', '').split(',')
if not allowed_origins or allowed_origins == ['']:
    # Default development origins
    allowed_origins = [
        "http://localhost:3000",
        "http://localhost:5000", 
        "https://*.replit.dev"
    ]

CORS(app, origins=allowed_origins, supports_credentials=True)
```

### 4. Frontend Fetch Configuration
```typescript
// In your auth-callback.tsx
const socialAuthResponse = await fetch('https://your-flask-api.herokuapp.com/api/auth/social/callback', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Origin': window.location.origin,  // Important for CORS
  },
  mode: 'cors',              // Enable CORS
  credentials: 'include',    // Include cookies if needed
  body: JSON.stringify({
    provider: 'google',
    code: code,
    state: state,
    redirect_uri: `${window.location.origin}/auth/callback/google`
  })
});
```

## Alternative Solutions

### Option 1: Proxy Through Your Frontend Server
If you can't modify the Flask API, proxy requests through your frontend server:

```typescript
// Instead of calling Flask API directly, call your own backend
const socialAuthResponse = await fetch('/api/proxy/social/callback', {
  method: 'POST',
  body: JSON.stringify({ provider, code, state, redirect_uri })
});
```

### Option 2: Same-Domain Deployment
Deploy both frontend and Flask API on the same domain:
- **Frontend**: `https://elitewellnessspa.com`
- **Flask API**: `https://elitewellnessspa.com/api`

### Option 3: Use a Backend Proxy Service
Use services like:
- **Vercel API Routes**
- **Netlify Functions** 
- **AWS Lambda**

## Testing CORS Configuration

### 1. Check Preflight Requests
```bash
curl -X OPTIONS \
  -H "Origin: https://your-spa-domain.com" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  https://your-flask-api.herokuapp.com/api/auth/social/callback
```

Expected response headers:
```
Access-Control-Allow-Origin: https://your-spa-domain.com
Access-Control-Allow-Methods: POST, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

### 2. Test Actual Request
```bash
curl -X POST \
  -H "Origin: https://your-spa-domain.com" \
  -H "Content-Type: application/json" \
  -d '{"provider":"google","code":"test","state":"test"}' \
  https://your-flask-api.herokuapp.com/api/auth/social/callback
```

## Security Considerations

### 1. Restrict Origins
```python
# ❌ DON'T: Allow all origins (security risk)
CORS(app, origins="*")

# ✅ DO: Specify exact domains
CORS(app, origins=[
    "https://your-spa-domain.com",
    "https://coffeehome.ca"
])
```

### 2. Use Environment Variables
```python
# Production
ALLOWED_ORIGINS=https://elitewellnessspa.com,https://coffeehome.ca

# Development  
ALLOWED_ORIGINS=http://localhost:3000,https://*.replit.dev
```

### 3. HTTPS Only in Production
```python
if os.getenv('FLASK_ENV') == 'production':
    # Only allow HTTPS origins in production
    allowed_origins = [origin for origin in allowed_origins if origin.startswith('https://')]
```

## Quick Fix for Development

If you need a quick solution for testing:

```python
# Temporary development CORS (remove in production)
@app.after_request
def after_request(response):
    origin = request.headers.get('Origin')
    if origin and any(domain in origin for domain in ['replit', 'localhost', 'coffeehome.ca']):
        response.headers.add('Access-Control-Allow-Origin', origin)
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
        response.headers.add('Access-Control-Allow-Credentials', 'true')
    return response
```

The key is configuring CORS properly in your Flask API to allow requests from your spa frontend domain!