# Google OAuth Authentication Flow for Elite Wellness Spa

## Complete Process Overview

### Step 1: User Initiates Google Login
**Location:** `client/src/pages/login.tsx`
```typescript
// User clicks "Login with Google" button
<Button onClick={handleGoogleLogin}>
  <FaGoogle className="mr-2" />
  Continue with Google
</Button>
```

### Step 2: Redirect to Google OAuth
**Location:** `client/src/lib/socialAuth.ts`
```typescript
export const handleGoogleLogin = async (): Promise<void> => {
  // Constructs Google OAuth URL with:
  // - client_id: Your Google OAuth Client ID
  // - redirect_uri: https://your-domain.com/auth/callback/google
  // - scope: openid email profile
  // - state: Random security token
  
  window.location.href = 'https://accounts.google.com/o/oauth2/v2/auth?client_id=...';
}
```

### Step 3: User Completes Google Authentication
- User sees Google's consent screen
- User approves permissions for your app
- Google redirects back to your app with authorization code

### Step 4: Your App Receives Authorization Code
**Location:** `client/src/pages/auth-callback.tsx`
```typescript
// Google redirects to: https://your-domain.com/auth/callback/google?code=ABC123&state=XYZ789
const code = urlParams.get('code');        // Authorization code from Google
const state = urlParams.get('state');      // Security token verification
```

### Step 5: Exchange Code for User Data (API CALL)
**Location:** `client/src/pages/auth-callback.tsx`
```typescript
// **THIS IS WHERE THE API CALL HAPPENS**
const socialAuthResponse = await fetch('https://your-flask-api.com/api/auth/social/callback', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-Domain': window.location.hostname,
  },
  body: JSON.stringify({
    provider: 'google',
    code: code,                    // Authorization code from Google
    state: state,                  // Security verification
    redirect_uri: 'https://your-domain.com/auth/callback/google'
  })
});
```

### Step 6: Your Flask API Processes Google OAuth
**Location:** Your Flask Backend (from `flask_api_specification.md`)
```python
@app.route('/api/auth/social/callback', methods=['POST'])
def handle_social_callback():
    # 1. Receive authorization code from frontend
    code = request.json.get('code')
    
    # 2. Exchange code for Google access token
    token_response = requests.post('https://oauth2.googleapis.com/token', {
        'client_id': GOOGLE_CLIENT_ID,
        'client_secret': GOOGLE_CLIENT_SECRET,
        'code': code,
        'grant_type': 'authorization_code',
        'redirect_uri': GOOGLE_REDIRECT_URI
    })
    
    # 3. Use access token to get Google user info
    user_response = requests.get(
        f"https://www.googleapis.com/oauth2/v2/userinfo?access_token={access_token}"
    )
    google_user = user_response.json()
    
    # 4. Find or create user in your database
    user = find_or_create_social_user(google_user, 'google')
    
    # 5. Generate JWT token for your app
    jwt_token = generate_jwt_token(user)
    
    # 6. Return user data and token to frontend
    return {
        'success': True,
        'access_token': jwt_token,
        'admin': user_data,
        'business': business_data
    }
```

### Step 7: Store User Data and Redirect
**Location:** `client/src/pages/auth-callback.tsx`
```typescript
// Store authentication data received from your Flask API
localStorage.setItem('authToken', authData.access_token);
localStorage.setItem('adminName', authData.admin.full_name);
localStorage.setItem('adminEmail', authData.admin.email);
localStorage.setItem('business_id', authData.business.id);

// Redirect to dashboard
window.location.href = '/';
```

## API Calls Summary

### Frontend → Your Flask API
**Endpoint:** `POST https://your-flask-api.com/api/auth/social/callback`
**Purpose:** Exchange Google authorization code for user data
**Payload:**
```json
{
  "provider": "google",
  "code": "4/0AX4XfWh...",
  "state": "random_security_token",
  "redirect_uri": "https://your-domain.com/auth/callback/google"
}
```

### Your Flask API → Google
**Endpoint:** `POST https://oauth2.googleapis.com/token`
**Purpose:** Exchange authorization code for access token
**Endpoint:** `GET https://www.googleapis.com/oauth2/v2/userinfo`
**Purpose:** Get user profile information

### Your Flask API → Your Database
**Purpose:** Find or create user record with Google profile data

## What Data Gets Stored

### From Google (via your Flask API):
- **Social ID**: Google's unique user identifier
- **Email**: User's Google email
- **Name**: First and last name from Google profile
- **Profile Picture**: Google profile image URL
- **Verified Email**: Whether Google has verified the email

### In Your Database:
```sql
INSERT INTO users (
    id, email, password_hash, first_name, last_name,
    auth_provider, social_id, profile_picture_url,
    business_id, role, permissions
) VALUES (
    'user_xyz789',
    'user@gmail.com',
    NULL,  -- No password for Google users
    'John',
    'Smith',
    'google',
    'google_123456789',  -- Google's unique ID
    'https://lh3.googleusercontent.com/...',
    '1',
    'admin',
    '["read", "write", "manage_appointments"]'
);
```

## To Enable This Flow:

1. **Replace the API URL** in `auth-callback.tsx`:
   ```typescript
   // Change this line:
   const socialAuthResponse = await fetch('https://your-flask-api.com/api/auth/social/callback', {
   // To your actual Flask API URL:
   const socialAuthResponse = await fetch('https://your-actual-api.com/api/auth/social/callback', {
   ```

2. **Deploy your Flask API** with the code from `flask_api_specification.md`

3. **Set environment variables** in your Flask app:
   ```bash
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GOOGLE_REDIRECT_URI=https://your-domain.com/auth/callback/google
   ```

The current code has both production logic (real API calls) AND fallback demo mode for development!