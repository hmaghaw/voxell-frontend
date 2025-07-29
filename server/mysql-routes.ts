import type { Express } from "express";
import { createServer, type Server } from "http";
import { mysqlStorage } from "./mysql-storage";
import { testMySQLConnection } from "./mysql-db";
import { format } from "date-fns";

export async function registerMySQLRoutes(app: Express): Promise<Server> {
  // Test MySQL connection on startup
  console.log('🔗 Testing MySQL connection...');
  const connected = await testMySQLConnection();
  if (!connected) {
    console.error('❌ Failed to connect to MySQL. Please check your credentials.');
  }
  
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
      
      if (email === DEMO_USER.email && password === DEMO_USER.password) {
        const user = { ...DEMO_USER };
        delete (user as any).password;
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
      const user = { ...DEMO_USER };
      delete (user as any).password;
      res.json({ user });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    try {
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
  app.get("/api/businesses", async (req, res) => {
    try {
      const businesses = await mysqlStorage.getBusinesses();
      res.json(businesses);
    } catch (error: any) {
      console.error('MySQL Error - businesses:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/business/:id", async (req, res) => {
    try {
      const business = await mysqlStorage.getBusiness(parseInt(req.params.id));
      if (!business) {
        return res.status(404).json({ message: "Business not found" });
      }
      res.json(business);
    } catch (error: any) {
      console.error('MySQL Error - business:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Customer routes
  app.get("/api/customers", async (req, res) => {
    try {
      const businessId = req.query.businessId ? parseInt(req.query.businessId as string) : undefined;
      const customers = await mysqlStorage.getCustomers(businessId);
      res.json(customers);
    } catch (error: any) {
      console.error('MySQL Error - customers:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/customers/:id", async (req, res) => {
    try {
      const customer = await mysqlStorage.getCustomer(parseInt(req.params.id));
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }
      res.json(customer);
    } catch (error: any) {
      console.error('MySQL Error - customer:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Service routes
  app.get("/api/services", async (req, res) => {
    try {
      const businessId = req.query.businessId ? parseInt(req.query.businessId as string) : undefined;
      const services = await mysqlStorage.getServices(businessId);
      res.json(services);
    } catch (error: any) {
      console.error('MySQL Error - services:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/services/:id", async (req, res) => {
    try {
      const service = await mysqlStorage.getService(parseInt(req.params.id));
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error: any) {
      console.error('MySQL Error - service:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Business Hours routes
  app.get("/api/business-hours", async (req, res) => {
    try {
      const businessId = parseInt(req.query.businessId as string) || DEFAULT_BUSINESS_ID;
      const businessHours = await mysqlStorage.getBusinessHours(businessId);
      res.json(businessHours);
    } catch (error: any) {
      console.error('MySQL Error - business hours:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Business Phone routes
  app.get("/api/business-phones", async (req, res) => {
    try {
      const businessId = req.query.businessId ? parseInt(req.query.businessId as string) : undefined;
      const phones = await mysqlStorage.getBusinessPhones(businessId);
      res.json(phones);
    } catch (error: any) {
      console.error('MySQL Error - business phones:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Translation routes
  app.get("/api/translations", async (req, res) => {
    try {
      const languageCode = req.query.languageCode as string;
      const translations = await mysqlStorage.getTranslations(languageCode);
      res.json(translations);
    } catch (error: any) {
      console.error('MySQL Error - translations:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Appointment routes
  app.get("/api/appointments", async (req, res) => {
    try {
      const businessId = req.query.businessId ? parseInt(req.query.businessId as string) : undefined;
      const appointments = await mysqlStorage.getAppointments(businessId);
      res.json(appointments);
    } catch (error: any) {
      console.error('MySQL Error - appointments:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Dashboard metrics
  app.get("/api/dashboard/metrics", async (req, res) => {
    try {
      const metrics = await mysqlStorage.getDashboardMetrics();
      res.json(metrics);
    } catch (error: any) {
      console.error('MySQL Error - dashboard metrics:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Database browser routes
  app.get("/api/database/tables", async (req, res) => {
    try {
      const tables = await mysqlStorage.getDatabaseTables();
      res.json(tables);
    } catch (error: any) {
      console.error('MySQL Error - database tables:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/database/table/:tableName", async (req, res) => {
    try {
      const { tableName } = req.params;
      const data = await mysqlStorage.getTableData(tableName);
      res.json(data);
    } catch (error: any) {
      console.error('MySQL Error - table data:', error);
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/database/query", async (req, res) => {
    try {
      const { query } = req.body;
      const results = await mysqlStorage.executeCustomQuery(query);
      res.json(results);
    } catch (error: any) {
      console.error('MySQL Error - custom query:', error);
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}