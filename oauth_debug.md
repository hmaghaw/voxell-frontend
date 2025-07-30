# Google OAuth Debug Information

## Current Issue
The Google OAuth callback is receiving OPTIONS requests successfully but failing on the actual authentication with "Authentication failed" error.

## Potential Causes
1. **Missing Environment Variables**: Flask server requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
2. **CORS Configuration**: Fixed - OPTIONS requests now work
3. **OAuth Flow Mismatch**: Frontend and backend OAuth flow needs alignment
4. **Database Connection**: Flask server may not have proper database access

## Flask Server Requirements
The Flask server needs these environment variables:
- `GOOGLE_CLIENT_ID` - Your Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Your Google OAuth client secret
- `JWT_SECRET_KEY` - Secret key for JWT token signing (64+ characters)
- Database connection variables (if using MySQL)

## Frontend OAuth Flow
1. User clicks Google login → redirect to Google OAuth
2. Google redirects to: `/auth/callback/google?code=...&state=...`
3. Frontend processes callback and sends POST to Flask: `/api/auth/social/callback`
4. Flask exchanges code with Google and returns user data

## Next Steps
1. Set Google OAuth environment variables on Flask server
2. Test OAuth flow with valid credentials
3. Verify database connection for user creation/lookup