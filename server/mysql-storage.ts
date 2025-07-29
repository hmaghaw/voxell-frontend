import { executeQuery } from './mysql-db';

export class MySQLStorage {
  // Business operations
  async getBusinesses() {
    const results = await executeQuery('SELECT * FROM business ORDER BY business_id');
    return results;
  }

  async getBusiness(id: number) {
    const results = await executeQuery('SELECT * FROM business WHERE business_id = ?', [id]);
    return Array.isArray(results) ? results[0] : null;
  }

  // Customer operations  
  async getCustomers(businessId?: number) {
    if (businessId) {
      const results = await executeQuery(
        'SELECT * FROM customer WHERE business_id = ? ORDER BY customer_id', 
        [businessId]
      );
      return results;
    }
    
    const results = await executeQuery('SELECT * FROM customer ORDER BY customer_id');
    return results;
  }

  async getCustomer(id: number) {
    const results = await executeQuery('SELECT * FROM customer WHERE customer_id = ?', [id]);
    return Array.isArray(results) ? results[0] : null;
  }

  // Service operations
  async getServices(businessId?: number) {
    if (businessId) {
      const results = await executeQuery(
        'SELECT * FROM service WHERE business_id = ? AND is_active = TRUE ORDER BY service_id', 
        [businessId]
      );
      return results;
    }
    
    const results = await executeQuery('SELECT * FROM service WHERE is_active = TRUE ORDER BY service_id');
    return results;
  }

  async getService(id: number) {
    const results = await executeQuery('SELECT * FROM service WHERE service_id = ?', [id]);
    return Array.isArray(results) ? results[0] : null;
  }

  // Business Hours operations
  async getBusinessHours(businessId: number) {
    const results = await executeQuery(
      'SELECT * FROM business_hours WHERE business_id = ? ORDER BY day_of_week', 
      [businessId]
    );
    return results;
  }

  // Business Phone operations
  async getBusinessPhones(businessId?: number) {
    if (businessId) {
      const results = await executeQuery(
        'SELECT * FROM business_phone WHERE business_id = ? ORDER BY is_primary DESC', 
        [businessId]
      );
      return results;
    }
    
    const results = await executeQuery('SELECT * FROM business_phone ORDER BY business_id, is_primary DESC');
    return results;
  }

  // Translation operations
  async getTranslations(languageCode?: string) {
    if (languageCode) {
      const results = await executeQuery(
        'SELECT * FROM translations WHERE language_code = ? ORDER BY phrase', 
        [languageCode]
      );
      return results;
    }
    
    const results = await executeQuery('SELECT * FROM translations ORDER BY phrase, language_code');
    return results;
  }

  // Appointment operations
  async getAppointments(businessId?: number) {
    if (businessId) {
      const results = await executeQuery(`
        SELECT a.*, 
               c.first_name, c.last_name, c.customer_phone,
               s.name as service_name, s.duration_minutes, s.price
        FROM appointment a
        JOIN customer c ON a.customer_id = c.customer_id
        JOIN service s ON a.service_id = s.service_id
        WHERE a.business_id = ?
        ORDER BY a.start_time DESC
      `, [businessId]);
      return results;
    }
    
    const results = await executeQuery(`
      SELECT a.*, 
             c.first_name, c.last_name, c.customer_phone,
             s.name as service_name, s.duration_minutes, s.price,
             b.name as business_name
      FROM appointment a
      JOIN customer c ON a.customer_id = c.customer_id
      JOIN service s ON a.service_id = s.service_id
      JOIN business b ON a.business_id = b.business_id
      ORDER BY a.start_time DESC
    `);
    return results;
  }

  // Dashboard metrics
  async getDashboardMetrics() {
    const [appointmentsToday] = await executeQuery(`
      SELECT COUNT(*) as count 
      FROM appointment 
      WHERE DATE(start_time) = CURDATE()
    `) as any[];

    const [upcomingAppointments] = await executeQuery(`
      SELECT COUNT(*) as count 
      FROM appointment 
      WHERE start_time > NOW()
    `) as any[];

    const [totalCustomers] = await executeQuery(`
      SELECT COUNT(*) as count 
      FROM customer 
      WHERE is_active = TRUE
    `) as any[];

    const [monthlyRevenue] = await executeQuery(`
      SELECT COALESCE(SUM(s.price), 0) as revenue
      FROM appointment a
      JOIN service s ON a.service_id = s.service_id
      WHERE MONTH(a.start_time) = MONTH(NOW()) 
        AND YEAR(a.start_time) = YEAR(NOW())
        AND a.status = 'completed'
    `) as any[];

    return {
      appointmentsToday: appointmentsToday.count.toString(),
      upcomingAppointments: upcomingAppointments.count.toString(),
      totalCustomers: totalCustomers.count.toString(),
      monthlyRevenue: parseFloat(monthlyRevenue.revenue || 0).toFixed(2)
    };
  }

  // Database tables for browser
  async getDatabaseTables() {
    const results = await executeQuery(`
      SELECT TABLE_NAME as table_name,
             (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
              WHERE TABLE_NAME = t.TABLE_NAME AND TABLE_SCHEMA = DATABASE()) as column_count
      FROM INFORMATION_SCHEMA.TABLES t
      WHERE TABLE_SCHEMA = DATABASE()
      ORDER BY TABLE_NAME
    `);
    return results;
  }

  async getTableData(tableName: string) {
    // Security: whitelist allowed tables
    const allowedTables = [
      'business', 'customer', 'service', 'appointment', 
      'business_hours', 'business_phone', 'translations',
      'business_messages', 'service_translation', 'business_admin_phone'
    ];
    
    if (!allowedTables.includes(tableName)) {
      throw new Error('Table not allowed');
    }
    
    const results = await executeQuery(`SELECT * FROM ${tableName} LIMIT 100`);
    return results;
  }

  async executeCustomQuery(query: string) {
    // Security: only allow SELECT queries
    if (!query.trim().toLowerCase().startsWith('select')) {
      throw new Error('Only SELECT queries are allowed');
    }
    
    const results = await executeQuery(query);
    return results;
  }
}

export const mysqlStorage = new MySQLStorage();