#!/usr/bin/env node

const mysql = require('mysql2/promise');
const fs = require('fs');

async function setupMySQLDatabase() {
  console.log('🚀 Setting up MySQL database with your sample data...');
  
  // For this demo, we'll use a free MySQL service or local connection
  // Replace these with your actual MySQL credentials
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    port: process.env.MYSQL_PORT || 3306,
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'appointment_db',
    ssl: false
  });

  try {
    console.log('✅ Connected to MySQL');

    // Read and execute schema
    const schema = fs.readFileSync('./mysql_init/01_schema.sql', 'utf8');
    const schemaStatements = schema.split(';').filter(stmt => stmt.trim());
    
    console.log('📋 Creating database schema...');
    for (const statement of schemaStatements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }

    // Read and execute sample data
    const sampleData = fs.readFileSync('./mysql_init/02_sample_data.sql', 'utf8');
    const dataStatements = sampleData.split(';').filter(stmt => stmt.trim());
    
    console.log('📊 Loading sample data...');
    for (const statement of dataStatements) {
      if (statement.trim()) {
        await connection.execute(statement);
      }
    }

    // Verify data loaded
    const [businesses] = await connection.execute('SELECT COUNT(*) as count FROM business');
    const [customers] = await connection.execute('SELECT COUNT(*) as count FROM customer');
    const [services] = await connection.execute('SELECT COUNT(*) as count FROM service');

    console.log('\n============================================================');
    console.log('✅ MySQL DATABASE SETUP COMPLETE');
    console.log('============================================================');
    console.log(`🏢 Businesses: ${businesses[0].count}`);
    console.log(`👥 Customers: ${customers[0].count}`);
    console.log(`💼 Services: ${services[0].count}`);
    console.log('============================================================');
    console.log('🌐 Your application can now connect to MySQL database');
    console.log('============================================================\n');

  } catch (error) {
    console.error('❌ Error setting up MySQL:', error.message);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

setupMySQLDatabase();