#!/usr/bin/env python3
"""
Complete MySQL system startup with Docker container and Flask server
"""
import os
import sys
import subprocess
import time
import mysql.connector
from mysql.connector import Error

def run_command(cmd, description):
    """Run shell command with description"""
    print(f"🔧 {description}...")
    try:
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
        if result.returncode != 0:
            print(f"❌ Failed: {result.stderr}")
            return False
        return True
    except Exception as e:
        print(f"❌ Error: {e}")
        return False

def setup_mysql_docker():
    """Set up MySQL Docker container"""
    print("🐳 Setting up MySQL Docker container...")
    
    # Stop existing container if running
    subprocess.run("docker stop appointment_mysql 2>/dev/null", shell=True)
    subprocess.run("docker rm appointment_mysql 2>/dev/null", shell=True)
    
    # Start MySQL container
    docker_cmd = """
    docker run -d \
      --name appointment_mysql \
      -e MYSQL_ROOT_PASSWORD=rootpass123 \
      -e MYSQL_DATABASE=appointment_db \
      -e MYSQL_USER=appointment_user \
      -e MYSQL_PASSWORD=appointment_pass \
      -p 3306:3306 \
      mysql:8.0 \
      --default-authentication-plugin=mysql_native_password
    """
    
    if not run_command(docker_cmd, "Starting MySQL container"):
        return False
    
    print("⏳ Waiting for MySQL to be ready...")
    time.sleep(15)  # Wait for MySQL to initialize
    
    return True

def load_sample_data():
    """Load sample data into MySQL"""
    print("📊 Loading sample data...")
    
    config = {
        'host': 'localhost',
        'port': 3306,
        'user': 'root',
        'password': 'rootpass123',
        'charset': 'utf8mb4'
    }
    
    try:
        # Connect and create database
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        cursor.execute("CREATE DATABASE IF NOT EXISTS appointment_db")
        cursor.execute("USE appointment_db")
        
        # Load schema
        with open('mysql_init/01_schema.sql', 'r') as f:
            schema_sql = f.read()
        
        for statement in schema_sql.split(';'):
            if statement.strip() and not statement.strip().startswith('--'):
                cursor.execute(statement)
        
        # Load data
        with open('mysql_init/02_sample_data.sql', 'r') as f:
            data_sql = f.read()
        
        for statement in data_sql.split(';'):
            if statement.strip() and not statement.strip().startswith('--'):
                cursor.execute(statement)
        
        conn.commit()
        
        # Verify data
        cursor.execute("SELECT COUNT(*) FROM business")
        businesses = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM customer")
        customers = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM service")
        services = cursor.fetchone()[0]
        
        print(f"✅ Loaded: {businesses} businesses, {customers} customers, {services} services")
        
        cursor.close()
        conn.close()
        return True
        
    except Error as e:
        print(f"❌ Database error: {e}")
        return False

def start_flask_server():
    """Start Flask server with environment variables"""
    print("🚀 Starting Flask server...")
    
    # Set environment variables
    env = os.environ.copy()
    env.update({
        'MYSQL_HOST': 'localhost',
        'MYSQL_PORT': '3306',
        'MYSQL_USER': 'root',
        'MYSQL_PASSWORD': 'rootpass123',
        'MYSQL_DATABASE': 'appointment_db',
        'FLASK_ENV': 'development',
        'PORT': '5000'
    })
    
    # Start Flask server in background
    flask_process = subprocess.Popen(
        ['python', 'run.py'],
        cwd='flask_server',
        env=env
    )
    
    time.sleep(3)  # Wait for server to start
    
    # Test server
    try:
        import requests
        response = requests.get('http://localhost:5000/api/health', timeout=5)
        if response.status_code == 200:
            print("✅ Flask server running successfully")
            return True
    except:
        pass
    
    print("❌ Flask server failed to start properly")
    return False

def main():
    """Main setup function"""
    print("🏥 Setting up complete Elite Wellness Spa appointment system...")
    print("=" * 60)
    
    # Check if Docker is available
    if not run_command("docker --version", "Checking Docker"):
        print("❌ Docker not available. Please provide MySQL credentials instead.")
        return False
    
    # Setup MySQL container
    if not setup_mysql_docker():
        return False
    
    # Load sample data
    if not load_sample_data():
        return False
    
    # Start Flask server
    if not start_flask_server():
        return False
    
    print("\n" + "=" * 60)
    print("🎉 SYSTEM READY!")
    print("=" * 60)
    print("📊 MySQL Database: appointment_db running on localhost:3306")
    print("🚀 Flask API Server: http://localhost:5000")
    print("🌐 Frontend: Connect your React app to http://localhost:5000/api")
    print("=" * 60)
    print("🔑 MySQL Credentials:")
    print("   Host: localhost")
    print("   Database: appointment_db")
    print("   User: root")
    print("   Password: rootpass123")
    print("=" * 60)
    
    return True

if __name__ == "__main__":
    success = main()
    if not success:
        print("\n❌ Setup failed. Please check errors above.")
        sys.exit(1)
    else:
        print("\n✅ Setup complete! Your appointment system is ready.")