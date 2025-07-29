import { 
  type Business, type InsertBusiness, 
  type Customer, type InsertCustomer,
  type Service, type InsertService,
  type Appointment, type InsertAppointment,
  type BusinessHours, type InsertBusinessHours,
  type BusinessPhone, type InsertBusinessPhone,
  type Translation, type InsertTranslation,
  business,
  customer,
  service,
  appointment,
  businessHours,
  businessPhone,
  translations
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte, sql } from "drizzle-orm";

export interface IStorage {
  // Business management
  getBusiness(id: number): Promise<Business | undefined>;
  getBusinesses(): Promise<Business[]>;
  createBusiness(business: InsertBusiness): Promise<Business>;
  updateBusiness(id: number, updates: Partial<Business>): Promise<Business | undefined>;
  
  // Customer management
  getCustomers(businessId: number, limit?: number, offset?: number): Promise<Customer[]>;
  getCustomer(id: number): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: number, updates: Partial<Customer>): Promise<Customer | undefined>;
  getCustomerByPhone(businessId: number, phone: string): Promise<Customer | undefined>;
  
  // Service management
  getServices(businessId: number): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: number, updates: Partial<Service>): Promise<Service | undefined>;
  
  // Appointment management
  getAppointments(businessId: number, limit?: number, offset?: number): Promise<Appointment[]>;
  getAppointment(id: number): Promise<Appointment | undefined>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: number, updates: Partial<Appointment>): Promise<Appointment | undefined>;
  getTodaysAppointments(businessId: number): Promise<Appointment[]>;
  getUpcomingAppointments(businessId: number, days?: number): Promise<Appointment[]>;
  
  // Business hours
  getBusinessHours(businessId: number): Promise<BusinessHours[]>;
  createBusinessHours(hours: InsertBusinessHours): Promise<BusinessHours>;
  updateBusinessHours(id: number, updates: Partial<BusinessHours>): Promise<BusinessHours | undefined>;
  
  // Dashboard metrics
  getDashboardMetrics(businessId: number): Promise<any>;
  getAppointmentStats(businessId: number): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  // Business management
  async getBusiness(id: number): Promise<Business | undefined> {
    const [result] = await db.select().from(business).where(eq(business.businessId, id));
    return result;
  }

  async getBusinesses(): Promise<Business[]> {
    return await db.select().from(business);
  }

  async createBusiness(businessData: InsertBusiness): Promise<Business> {
    const [result] = await db.insert(business).values(businessData).returning();
    return result;
  }

  async updateBusiness(id: number, updates: Partial<Business>): Promise<Business | undefined> {
    const [result] = await db.update(business)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(business.businessId, id))
      .returning();
    return result;
  }

  // Customer management
  async getCustomers(businessId: number, limit?: number, offset?: number): Promise<Customer[]> {
    let query = db.select().from(customer).where(eq(customer.businessId, businessId));
    
    if (limit) {
      query = query.limit(limit);
    }
    if (offset) {
      query = query.offset(offset);
    }
    
    return await query;
  }

  async getCustomer(id: number): Promise<Customer | undefined> {
    const [result] = await db.select().from(customer).where(eq(customer.customerId, id));
    return result;
  }

  async createCustomer(customerData: InsertCustomer): Promise<Customer> {
    const [result] = await db.insert(customer).values(customerData).returning();
    return result;
  }

  async updateCustomer(id: number, updates: Partial<Customer>): Promise<Customer | undefined> {
    const [result] = await db.update(customer)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(customer.customerId, id))
      .returning();
    return result;
  }

  async getCustomerByPhone(businessId: number, phone: string): Promise<Customer | undefined> {
    const [result] = await db.select().from(customer)
      .where(and(eq(customer.businessId, businessId), eq(customer.customerPhone, phone)));
    return result;
  }

  // Service management
  async getServices(businessId: number): Promise<Service[]> {
    return await db.select().from(service).where(eq(service.businessId, businessId));
  }

  async getService(id: number): Promise<Service | undefined> {
    const [result] = await db.select().from(service).where(eq(service.serviceId, id));
    return result;
  }

  async createService(serviceData: InsertService): Promise<Service> {
    const [result] = await db.insert(service).values(serviceData).returning();
    return result;
  }

  async updateService(id: number, updates: Partial<Service>): Promise<Service | undefined> {
    const [result] = await db.update(service)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(service.serviceId, id))
      .returning();
    return result;
  }

  // Appointment management
  async getAppointments(businessId: number, limit?: number, offset?: number): Promise<Appointment[]> {
    let query = db.select().from(appointment)
      .where(eq(appointment.businessId, businessId))
      .orderBy(desc(appointment.startTime));
    
    if (limit) {
      query = query.limit(limit);
    }
    if (offset) {
      query = query.offset(offset);
    }
    
    return await query;
  }

  async getAppointment(id: number): Promise<Appointment | undefined> {
    const [result] = await db.select().from(appointment).where(eq(appointment.appointmentId, id));
    return result;
  }

  async createAppointment(appointmentData: InsertAppointment): Promise<Appointment> {
    const [result] = await db.insert(appointment).values(appointmentData).returning();
    return result;
  }

  async updateAppointment(id: number, updates: Partial<Appointment>): Promise<Appointment | undefined> {
    const [result] = await db.update(appointment)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(appointment.appointmentId, id))
      .returning();
    return result;
  }

  async getTodaysAppointments(businessId: number): Promise<Appointment[]> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    return await db.select().from(appointment)
      .where(and(
        eq(appointment.businessId, businessId),
        gte(appointment.startTime, startOfDay),
        lte(appointment.startTime, endOfDay)
      ))
      .orderBy(appointment.startTime);
  }

  async getUpcomingAppointments(businessId: number, days: number = 7): Promise<Appointment[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + days);

    return await db.select().from(appointment)
      .where(and(
        eq(appointment.businessId, businessId),
        gte(appointment.startTime, now),
        lte(appointment.startTime, futureDate)
      ))
      .orderBy(appointment.startTime);
  }

  // Business hours
  async getBusinessHours(businessId: number): Promise<BusinessHours[]> {
    return await db.select().from(businessHours)
      .where(eq(businessHours.businessId, businessId))
      .orderBy(businessHours.dayOfWeek);
  }

  async createBusinessHours(hoursData: InsertBusinessHours): Promise<BusinessHours> {
    const [result] = await db.insert(businessHours).values(hoursData).returning();
    return result;
  }

  async updateBusinessHours(id: number, updates: Partial<BusinessHours>): Promise<BusinessHours | undefined> {
    const [result] = await db.update(businessHours)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(businessHours.businessHoursId, id))
      .returning();
    return result;
  }

  // Dashboard metrics
  async getDashboardMetrics(businessId: number): Promise<any> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    // Get appointments today
    const appointmentsToday = await db.select({ count: sql<number>`count(*)` })
      .from(appointment)
      .where(and(
        eq(appointment.businessId, businessId),
        gte(appointment.startTime, startOfDay),
        lte(appointment.startTime, endOfDay)
      ));

    // Get upcoming appointments (next 7 days)
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + 7);
    
    const upcomingAppointments = await db.select({ count: sql<number>`count(*)` })
      .from(appointment)
      .where(and(
        eq(appointment.businessId, businessId),
        gte(appointment.startTime, endOfDay),
        lte(appointment.startTime, futureDate)
      ));

    // Get total customers
    const totalCustomers = await db.select({ count: sql<number>`count(*)` })
      .from(customer)
      .where(eq(customer.businessId, businessId));

    // Get monthly revenue (this month)
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const monthlyRevenue = await db.select({ 
      revenue: sql<number>`sum(cast(${service.price} as decimal))` 
    })
      .from(appointment)
      .innerJoin(service, eq(appointment.serviceId, service.serviceId))
      .where(and(
        eq(appointment.businessId, businessId),
        gte(appointment.startTime, startOfMonth),
        lte(appointment.startTime, endOfMonth),
        eq(appointment.status, 'completed')
      ));

    return {
      appointmentsToday: appointmentsToday[0]?.count || 0,
      upcomingAppointments: upcomingAppointments[0]?.count || 0,
      totalCustomers: totalCustomers[0]?.count || 0,
      monthlyRevenue: monthlyRevenue[0]?.revenue || 0
    };
  }

  async getAppointmentStats(businessId: number): Promise<any> {
    // Get appointment status distribution
    const statusStats = await db.select({
      status: appointment.status,
      count: sql<number>`count(*)`
    })
      .from(appointment)
      .where(eq(appointment.businessId, businessId))
      .groupBy(appointment.status);

    return {
      statusDistribution: statusStats
    };
  }
}

export const storage = new DatabaseStorage();