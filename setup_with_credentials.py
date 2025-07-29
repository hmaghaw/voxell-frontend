#!/usr/bin/env python3
"""
Setup MySQL database using provided credentials
"""
import os
import time
import mysql.connector
from mysql.connector import Error

# Set environment variables for Flask server
os.environ['MYSQL_HOST'] = 'localhost'
os.environ['MYSQL_PORT'] = '3306'
os.environ['MYSQL_USER'] = 'user'
os.environ['MYSQL_PASSWORD'] = 'password'
os.environ['MYSQL_DATABASE'] = 'appointment_db'

def setup_database():
    """Create and populate database with sample data"""
    config = {
        'host': 'localhost',
        'port': 3306,
        'user': 'user',
        'password': 'password',
        'charset': 'utf8mb4'
    }
    
    try:
        print("Connecting to MySQL...")
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        # Create database
        cursor.execute("CREATE DATABASE IF NOT EXISTS appointment_db")
        cursor.execute("USE appointment_db")
        print("Database appointment_db ready")
        
        # Load schema
        print("Creating tables...")
        with open('mysql_init/01_schema.sql', 'r', encoding='utf-8') as f:
            schema_sql = f.read()
        
        statements = [stmt.strip() for stmt in schema_sql.split(';') if stmt.strip()]
        for statement in statements:
            if statement and not statement.startswith('--'):
                cursor.execute(statement)
        
        # Load sample data
        print("Loading sample data...")
        with open('mysql_init/02_sample_data.sql', 'r', encoding='utf-8') as f:
            data_sql = f.read()
        
        statements = [stmt.strip() for stmt in data_sql.split(';') if stmt.strip()]
        for statement in statements:
            if statement and not statement.startswith('--'):
                cursor.execute(statement)
        
        conn.commit()
        
        # Verify data loaded
        cursor.execute("SELECT COUNT(*) FROM business")
        businesses = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM customer")
        customers = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM service")
        services = cursor.fetchone()[0]
        cursor.execute("SELECT COUNT(*) FROM translations")
        translations = cursor.fetchone()[0]
        
        print(f"\nDatabase populated successfully:")
        print(f"  Businesses: {businesses}")
        print(f"  Customers: {customers}")
        print(f"  Services: {services}")
        print(f"  Translations: {translations}")
        
        cursor.close()
        conn.close()
        return True
        
    except Error as e:
        print(f"MySQL Error: {e}")
        return False

if __name__ == "__main__":
    if setup_database():
        print("\nDatabase setup complete!")
        print("Starting Flask server...")
        
        # Start Flask server with credentials
        import subprocess
        subprocess.run(['python', 'run.py'], cwd='flask_server')
    else:
        print("Database setup failed")