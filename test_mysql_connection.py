#!/usr/bin/env python3
"""Test MySQL connection with provided credentials"""
import mysql.connector
from mysql.connector import Error
import os

def test_connection():
    """Test MySQL connection"""
    print("Testing MySQL connection...")
    print("Credentials:")
    print(f"  Host: localhost")
    print(f"  User: user")
    print(f"  Password: password")
    print(f"  Database: appointment_db")
    
    try:
        # Test connection
        conn = mysql.connector.connect(
            host='localhost',
            port=3306,
            user='user',
            password='password',
            database='appointment_db'
        )
        
        if conn.is_connected():
            print("✅ MySQL connection successful!")
            
            cursor = conn.cursor()
            cursor.execute("SHOW TABLES")
            tables = cursor.fetchall()
            
            if tables:
                print(f"✅ Found {len(tables)} tables in database")
                for table in tables:
                    cursor.execute(f"SELECT COUNT(*) FROM {table[0]}")
                    count = cursor.fetchone()[0]
                    print(f"  - {table[0]}: {count} records")
            else:
                print("⚠️  Database exists but no tables found")
            
            cursor.close()
            conn.close()
            return True
            
    except Error as e:
        print(f"❌ MySQL connection failed: {e}")
        print("\nPossible solutions:")
        print("1. Make sure MySQL server is running")
        print("2. Check if credentials are correct")
        print("3. Ensure database 'appointment_db' exists")
        print("4. Verify MySQL is accessible on localhost:3306")
        return False

def test_flask_with_mysql():
    """Test Flask server with MySQL credentials"""
    print("\nTesting Flask server with MySQL...")
    
    # Set environment variables
    os.environ.update({
        'MYSQL_HOST': 'localhost',
        'MYSQL_USER': 'user', 
        'MYSQL_PASSWORD': 'password',
        'MYSQL_DATABASE': 'appointment_db'
    })
    
    # Import Flask app to test connection
    try:
        import sys
        sys.path.append('flask_server')
        from app import get_appointment_db_connection
        
        conn = get_appointment_db_connection()
        if conn:
            print("✅ Flask can connect to MySQL")
            conn.close()
            return True
        else:
            print("❌ Flask cannot connect to MySQL")
            return False
            
    except Exception as e:
        print(f"❌ Flask connection test failed: {e}")
        return False

if __name__ == "__main__":
    print("🔍 MySQL Connection Test")
    print("=" * 40)
    
    db_ok = test_connection()
    flask_ok = test_flask_with_mysql()
    
    print("\n" + "=" * 40)
    if db_ok and flask_ok:
        print("🎉 All tests passed! System ready.")
    else:
        print("❌ Tests failed. Check MySQL setup.")