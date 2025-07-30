#!/usr/bin/env python3
"""
Test script to verify OAuth flow components
"""
import os
import requests
import json

def test_oauth_setup():
    """Test OAuth configuration and endpoints"""
    print("🔍 Testing OAuth Configuration...")
    
    # Check environment variables
    client_id = os.getenv('GOOGLE_CLIENT_ID')
    client_secret = os.getenv('GOOGLE_CLIENT_SECRET')
    jwt_secret = os.getenv('JWT_SECRET_KEY')
    
    print(f"   GOOGLE_CLIENT_ID: {'SET ✓' if client_id else 'MISSING ✗'}")
    print(f"   GOOGLE_CLIENT_SECRET: {'SET ✓' if client_secret else 'MISSING ✗'}")
    print(f"   JWT_SECRET_KEY: {'SET ✓' if jwt_secret else 'MISSING ✗'}")
    
    if not all([client_id, client_secret, jwt_secret]):
        print("❌ Missing required environment variables!")
        return False
    
    # Test Flask server accessibility
    print("\n🌐 Testing Flask Server Connectivity...")
    try:
        response = requests.get('https://2b474c57fe64.ngrok-free.app/api/auth/login', timeout=10)
        if response.status_code == 405:  # Method Not Allowed is expected for GET request
            print("   Flask server: ACCESSIBLE ✓")
        else:
            print(f"   Flask server: Unexpected response {response.status_code}")
    except Exception as e:
        print(f"   Flask server: CONNECTION FAILED ✗ - {e}")
        return False
    
    # Test CORS OPTIONS request
    print("\n🔄 Testing CORS Options Request...")
    try:
        response = requests.options(
            'https://2b474c57fe64.ngrok-free.app/api/auth/social/callback',
            headers={
                'Origin': 'https://1b508cc8-944c-4d37-9ed6-0934fa85b53c-00-2jwasb0kbfe30.spock.replit.dev',
                'Access-Control-Request-Method': 'POST',
                'Access-Control-Request-Headers': 'Content-Type'
            },
            timeout=10
        )
        if response.status_code == 200:
            print("   CORS OPTIONS: WORKING ✓")
        else:
            print(f"   CORS OPTIONS: FAILED ✗ - Status {response.status_code}")
    except Exception as e:
        print(f"   CORS OPTIONS: FAILED ✗ - {e}")
    
    print("\n✅ OAuth configuration test completed")
    return True

if __name__ == '__main__':
    test_oauth_setup()