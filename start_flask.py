#!/usr/bin/env python3
"""
Startup script for Flask server
"""
import os
import sys
import subprocess

# Change to flask_server directory
flask_dir = os.path.join(os.path.dirname(__file__), 'flask_server')
os.chdir(flask_dir)

print("🚀 Starting Flask API server...")
print("📁 Working directory:", os.getcwd())

# Set environment variables for development
os.environ['FLASK_ENV'] = 'development'
os.environ['FLASK_DEBUG'] = 'True'

# Check if MySQL credentials are available
mysql_vars = ['MYSQL_HOST', 'MYSQL_USER', 'MYSQL_PASSWORD', 'MYSQL_DATABASE']
missing_vars = [var for var in mysql_vars if not os.getenv(var)]

if missing_vars:
    print("⚠️  Missing MySQL environment variables:", missing_vars)
    print("📋 Using default values for development...")
    # Set defaults for development
    if not os.getenv('MYSQL_HOST'):
        os.environ['MYSQL_HOST'] = 'localhost'
    if not os.getenv('MYSQL_USER'):
        os.environ['MYSQL_USER'] = 'root'
    if not os.getenv('MYSQL_PASSWORD'):
        os.environ['MYSQL_PASSWORD'] = ''
    if not os.getenv('MYSQL_DATABASE'):
        os.environ['MYSQL_DATABASE'] = 'appointment_db'

# Start Flask server
try:
    subprocess.run([sys.executable, 'run.py'], check=True)
except KeyboardInterrupt:
    print("\n🛑 Flask server stopped")
except Exception as e:
    print(f"❌ Error starting Flask server: {e}")
    sys.exit(1)