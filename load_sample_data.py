#!/usr/bin/env python3
"""
Load sample data from your MySQL schema files into PostgreSQL database
"""

import psycopg2
import os
from datetime import datetime

def load_sample_data():
    """Load your complete sample data into PostgreSQL"""
    
    # Connect to PostgreSQL
    database_url = os.getenv('DATABASE_URL')
    if not database_url:
        print("❌ DATABASE_URL not found")
        return False
        
    try:
        conn = psycopg2.connect(database_url)
        cursor = conn.cursor()
        print("✅ Connected to PostgreSQL database")
        
        # Clear existing data first
        clear_existing_data(cursor)
        
        # Insert your complete sample data
        insert_businesses(cursor)
        insert_business_phones(cursor)
        insert_business_hours(cursor)
        insert_services(cursor)
        insert_customers(cursor)
        insert_translations(cursor)
        insert_appointments(cursor)
        
        conn.commit()
        print("✅ All sample data loaded successfully!")
        
        # Show summary
        show_data_summary(cursor)
        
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

def clear_existing_data(cursor):
    """Clear existing data to avoid conflicts"""
    tables = ['appointment', 'translations', 'business_phone', 'service', 'customer', 'business_hours', 'business']
    
    for table in tables:
        cursor.execute(f"DELETE FROM {table}")
        # Reset sequences (handle different ID column names)
        if table == 'translations':
            cursor.execute(f"SELECT setval(pg_get_serial_sequence('{table}', 'translation_id'), 1, false)")
        elif table == 'business_phone':
            cursor.execute(f"SELECT setval(pg_get_serial_sequence('{table}', 'business_phone_id'), 1, false)")
        elif table == 'business_hours':
            cursor.execute(f"SELECT setval(pg_get_serial_sequence('{table}', 'business_hours_id'), 1, false)")
        else:
            cursor.execute(f"SELECT setval(pg_get_serial_sequence('{table}', '{table}_id'), 1, false)")
    
    print("✅ Cleared existing data")

def insert_businesses(cursor):
    """Insert businesses from your sample data"""
    businesses = [
        (1, 'Luxe Hair Studio', 'America/New_York', 'active'),
        (2, 'TechGadgets Inc.', 'America/Los_Angeles', 'active'),
        (3, 'Wellness Medical Center', 'America/Chicago', 'active'),
        (4, 'IdeationMax', 'America/New_York', 'active'),
        (5, 'CodeCraft Solutions', 'America/Chicago', 'active'),
        (6, 'Digital Innovators', 'America/Los_Angeles', 'active')
    ]
    
    for business_id, name, timezone, status in businesses:
        cursor.execute(
            "INSERT INTO business (business_id, name, timezone, status) VALUES (%s, %s, %s, %s)",
            (business_id, name, timezone, status)
        )
    
    print(f"✅ Inserted {len(businesses)} businesses")

def insert_business_phones(cursor):
    """Insert business phone numbers"""
    phones = [
        (1, '+16473605789', True),   # Luxe Hair Studio
        (1, '+12025554321', False),  # Secondary number
        (2, '+18185559876', True),   # TechGadgets
        (3, '+17735550123', True),   # Wellness Medical
        (4, '+12025551034', True),   # IdeationMax
        (5, '+13125556789', True),   # CodeCraft Solutions
        (6, '+19185554321', True)    # Digital Innovators
    ]
    
    phone_id = 1
    for business_id, phone, is_primary in phones:
        cursor.execute(
            "INSERT INTO business_phone (business_phone_id, business_id, business_phone, is_primary) VALUES (%s, %s, %s, %s)",
            (phone_id, business_id, phone, is_primary)
        )
        phone_id += 1
    
    print(f"✅ Inserted {len(phones)} business phone numbers")

def insert_business_hours(cursor):
    """Insert business hours for all businesses"""
    # Hair Salon hours (Mon-Fri: 9AM-7PM, Sat: 9AM-5PM, Sun: Closed)
    hair_salon_hours = [
        (1, 0, '09:00:00', '19:00:00', False),  # Monday
        (1, 1, '09:00:00', '19:00:00', False),  # Tuesday
        (1, 2, '09:00:00', '19:00:00', False),  # Wednesday
        (1, 3, '09:00:00', '19:00:00', False),  # Thursday
        (1, 4, '09:00:00', '19:00:00', False),  # Friday
        (1, 5, '09:00:00', '17:00:00', False),  # Saturday
        (1, 6, None, None, True),               # Sunday (closed)
    ]
    
    # Tech Store hours (Mon-Sat: 10AM-8PM, Sun: 11AM-6PM)
    tech_store_hours = [
        (2, 0, '10:00:00', '20:00:00', False),
        (2, 1, '10:00:00', '20:00:00', False),
        (2, 2, '10:00:00', '20:00:00', False),
        (2, 3, '10:00:00', '20:00:00', False),
        (2, 4, '10:00:00', '20:00:00', False),
        (2, 5, '10:00:00', '20:00:00', False),
        (2, 6, '11:00:00', '18:00:00', False),
    ]
    
    # Medical Center hours (Weekdays: 8AM-6PM, Sat: 9AM-1PM, Sun: Closed)
    medical_hours = [
        (3, 0, '08:00:00', '18:00:00', False),
        (3, 1, '08:00:00', '18:00:00', False),
        (3, 2, '08:00:00', '18:00:00', False),
        (3, 3, '08:00:00', '18:00:00', False),
        (3, 4, '08:00:00', '18:00:00', False),
        (3, 5, '09:00:00', '13:00:00', False),
        (3, 6, None, None, True),
    ]
    
    all_hours = hair_salon_hours + tech_store_hours + medical_hours
    
    hours_id = 1
    for business_id, day, open_time, close_time, is_closed in all_hours:
        cursor.execute(
            "INSERT INTO business_hours (business_hours_id, business_id, day_of_week, open_time, close_time, is_closed) VALUES (%s, %s, %s, %s, %s, %s)",
            (hours_id, business_id, day, open_time, close_time, is_closed)
        )
        hours_id += 1
    
    print(f"✅ Inserted business hours for 3 businesses")

def insert_services(cursor):
    """Insert services for all businesses"""
    services = [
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
    
    for business_id, name, description, duration, price, buffer_before, buffer_after, is_active in services:
        cursor.execute(
            """INSERT INTO service (business_id, name, description, duration_minutes, price, 
               buffer_before_minutes, buffer_after_minutes, is_active) 
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s)""",
            (business_id, name, description, duration, price, buffer_before, buffer_after, is_active)
        )
    
    print(f"✅ Inserted {len(services)} services")

def insert_customers(cursor):
    """Insert customers for all businesses"""
    customers = [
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
    
    for business_id, phone, first_name, last_name, email, language, is_active in customers:
        cursor.execute(
            """INSERT INTO customer (business_id, customer_phone, first_name, last_name, 
               email, language, is_active) VALUES (%s, %s, %s, %s, %s, %s, %s)""",
            (business_id, phone, first_name, last_name, email, language, is_active)
        )
    
    print(f"✅ Inserted {len(customers)} customers")

def insert_translations(cursor):
    """Insert translation data"""
    translations = [
        # Days of the week - English
        ('Monday', 'en', 'Monday'),
        ('Tuesday', 'en', 'Tuesday'),
        ('Wednesday', 'en', 'Wednesday'),
        ('Thursday', 'en', 'Thursday'),
        ('Friday', 'en', 'Friday'),
        ('Saturday', 'en', 'Saturday'),
        ('Sunday', 'en', 'Sunday'),
        
        # Days of the week - Arabic
        ('Monday', 'ar', 'الاثنين'),
        ('Tuesday', 'ar', 'الثلاثاء'),
        ('Wednesday', 'ar', 'الأربعاء'),
        ('Thursday', 'ar', 'الخميس'),
        ('Friday', 'ar', 'الجمعة'),
        ('Saturday', 'ar', 'السبت'),
        ('Sunday', 'ar', 'الأحد'),
        
        # Days of the week - French
        ('Monday', 'fr', 'Lundi'),
        ('Tuesday', 'fr', 'Mardi'),
        ('Wednesday', 'fr', 'Mercredi'),
        ('Thursday', 'fr', 'Jeudi'),
        ('Friday', 'fr', 'Vendredi'),
        ('Saturday', 'fr', 'Samedi'),
        ('Sunday', 'fr', 'Dimanche'),
        
        # Days of the week - Chinese
        ('Monday', 'zh', '星期一'),
        ('Tuesday', 'zh', '星期二'),
        ('Wednesday', 'zh', '星期三'),
        ('Thursday', 'zh', '星期四'),
        ('Friday', 'zh', '星期五'),
        ('Saturday', 'zh', '星期六'),
        ('Sunday', 'zh', '星期日'),
        
        # Business terms - English
        ('CURRENT DATE & TIME', 'en', 'Current Date & Time'),
        ('CUSTOMER INFORMATION', 'en', 'Customer Information'),
        ('BUSINESS INFORMATION', 'en', 'Business Information'),
        ('BUSINESS WORKING HOURS', 'en', 'Business Working Hours'),
        ('SERVICES', 'en', 'Services'),
        ('EXAMPLES OF CONCISE RESPONSES', 'en', 'Examples of Concise Responses'),
        ('FUNCTION INSTRUCTIONS', 'en', 'Function Instructions'),
        
        # Business terms - Arabic
        ('CURRENT DATE & TIME', 'ar', 'التاريخ والوقت الحالي'),
        ('CUSTOMER INFORMATION', 'ar', 'معلومات العميل'),
        ('BUSINESS INFORMATION', 'ar', 'معلومات العمل'),
        ('BUSINESS WORKING HOURS', 'ar', 'ساعات العمل'),
        ('SERVICES', 'ar', 'الخدمات'),
        
        # Business terms - French
        ('CURRENT DATE & TIME', 'fr', 'Date et heure actuelles'),
        ('CUSTOMER INFORMATION', 'fr', 'Informations client'),
        ('BUSINESS INFORMATION', 'fr', 'Informations sur l\'entreprise'),
        ('BUSINESS WORKING HOURS', 'fr', 'Heures d\'ouverture'),
        ('SERVICES', 'fr', 'Services'),
        
        # Welcome messages
        ('Welcome', 'en', 'Welcome to our business'),
        ('Welcome', 'ar', 'مرحبا بكم في عملنا'),
        ('Welcome', 'fr', 'Bienvenue dans notre entreprise'),
        ('Welcome', 'zh', '欢迎来到我们的业务'),
    ]
    
    translation_id = 1
    for phrase, language_code, translated_phrase in translations:
        cursor.execute(
            "INSERT INTO translations (translation_id, phrase, language_code, translated_phrase) VALUES (%s, %s, %s, %s)",
            (translation_id, phrase, language_code, translated_phrase)
        )
        translation_id += 1
    
    print(f"✅ Inserted {len(translations)} translations")

def insert_appointments(cursor):
    """Insert sample appointments with call transcripts"""
    # Get customer and service IDs first
    cursor.execute("SELECT customer_id FROM customer LIMIT 3")
    customer_ids = [row[0] for row in cursor.fetchall()]
    
    cursor.execute("SELECT service_id FROM service LIMIT 3")
    service_ids = [row[0] for row in cursor.fetchall()]
    
    if not customer_ids or not service_ids:
        print("❌ No customers or services found for appointments")
        return
    
    # Sample appointment with call transcript
    call_transcript = """Customer: Hello, I'd like to book an appointment for a haircut.
Agent: Absolutely! I'd be happy to help you schedule that. What day works best for you?
Customer: How about next Tuesday around 2 PM?
Agent: Let me check our availability. Yes, we have Tuesday at 2:00 PM open. Would you prefer men's or women's haircut?
Customer: Women's haircut, please.
Agent: Perfect! I have you down for a women's haircut on Tuesday at 2:00 PM. The service takes about 90 minutes and costs $75. May I have your name and phone number?
Customer: Sarah Johnson, and my number is +12025551002.
Agent: Thank you Sarah! Your appointment is confirmed for Tuesday at 2:00 PM for a women's haircut. We'll see you then!
Customer: Great, thank you so much!
Agent: You're welcome! Have a wonderful day!"""
    
    appointments = [
        (1, customer_ids[0], service_ids[0], '2025-07-30 14:00:00', '2025-07-30 15:30:00', 'confirmed', 
         'Regular customer, prefers shorter styles', call_transcript, 180),
        (1, customer_ids[1] if len(customer_ids) > 1 else customer_ids[0], 
         service_ids[1] if len(service_ids) > 1 else service_ids[0], 
         '2025-07-31 10:00:00', '2025-07-31 10:30:00', 'scheduled', 
         'New customer', None, None),
    ]
    
    for business_id, customer_id, service_id, start_time, end_time, status, notes, transcript, duration in appointments:
        cursor.execute(
            """INSERT INTO appointment (business_id, customer_id, service_id, start_time, end_time, 
               status, notes, call_transcript, call_duration_seconds) 
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (business_id, customer_id, service_id, start_time, end_time, status, notes, transcript, duration)
        )
    
    print(f"✅ Inserted {len(appointments)} appointments")

def show_data_summary(cursor):
    """Show summary of loaded data"""
    print("\n" + "="*60)
    print("DATABASE SUMMARY - YOUR SAMPLE DATA LOADED")
    print("="*60)
    
    # Businesses
    cursor.execute("SELECT name, timezone FROM business ORDER BY business_id")
    businesses = cursor.fetchall()
    print(f"BUSINESSES ({len(businesses)}):")
    for name, timezone in businesses:
        print(f"  • {name} ({timezone})")
    
    # Services by business
    cursor.execute("""
        SELECT b.name, s.name, s.price 
        FROM service s 
        JOIN business b ON s.business_id = b.business_id 
        ORDER BY b.business_id, s.service_id
    """)
    services = cursor.fetchall()
    print(f"\nSERVICES ({len(services)}):")
    current_business = None
    for business_name, service_name, price in services:
        if business_name != current_business:
            print(f"  {business_name}:")
            current_business = business_name
        print(f"    • {service_name} - ${price}")
    
    # Customers by business
    cursor.execute("""
        SELECT b.name, COUNT(c.customer_id) as customer_count
        FROM business b 
        LEFT JOIN customer c ON b.business_id = c.business_id 
        GROUP BY b.business_id, b.name 
        ORDER BY b.business_id
    """)
    customer_counts = cursor.fetchall()
    print(f"\nCUSTOMERS:")
    for business_name, count in customer_counts:
        print(f"  • {business_name}: {count} customers")
    
    # Translations by language
    cursor.execute("""
        SELECT language_code, COUNT(*) as count 
        FROM translations 
        GROUP BY language_code 
        ORDER BY language_code
    """)
    translation_counts = cursor.fetchall()
    print(f"\nTRANSLATIONS:")
    lang_names = {'en': 'English', 'ar': 'Arabic', 'fr': 'French', 'zh': 'Chinese'}
    for lang_code, count in translation_counts:
        lang_name = lang_names.get(lang_code, lang_code)
        print(f"  • {lang_name}: {count} phrases")
    
    print("="*60)
    print("✅ Your complete sample data is now loaded!")
    print("📱 All management pages will show your actual business data")
    print("🌍 Multi-language support is active")
    print("📞 Business phone numbers are configured")
    print("⏰ Business hours are set up")

if __name__ == "__main__":
    load_sample_data()