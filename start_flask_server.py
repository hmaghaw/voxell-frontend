#!/usr/bin/env python3
"""
Start the Flask authentication server for Elite Wellness Spa
"""
import subprocess
import sys
import os

def main():
    print("🚀 Starting Flask Authentication Server...")
    
    # Check if Flask API file exists
    if not os.path.exists('flask_auth_api.py'):
        print("❌ flask_auth_api.py not found!")
        return 1
    
    # Set environment variables
    env = os.environ.copy()
    env['FLASK_ENV'] = 'development'
    env['FLASK_DEBUG'] = '1'
    
    print("📋 Environment check:")
    print(f"   GOOGLE_CLIENT_ID: {'SET' if env.get('GOOGLE_CLIENT_ID') else 'MISSING'}")
    print(f"   GOOGLE_CLIENT_SECRET: {'SET' if env.get('GOOGLE_CLIENT_SECRET') else 'MISSING'}")
    print(f"   JWT_SECRET_KEY: {'SET' if env.get('JWT_SECRET_KEY') else 'MISSING'}")
    
    try:
        # Start Flask server
        print("🔄 Starting Flask server on port 5000...")
        process = subprocess.Popen([
            sys.executable, 'flask_auth_api.py'
        ], env=env)
        
        print(f"✅ Flask server started with PID: {process.pid}")
        print("🌐 Server should be accessible via ngrok at: https://8e87a6b0797a.ngrok-free.app")
        
        # Wait for process
        process.wait()
        
    except KeyboardInterrupt:
        print("\n🛑 Shutting down Flask server...")
        process.terminate()
        return 0
    except Exception as e:
        print(f"❌ Error starting Flask server: {e}")
        return 1

if __name__ == '__main__':
    sys.exit(main())