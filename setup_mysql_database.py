#!/usr/bin/env python3
"""
Create MySQL database with Windsurf Appointment System schema and sample data
"""

import mysql.connector
import os
from datetime import datetime, timedelta

def create_database():
    """Create appointment_db database and all tables with sample data"""
    
    # Connection settings
    config = {
        'host': os.getenv('MYSQL_HOST', 'localhost'),
        'user': os.getenv('MYSQL_USER', 'root'),
        'password': os.getenv('MYSQL_PASSWORD', ''),
        # First connect without database to create it
    }
    
    print(f"Connecting to MySQL server at {config['host']} with user {config['user']}...")
    
    try:
        # Connect to MySQL server
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        print("✅ Connected to MySQL server successfully!")
        
        # Create database
        cursor.execute("CREATE DATABASE IF NOT EXISTS appointment_db")
        cursor.execute("USE appointment_db")
        print("✅ Database 'appointment_db' created/selected")
        
        # Create all tables
        create_tables(cursor)
        
        # Insert sample data
        insert_sample_data(cursor)
        
        conn.commit()
        print("✅ All data committed successfully!")
        
        # Show summary
        show_summary(cursor)
        
    except mysql.connector.Error as err:
        print(f"❌ MySQL Error: {err}")
        return False
    except Exception as e:
        print(f"❌ Error: {e}")
        return False
    finally:
        if 'cursor' in locals():
            cursor.close()
        if 'conn' in locals():
            conn.close()
        print("🔒 Database connection closed")
    
    return True

def create_tables(cursor):
    """Create all tables with proper schema"""
    
    tables = {
        'business': """
        CREATE TABLE IF NOT EXISTS business (
            business_id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            timezone VARCHAR(50) NOT NULL DEFAULT 'UTC',
            status VARCHAR(20) NOT NULL DEFAULT 'active',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB
        """,
        
        'business_messages': """
        CREATE TABLE IF NOT EXISTS business_messages (
            business_message_id INT AUTO_INCREMENT PRIMARY KEY,
            business_id INT NOT NULL,
            type VARCHAR(50) NOT NULL DEFAULT 'greeting',
            message TEXT NOT NULL,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (business_id) REFERENCES business(business_id) ON DELETE CASCADE,
            INDEX idx_business_id (business_id)
        ) ENGINE=InnoDB
        """,
        
        'business_phone': """
        CREATE TABLE IF NOT EXISTS business_phone (
            business_phone_id INT AUTO_INCREMENT PRIMARY KEY,
            business_id INT NOT NULL,
            business_phone VARCHAR(20) NOT NULL,
            is_primary BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY unique_business_phone (business_phone),
            FOREIGN KEY (business_id) REFERENCES business(business_id) ON DELETE CASCADE
        ) ENGINE=InnoDB
        """,
        
        'customer': """
        CREATE TABLE IF NOT EXISTS customer (
            customer_id INT AUTO_INCREMENT PRIMARY KEY,
            business_id INT NOT NULL,
            customer_phone VARCHAR(20) NOT NULL,
            first_name VARCHAR(100),
            last_name VARCHAR(100),
            email VARCHAR(255),
            language VARCHAR(10) DEFAULT 'en',
            notes TEXT,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY unique_business_customer_phone (business_id, customer_phone),
            FOREIGN KEY (business_id) REFERENCES business(business_id) ON DELETE CASCADE,
            INDEX idx_language (language)
        ) ENGINE=InnoDB
        """,
        
        'service': """
        CREATE TABLE IF NOT EXISTS service (
            service_id INT AUTO_INCREMENT PRIMARY KEY,
            business_id INT NOT NULL,
            name VARCHAR(255) NOT NULL,
            description TEXT,
            duration_minutes INT NOT NULL,
            price DECIMAL(10,2),
            is_active BOOLEAN DEFAULT TRUE,
            buffer_before_minutes INT DEFAULT 0,
            buffer_after_minutes INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (business_id) REFERENCES business(business_id) ON DELETE CASCADE
        ) ENGINE=InnoDB
        """,
        
        'business_hours': """
        CREATE TABLE IF NOT EXISTS business_hours (
            business_hours_id INT AUTO_INCREMENT PRIMARY KEY,
            business_id INT NOT NULL,
            day_of_week TINYINT NOT NULL,
            open_time TIME,
            close_time TIME,
            is_closed BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY unique_business_day (business_id, day_of_week),
            FOREIGN KEY (business_id) REFERENCES business(business_id) ON DELETE CASCADE
        ) ENGINE=InnoDB
        """,
        
        'appointment': """
        CREATE TABLE IF NOT EXISTS appointment (
            appointment_id INT AUTO_INCREMENT PRIMARY KEY,
            business_id INT NOT NULL,
            customer_id INT NOT NULL,
            service_id INT NOT NULL,
            start_time DATETIME NOT NULL,
            end_time DATETIME NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT 'scheduled',
            notes TEXT,
            call_transcript TEXT,
            call_duration_seconds INT,
            call_recording_url VARCHAR(500),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (business_id) REFERENCES business(business_id) ON DELETE CASCADE,
            FOREIGN KEY (customer_id) REFERENCES customer(customer_id) ON DELETE CASCADE,
            FOREIGN KEY (service_id) REFERENCES service(service_id) ON DELETE CASCADE
        ) ENGINE=InnoDB
        """,
        
        'translations': """
        CREATE TABLE IF NOT EXISTS translations (
            translation_id INT AUTO_INCREMENT PRIMARY KEY,
            phrase VARCHAR(255) NOT NULL,
            language_code VARCHAR(10) NOT NULL,
            translated_phrase TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY unique_phrase_language (phrase, language_code)
        ) ENGINE=InnoDB
        """,
        
        'service_translation': """
        CREATE TABLE IF NOT EXISTS service_translation (
            translation_id INT AUTO_INCREMENT PRIMARY KEY,
            service_id INT NOT NULL,
            language_code VARCHAR(10) NOT NULL,
            name VARCHAR(255),
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY unique_service_language (service_id, language_code),
            FOREIGN KEY (service_id) REFERENCES service(service_id) ON DELETE CASCADE
        ) ENGINE=InnoDB
        """
    }
    
    for table_name, sql in tables.items():
        cursor.execute(sql)
        print(f"✅ Table '{table_name}' created")

def insert_sample_data(cursor):
    """Insert all sample data from the provided files"""
    
    # Insert businesses
    businesses_data = [
        ('Luxe Hair Studio', 'America/New_York', 'active'),
        ('TechGadgets Inc.', 'America/Los_Angeles', 'active'),
        ('Wellness Medical Center', 'America/Chicago', 'active'),
        ('IdeationMax', 'America/New_York', 'active'),
        ('CodeCraft Solutions', 'America/Chicago', 'active'),
        ('Digital Innovators', 'America/Los_Angeles', 'active')
    ]
    
    cursor.executemany(
        "INSERT INTO business (name, timezone, status) VALUES (%s, %s, %s)",
        businesses_data
    )
    print(f"✅ Inserted {len(businesses_data)} businesses")
    
    # Insert business phone numbers
    business_phones = [
        (1, '+16473605789', True),   # Luxe Hair Studio
        (1, '+12025554321', False),  # Secondary number
        (2, '+18185559876', True),   # TechGadgets
        (3, '+17735550123', True),   # Wellness Medical
        (4, '+12025551034', True),   # IdeationMax
        (5, '+13125556789', True),   # CodeCraft Solutions
        (6, '+19185554321', True)    # Digital Innovators
    ]
    
    cursor.executemany(
        "INSERT INTO business_phone (business_id, business_phone, is_primary) VALUES (%s, %s, %s)",
        business_phones
    )
    print(f"✅ Inserted {len(business_phones)} business phone numbers")
    
    # Insert business hours for all businesses (sample for Hair Salon)
    business_hours = [
        # Luxe Hair Salon hours (Mon-Fri: 9AM-7PM, Sat: 9AM-5PM, Sun: Closed)
        (1, 0, '09:00:00', '19:00:00', False),  # Monday
        (1, 1, '09:00:00', '19:00:00', False),  # Tuesday
        (1, 2, '09:00:00', '19:00:00', False),  # Wednesday
        (1, 3, '09:00:00', '19:00:00', False),  # Thursday
        (1, 4, '09:00:00', '19:00:00', False),  # Friday
        (1, 5, '09:00:00', '17:00:00', False),  # Saturday
        (1, 6, None, None, True),               # Sunday
    ]
    
    for business_id, day, open_time, close_time, is_closed in business_hours:
        cursor.execute(
            "INSERT INTO business_hours (business_id, day_of_week, open_time, close_time, is_closed) VALUES (%s, %s, %s, %s, %s)",
            (business_id, day, open_time, close_time, is_closed)
        )
    print(f"✅ Inserted business hours for Hair Salon")
    
    # Insert services
    services_data = [
        # Hair Salon Services
        (1, "Women's Haircut", 'Haircut and style for women', 90, 75.00, 10, 10, True),
        (1, "Men's Haircut", 'Haircut and style for men', 30, 40.00, 5, 5, True),
        (1, 'Hair Coloring', 'Full hair coloring service', 180, 150.00, 15, 15, True),
        (1, 'Blowout', 'Wash and blow dry', 45, 50.00, 5, 5, True),
        (1, 'Beard Trim', 'Beard shaping and trimming', 30, 25.00, 5, 5, True),
        
        # Tech Store Services
        (2, 'Virus Removal', 'Complete virus and malware removal', 120, 99.99, 10, 10, True),
        (2, 'Data Recovery', 'Recover lost files', 180, 199.99, 15, 15, True),
        (2, 'Laptop Tune-up', 'Performance optimization', 90, 79.99, 10, 10, True),
        
        # Medical Services
        (3, 'General Check-up', 'Routine health examination', 30, 150.00, 5, 10, True),
        (3, 'Vaccination', 'Immunization shots', 15, 75.00, 5, 5, True),
        (3, 'Allergy Testing', 'Comprehensive allergy testing', 60, 299.00, 15, 15, True),
        (3, 'Dermatology Consultation', 'Skin condition evaluation', 45, 149.99, 10, 10, True),
        (3, 'Blood Work', 'Routine blood tests', 20, 89.99, 5, 5, True)
    ]
    
    cursor.executemany(
        "INSERT INTO service (business_id, name, description, duration_minutes, price, buffer_before_minutes, buffer_after_minutes, is_active) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)",
        services_data
    )
    print(f"✅ Inserted {len(services_data)} services")
    
    # Insert customers
    customers_data = [
        # Hair Salon Customers
        (1, '+12025551001', 'John', 'Smith', 'john.smith@example.com', 'en', True),
        (1, '+12025551002', 'Sarah', 'Johnson', 'sarah.j@example.com', 'en', True),
        (1, '+12025551003', 'Michael', 'Brown', 'michael.b@example.com', 'en', True),
        
        # Tech Store Customers
        (2, '+18185551001', 'David', 'Wilson', 'david.w@example.com', 'en', True),
        (2, '+18185551002', 'Emily', 'Davis', 'emily.d@example.com', 'en', True),
        
        # Medical Center Patients
        (3, '+17735551001', 'Robert', 'Taylor', 'robert.t@example.com', 'en', True),
        (3, '+17735551002', 'Jennifer', 'Anderson', 'jennifer.a@example.com', 'en', True)
    ]
    
    cursor.executemany(
        "INSERT INTO customer (business_id, customer_phone, first_name, last_name, email, language, is_active) VALUES (%s, %s, %s, %s, %s, %s, %s)",
        customers_data
    )
    print(f"✅ Inserted {len(customers_data)} customers")
    
    # Insert key translations (days of week in multiple languages)
    translations_data = [
        # English (en)
        ('Monday', 'en', 'Monday'),
        ('Tuesday', 'en', 'Tuesday'),
        ('Wednesday', 'en', 'Wednesday'),
        ('Thursday', 'en', 'Thursday'),
        ('Friday', 'en', 'Friday'),
        ('Saturday', 'en', 'Saturday'),
        ('Sunday', 'en', 'Sunday'),
        
        # Arabic (ar)
        ('Monday', 'ar', 'الاثنين'),
        ('Tuesday', 'ar', 'الثلاثاء'),
        ('Wednesday', 'ar', 'الأربعاء'),
        ('Thursday', 'ar', 'الخميس'),
        ('Friday', 'ar', 'الجمعة'),
        ('Saturday', 'ar', 'السبت'),
        ('Sunday', 'ar', 'الأحد'),
        
        # French (fr)
        ('Monday', 'fr', 'Lundi'),
        ('Tuesday', 'fr', 'Mardi'),
        ('Wednesday', 'fr', 'Mercredi'),
        ('Thursday', 'fr', 'Jeudi'),
        ('Friday', 'fr', 'Vendredi'),
        ('Saturday', 'fr', 'Samedi'),
        ('Sunday', 'fr', 'Dimanche'),
        
        # Business terms
        ('CURRENT DATE & TIME', 'en', 'Current Date & Time'),
        ('CUSTOMER INFORMATION', 'en', 'Customer Information'),
        ('BUSINESS INFORMATION', 'en', 'Business Information'),
        ('SERVICES', 'en', 'Services'),
    ]
    
    cursor.executemany(
        "INSERT INTO translations (phrase, language_code, translated_phrase) VALUES (%s, %s, %s)",
        translations_data
    )
    print(f"✅ Inserted {len(translations_data)} translations")

def show_summary(cursor):
    """Show summary of created database"""
    
    print("\n" + "="*50)
    print("DATABASE SUMMARY")
    print("="*50)
    
    tables = ['business', 'customer', 'service', 'business_phone', 'business_hours', 'translations']
    
    for table in tables:
        cursor.execute(f"SELECT COUNT(*) FROM {table}")
        count = cursor.fetchone()[0]
        print(f"{table:20}: {count:4} records")
    
    print("="*50)
    print("✅ MySQL Database setup completed successfully!")
    print("📊 Ready to connect Flask server to this database")

if __name__ == "__main__":
    create_database()