#!/usr/bin/env python3
"""
Setup MySQL database with sample data for appointment system
"""

import mysql.connector
from mysql.connector import Error
import os

def create_mysql_database():
    """Create and populate MySQL database with sample data"""
    
    # MySQL connection configuration
    config = {
        'host': os.getenv('MYSQL_HOST', 'localhost'),
        'user': os.getenv('MYSQL_USER', 'root'),
        'password': os.getenv('MYSQL_PASSWORD', ''),
        'port': int(os.getenv('MYSQL_PORT', '3306')),
        'charset': 'utf8mb4',
        'collation': 'utf8mb4_unicode_ci'
    }
    
    try:
        print("🔗 Connecting to MySQL server...")
        
        # Connect without database first to create it
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        # Create database if not exists
        cursor.execute("CREATE DATABASE IF NOT EXISTS appointment_db")
        cursor.execute("USE appointment_db")
        print("✅ Database 'appointment_db' created/selected")
        
        # Read and execute schema
        print("📋 Creating database schema...")
        with open('mysql_init/01_schema.sql', 'r', encoding='utf-8') as f:
            schema_sql = f.read()
        
        # Split and execute statements
        statements = [stmt.strip() for stmt in schema_sql.split(';') if stmt.strip()]
        for statement in statements:
            if statement and not statement.startswith('--'):
                cursor.execute(statement)
        
        # Read and execute sample data
        print("📊 Loading sample data...")
        with open('mysql_init/02_sample_data.sql', 'r', encoding='utf-8') as f:
            data_sql = f.read()
        
        # Split and execute statements
        statements = [stmt.strip() for stmt in data_sql.split(';') if stmt.strip()]
        for statement in statements:
            if statement and not statement.startswith('--'):
                cursor.execute(statement)
        
        conn.commit()
        
        # Verify data
        cursor.execute("SELECT COUNT(*) FROM business")
        businesses = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM customer")
        customers = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM service")
        services = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM translations")
        translations = cursor.fetchone()[0]
        
        print("\n" + "="*60)
        print("✅ MYSQL DATABASE SETUP COMPLETE")
        print("="*60)
        print(f"🏢 Businesses: {businesses}")
        print(f"👥 Customers: {customers}")
        print(f"💼 Services: {services}")
        print(f"🌍 Translations: {translations}")
        print("="*60)
        print("🌐 Flask server can now connect to MySQL database")
        print("="*60)
        
        return True
        
    except Error as e:
        print(f"❌ MySQL Error: {e}")
        return False
    
    except FileNotFoundError as e:
        print(f"❌ File Error: {e}")
        print("Make sure mysql_init/01_schema.sql and mysql_init/02_sample_data.sql exist")
        return False
    
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    success = create_mysql_database()
    exit(0 if success else 1)