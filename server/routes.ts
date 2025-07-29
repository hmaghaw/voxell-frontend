import type { Express } from "express";
import { createServer, type Server } from "http";
import { mysqlStorage } from "./mysql-storage";
import { testMySQLConnection } from "./mysql-db";
import { format } from "date-fns";
import { 
  insertBusinessSchema, 
  insertCustomerSchema, 
  insertServiceSchema, 
  insertAppointmentSchema,
  insertBusinessHoursSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Test MySQL connection on startup
  await testMySQLConnection();
  
  // For demo purposes, we'll use business ID 1 as the default business
  const DEFAULT_BUSINESS_ID = 1;

  // Demo user for authentication
  const DEMO_USER = {
    id: "1",
    email: "admin@elitewellness.com",
    password: "admin123",
    firstName: "Sarah",
    lastName: "Manager",
    role: "admin",
    department: "Management"
  };

  // Authentication routes
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      // Simple demo authentication
      if (email === DEMO_USER.email && password === DEMO_USER.password) {
        const user = { ...DEMO_USER };
        delete (user as any).password; // Don't send password back
        res.json({ user });
      } else {
        res.status(401).json({ message: "Invalid credentials" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/register", async (req, res) => {
    try {
      // For demo, just return the demo user
      const user = { ...DEMO_USER };
      delete (user as any).password;
      res.json({ user });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
      // For demo, always return the demo user as logged in
      const user = { ...DEMO_USER };
      delete (user as any).password;
      res.json({ user });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    try {
      res.json({ message: "Logged out successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Business routes
  app.get("/api/business", async (req, res) => {
    try {
      const businesses = await storage.getBusinesses();
      res.json(businesses);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/business/:id", async (req, res) => {
    try {
      const business = await storage.getBusiness(parseInt(req.params.id));
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      res.json(business);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/business", async (req, res) => {
    try {
      const businessData = insertBusinessSchema.parse(req.body);
      const business = await storage.createBusiness(businessData);
      res.status(201).json(business);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Customer routes
  app.get("/api/customers", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const customers = await storage.getCustomers(businessId, limit, offset);
      res.json(customers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.getCustomer(parseInt(req.params.id));
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const customerData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(customerData);
      res.status(201).json(customer);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Service routes
  app.get("/api/services", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const services = await storage.getServices(businessId);
      res.json(services);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/services/:id", async (req, res) => {
    try {
      const service = await storage.getService(parseInt(req.params.id));
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      const serviceData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(serviceData);
      res.status(201).json(service);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Appointment routes
  app.get("/api/appointments", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      const appointments = await storage.getAppointments(businessId, limit, offset);
      res.json(appointments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/appointments/today", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const appointments = await storage.getTodaysAppointments(businessId);
      res.json(appointments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/appointments/upcoming", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const days = parseInt(req.query.days as string) || 7;
      const appointments = await storage.getUpcomingAppointments(businessId, days);
      res.json(appointments);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/appointments/:id", async (req, res) => {
    try {
      const appointment = await storage.getAppointment(parseInt(req.params.id));
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/appointments", async (req, res) => {
    try {
      const appointmentData = insertAppointmentSchema.parse(req.body);
      const appointment = await storage.createAppointment(appointmentData);
      res.status(201).json(appointment);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/appointments/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const appointment = await storage.updateAppointment(id, updates);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Business hours routes
  app.get("/api/business-hours", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const hours = await storage.getBusinessHours(businessId);
      res.json(hours);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/business-hours", async (req, res) => {
    try {
      const hoursData = insertBusinessHoursSchema.parse(req.body);
      const hours = await storage.createBusinessHours(hoursData);
      res.status(201).json(hours);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Management API routes for the new management pages
  
  // Businesses route
  app.get("/api/businesses", async (req, res) => {
    try {
      const businesses = await storage.getBusinesses();
      res.json(businesses);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Services routes
  app.get("/api/services", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const language = req.query.language as string || 'en';
      const services = await storage.getServices(businessId);
      res.json({ data: services });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Customers routes
  app.get("/api/customers", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const customers = await storage.getCustomers(businessId);
      res.json({ data: customers });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Business phones routes
  app.get("/api/business-phones", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      // For demo purposes, return mock phone data
      const phones = [
        {
          business_phone_id: 1,
          business_id: businessId,
          business_phone: "+1 (555) 123-4567",
          is_primary: true,
          created_at: new Date().toISOString()
        },
        {
          business_phone_id: 2,
          business_id: businessId,
          business_phone: "+1 (555) 987-6543",
          is_primary: false,
          created_at: new Date().toISOString()
        }
      ];
      res.json({ data: phones });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Translations routes
  app.get("/api/translations", async (req, res) => {
    try {
      const language = req.query.language as string || 'en';
      // For demo purposes, return mock translation data
      const translations = [
        {
          translation_id: 1,
          phrase: "Welcome",
          language_code: language,
          translated_phrase: language === 'es' ? 'Bienvenido' : language === 'fr' ? 'Bienvenue' : 'Welcome',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          translation_id: 2,
          phrase: "Appointment",
          language_code: language,
          translated_phrase: language === 'es' ? 'Cita' : language === 'fr' ? 'Rendez-vous' : 'Appointment',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
      res.json({ data: translations });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // External API proxy - fetch appointments from external service
  app.get("/api/external/appointments", async (req, res) => {
    try {
      const { startDate, endDate, businessId, viewType } = req.query;
      console.log('External API called with:', { startDate, endDate, businessId, viewType });
      
      // Call external API
      const externalUrl = 'https://coffeehome.ca/api/appointments/search';
      const params = new URLSearchParams({
        startDate: startDate as string || format(new Date(), 'yyyy-MM-dd'),
        endDate: endDate as string || format(new Date(), 'yyyy-MM-dd'),
        businessId: businessId as string || '1',
        viewType: viewType as string || 'week'
      });
      
      console.log(`Calling external API: ${externalUrl}?${params}`);
      
      const response = await fetch(`${externalUrl}?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Elite-Wellness-Spa-Calendar/1.0'
        },
        timeout: 10000 // 10 second timeout
      });
      
      if (!response.ok) {
        throw new Error(`External API error: ${response.status} ${response.statusText}`);
      }
      
      const externalData = await response.json();
      console.log('External API response:', externalData);
      
      res.json(externalData);
    } catch (error: any) {
      console.error('External API error:', error.message);
      
      // If external API fails, fall back to local data with a warning
      console.log('Falling back to local appointment data...');
      
      const localAppointments = await db.select({
        appointmentId: appointment.appointmentId,
        startTime: appointment.startTime,
        endTime: appointment.endTime,
        status: appointment.status,
        notes: appointment.notes,
        callTranscript: appointment.callTranscript,
        customer: {
          customerId: customer.customerId,
          firstName: customer.firstName,
          lastName: customer.lastName,
          customerPhone: customer.customerPhone,
          email: customer.email,
        },
        service: {
          serviceId: service.serviceId,
          name: service.name,
          description: service.description,
          price: service.price,
          durationMinutes: service.durationMinutes,
        }
      })
      .from(appointment)
      .innerJoin(customer, eq(appointment.customerId, customer.customerId))
      .innerJoin(service, eq(appointment.serviceId, service.serviceId))
      .where(eq(appointment.businessId, DEFAULT_BUSINESS_ID))
      .orderBy(appointment.startTime);
      
      res.json({
        data: localAppointments,
        warning: `External API (https://coffeehome.ca/api/appointments/search) unavailable. Using local data as fallback.`,
        error: error.message,
        timestamp: new Date().toISOString()
      });
    }
  });

  // Keep local calendar route as backup
  app.get("/api/calendar/appointments", async (req, res) => {
    try {
      const { start, businessId } = req.query;
      console.log('Local Calendar API called with:', { start, businessId });
      
      // Get appointments with customer and service details from local database
      const appointmentsWithDetails = await db.select({
        appointmentId: appointment.appointmentId,
        startTime: appointment.startTime,
        endTime: appointment.endTime,
        status: appointment.status,
        notes: appointment.notes,
        callTranscript: appointment.callTranscript,
        customer: {
          customerId: customer.customerId,
          firstName: customer.firstName,
          lastName: customer.lastName,
          customerPhone: customer.customerPhone,
          email: customer.email,
        },
        service: {
          serviceId: service.serviceId,
          name: service.name,
          description: service.description,
          price: service.price,
          durationMinutes: service.durationMinutes,
        }
      })
      .from(appointment)
      .innerJoin(customer, eq(appointment.customerId, customer.customerId))
      .innerJoin(service, eq(appointment.serviceId, service.serviceId))
      .where(eq(appointment.businessId, DEFAULT_BUSINESS_ID))
      .orderBy(appointment.startTime);
      
      res.json(appointmentsWithDetails);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Dashboard metrics - updated for appointment system
  app.get("/api/dashboard/metrics", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const metrics = await storage.getDashboardMetrics(businessId);
      res.json(metrics);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/dashboard/appointment-stats", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const stats = await storage.getAppointmentStats(businessId);
      res.json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Database browser endpoints
  app.get('/api/database/tables', async (req, res) => {
    try {
      const result = await db.execute(`
        SELECT 
          table_name,
          (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name AND table_schema = 'public') as column_count
        FROM information_schema.tables t
        WHERE table_schema = 'public'
        ORDER BY table_name
      `);
      res.json(result.rows);
    } catch (error) {
      console.error('Database tables error:', error);
      res.status(500).json({ error: 'Failed to fetch tables' });
    }
  });

  app.get('/api/database/table-data', async (req, res) => {
    try {
      const { table } = req.query;
      if (!table || typeof table !== 'string') {
        return res.status(400).json({ error: 'Table name required' });
      }
      
      // Whitelist allowed tables for security
      const allowedTables = ['business', 'customer', 'service', 'appointment', 'business_hours', 'business_phone', 'translations'];
      if (!allowedTables.includes(table)) {
        return res.status(400).json({ error: 'Table not allowed' });
      }
      
      const result = await db.execute(`SELECT * FROM ${table} LIMIT 100`);
      res.json(result.rows);
    } catch (error) {
      console.error('Database table data error:', error);
      res.status(500).json({ error: 'Failed to fetch table data' });
    }
  });

  app.post('/api/database/query', async (req, res) => {
    try {
      const { query } = req.body;
      if (!query || typeof query !== 'string') {
        return res.status(400).json({ error: 'Query required' });
      }
      
      // Only allow SELECT queries for safety
      if (!query.trim().toLowerCase().startsWith('select')) {
        return res.status(400).json({ error: 'Only SELECT queries are allowed' });
      }
      
      const result = await db.execute(query);
      res.json(result.rows);
    } catch (error: any) {
      console.error('Database query error:', error);
      res.status(500).json({ error: error.message || 'Query execution failed' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}