import { 
  type Business, type InsertBusiness, 
  type Customer, type InsertCustomer,
  type Service, type InsertService,
  type Appointment, type InsertAppointment,
  type BusinessHours, type InsertBusinessHours,
  business,
  customer,
  service,
  appointment,
  businessHours
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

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
  private businesses: Map<number, Business>;
  private customers: Map<number, Customer>;
  private services: Map<number, Service>;
  private appointments: Map<number, Appointment>;
  private businessHours: Map<number, BusinessHours>;
  private nextBusinessId: number;
  private nextCustomerId: number;
  private nextServiceId: number;
  private nextAppointmentId: number;
  private nextBusinessHoursId: number;

  constructor() {
    this.businesses = new Map();
    this.customers = new Map();
    this.services = new Map();
    this.appointments = new Map();
    this.businessHours = new Map();
    this.nextBusinessId = 1;
    this.nextCustomerId = 1;
    this.nextServiceId = 1;
    this.nextAppointmentId = 1;
    this.nextBusinessHoursId = 1;
    this.seedData();
  }

  private seedData() {
    // Create demo business
    const demoBusiness: Business = {
      businessId: 1,
      name: "Elite Wellness Spa",
      timezone: "America/New_York",
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.businesses.set(1, demoBusiness);

    // Create demo services
    const demoServices: Service[] = [
      {
        serviceId: 1,
        businessId: 1,
        name: "Deep Tissue Massage",
        description: "60-minute therapeutic deep tissue massage",
        durationMinutes: 60,
        price: "120.00",
        isActive: true,
        bufferBeforeMinutes: 15,
        bufferAfterMinutes: 15,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 2,
        businessId: 1,
        name: "Facial Treatment",
        description: "Relaxing 45-minute facial treatment",
        durationMinutes: 45,
        price: "85.00",
        isActive: true,
        bufferBeforeMinutes: 10,
        bufferAfterMinutes: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        serviceId: 3,
        businessId: 1,
        name: "Consultation",
        description: "Initial consultation and assessment",
        durationMinutes: 30,
        price: "50.00",
        isActive: true,
        bufferBeforeMinutes: 5,
        bufferAfterMinutes: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];
    demoServices.forEach(service => this.services.set(service.serviceId, service));

    // Create demo customers
    const demoCustomers: Customer[] = [
      {
        customerId: 1,
        businessId: 1,
        customerPhone: "+1234567890",
        firstName: "John",
        lastName: "Smith",
        email: "john.smith@email.com",
        language: "en",
        notes: "Prefers morning appointments",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        customerId: 2,
        businessId: 1,
        customerPhone: "+1987654321",
        firstName: "Sarah",
        lastName: "Johnson",
        email: "sarah.j@email.com",
        language: "en",
        notes: "Regular customer, enjoys deep tissue massage",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        customerId: 3,
        businessId: 1,
        customerPhone: "+1555123456",
        firstName: "Maria",
        lastName: "Garcia",
        email: "maria.garcia@email.com",
        language: "es",
        notes: "Prefers Spanish communication",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];
    demoCustomers.forEach(customer => this.customers.set(customer.customerId, customer));

    // Create demo appointments
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const demoAppointments: Appointment[] = [
      {
        appointmentId: 1,
        businessId: 1,
        customerId: 1,
        serviceId: 1,
        startTime: new Date(today.getTime() + 10 * 60 * 60 * 1000), // 10 AM today
        endTime: new Date(today.getTime() + 11 * 60 * 60 * 1000), // 11 AM today
        status: "confirmed",
        notes: "First-time customer",
        callTranscript: "Representative: Thank you for calling Elite Wellness Spa, this is Sarah. How can I help you today?\n\nCustomer: Hi, I'd like to book a deep tissue massage for today if possible.\n\nRepresentative: I'd be happy to help! Let me check our availability for today. We have a 10:00 AM slot available with our therapist Michael. Would that work?\n\nCustomer: Perfect! That sounds great.\n\nRepresentative: Wonderful! Can I get your name and phone number?\n\nCustomer: It's John Smith, and my number is (555) 123-4567.\n\nRepresentative: Great! You're all set for today at 10:00 AM for a 60-minute deep tissue massage. We'll send you a confirmation text.",
        callDuration: 185,
        callRecordingUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        appointmentId: 2,
        businessId: 1,
        customerId: 2,
        serviceId: 2,
        startTime: new Date(today.getTime() + 14 * 60 * 60 * 1000), // 2 PM today
        endTime: new Date(today.getTime() + 14.75 * 60 * 60 * 1000), // 2:45 PM today
        status: "scheduled",
        notes: "Regular appointment",
        callTranscript: "Representative: Elite Wellness Spa, this is Sarah speaking. How may I assist you?\n\nCustomer: Hi Sarah! This is Sarah Johnson. I'd like to schedule my regular facial treatment.\n\nRepresentative: Hi Sarah! So nice to hear from you again. I see you usually prefer our Hydrating Facial. Would you like to book that for your usual time slot?\n\nCustomer: Yes, that would be perfect. Could we do today at 2 PM?\n\nRepresentative: Absolutely! I have you down for today at 2:00 PM for a 45-minute Hydrating Facial. Same phone number?\n\nCustomer: Yes, that's correct. Thank you so much!\n\nRepresentative: You're welcome! See you at 2 PM today.",
        callDuration: 156,
        callRecordingUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        appointmentId: 3,
        businessId: 1,
        customerId: 3,
        serviceId: 3,
        startTime: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 9 * 60 * 60 * 1000), // 9 AM tomorrow
        endTime: new Date(today.getTime() + 24 * 60 * 60 * 1000 + 9.5 * 60 * 60 * 1000), // 9:30 AM tomorrow
        status: "scheduled",
        notes: "Initial consultation",
        callTranscript: "Representative: Buenos días, Elite Wellness Spa, habla Sarah. ¿Cómo puedo ayudarle?\n\nCustomer: Hola, me gustaría hacer una consulta inicial para ver qué servicios ofrecen.\n\nRepresentative: ¡Perfecto! Ofrecemos consultas gratuitas de 30 minutos. ¿Le parece bien mañana a las 9 de la mañana?\n\nCustomer: Sí, eso está perfecto. Mi nombre es Maria Garcia.\n\nRepresentative: Excelente, María. La tengo anotada para mañana a las 9:00 AM para una consulta inicial. ¿Cuál es su número de teléfono?\n\nCustomer: Es el (555) 123-4567.\n\nRepresentative: Perfecto. Nos vemos mañana. ¡Que tenga un buen día!",
        callDuration: 198,
        callRecordingUrl: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ];
    demoAppointments.forEach(appointment => this.appointments.set(appointment.appointmentId, appointment));

    // Create business hours (Monday-Friday 9AM-6PM, Saturday 9AM-3PM, Sunday closed)
    const demoBusinessHours: BusinessHours[] = [
      { businessHoursId: 1, businessId: 1, dayOfWeek: 0, openTime: "09:00", closeTime: "18:00", isClosed: false, createdAt: new Date(), updatedAt: new Date() }, // Monday
      { businessHoursId: 2, businessId: 1, dayOfWeek: 1, openTime: "09:00", closeTime: "18:00", isClosed: false, createdAt: new Date(), updatedAt: new Date() }, // Tuesday
      { businessHoursId: 3, businessId: 1, dayOfWeek: 2, openTime: "09:00", closeTime: "18:00", isClosed: false, createdAt: new Date(), updatedAt: new Date() }, // Wednesday
      { businessHoursId: 4, businessId: 1, dayOfWeek: 3, openTime: "09:00", closeTime: "18:00", isClosed: false, createdAt: new Date(), updatedAt: new Date() }, // Thursday
      { businessHoursId: 5, businessId: 1, dayOfWeek: 4, openTime: "09:00", closeTime: "18:00", isClosed: false, createdAt: new Date(), updatedAt: new Date() }, // Friday
      { businessHoursId: 6, businessId: 1, dayOfWeek: 5, openTime: "09:00", closeTime: "15:00", isClosed: false, createdAt: new Date(), updatedAt: new Date() }, // Saturday
      { businessHoursId: 7, businessId: 1, dayOfWeek: 6, openTime: null, closeTime: null, isClosed: true, createdAt: new Date(), updatedAt: new Date() } // Sunday
    ];
    demoBusinessHours.forEach(hours => this.businessHours.set(hours.businessHoursId, hours));

    this.nextBusinessId = 2;
    this.nextCustomerId = 4;
    this.nextServiceId = 4;
    this.nextAppointmentId = 4;
    this.nextBusinessHoursId = 8;
  }

  // Business management
  async getBusiness(id: number): Promise<Business | undefined> {
    return this.businesses.get(id);
  }

  async getBusinesses(): Promise<Business[]> {
    return Array.from(this.businesses.values());
  }

  async createBusiness(insertBusiness: InsertBusiness): Promise<Business> {
    const id = this.nextBusinessId++;
    const business: Business = {
      ...insertBusiness,
      businessId: id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.businesses.set(id, business);
    return business;
  }

  async updateBusiness(id: number, updates: Partial<Business>): Promise<Business | undefined> {
    const business = this.businesses.get(id);
    if (!business) return undefined;
    
    const updatedBusiness = { ...business, ...updates, updatedAt: new Date() };
    this.businesses.set(id, updatedBusiness);
    return updatedBusiness;
  }

  // Customer management
  async getCustomers(businessId: number, limit = 50, offset = 0): Promise<Customer[]> {
    const customers = Array.from(this.customers.values())
      .filter(customer => customer.businessId === businessId)
      .slice(offset, offset + limit);
    return customers;
  }

  async getCustomer(id: number): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = this.nextCustomerId++;
    const customer: Customer = {
      ...insertCustomer,
      customerId: id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.customers.set(id, customer);
    return customer;
  }

  async updateCustomer(id: number, updates: Partial<Customer>): Promise<Customer | undefined> {
    const customer = this.customers.get(id);
    if (!customer) return undefined;
    
    const updatedCustomer = { ...customer, ...updates, updatedAt: new Date() };
    this.customers.set(id, updatedCustomer);
    return updatedCustomer;
  }

  async getCustomerByPhone(businessId: number, phone: string): Promise<Customer | undefined> {
    return Array.from(this.customers.values())
      .find(customer => customer.businessId === businessId && customer.customerPhone === phone);
  }

  // Service management
  async getServices(businessId: number): Promise<Service[]> {
    return Array.from(this.services.values())
      .filter(service => service.businessId === businessId && service.isActive);
  }

  async getService(id: number): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = this.nextServiceId++;
    const service: Service = {
      ...insertService,
      serviceId: id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.services.set(id, service);
    return service;
  }

  async updateService(id: number, updates: Partial<Service>): Promise<Service | undefined> {
    const service = this.services.get(id);
    if (!service) return undefined;
    
    const updatedService = { ...service, ...updates, updatedAt: new Date() };
    this.services.set(id, updatedService);
    return updatedService;
  }

  // Appointment management
  async getAppointments(businessId: number, limit = 50, offset = 0): Promise<Appointment[]> {
    const appointments = Array.from(this.appointments.values())
      .filter(appointment => appointment.businessId === businessId)
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .slice(offset, offset + limit);
    return appointments;
  }

  async getAppointment(id: number): Promise<Appointment | undefined> {
    return this.appointments.get(id);
  }

  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const id = this.nextAppointmentId++;
    const appointment: Appointment = {
      ...insertAppointment,
      appointmentId: id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.appointments.set(id, appointment);
    return appointment;
  }

  async updateAppointment(id: number, updates: Partial<Appointment>): Promise<Appointment | undefined> {
    const appointment = this.appointments.get(id);
    if (!appointment) return undefined;
    
    const updatedAppointment = { ...appointment, ...updates, updatedAt: new Date() };
    this.appointments.set(id, updatedAppointment);
    return updatedAppointment;
  }

  async getTodaysAppointments(businessId: number): Promise<Appointment[]> {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    return Array.from(this.appointments.values())
      .filter(appointment => 
        appointment.businessId === businessId &&
        new Date(appointment.startTime) >= startOfDay &&
        new Date(appointment.startTime) < endOfDay
      )
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }

  async getUpcomingAppointments(businessId: number, days = 7): Promise<Appointment[]> {
    const now = new Date();
    const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    return Array.from(this.appointments.values())
      .filter(appointment => 
        appointment.businessId === businessId &&
        new Date(appointment.startTime) >= now &&
        new Date(appointment.startTime) <= endDate
      )
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  }

  // Business hours
  async getBusinessHours(businessId: number): Promise<BusinessHours[]> {
    return Array.from(this.businessHours.values())
      .filter(hours => hours.businessId === businessId)
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek);
  }

  async createBusinessHours(insertHours: InsertBusinessHours): Promise<BusinessHours> {
    const id = this.nextBusinessHoursId++;
    const hours: BusinessHours = {
      ...insertHours,
      businessHoursId: id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.businessHours.set(id, hours);
    return hours;
  }

  async updateBusinessHours(id: number, updates: Partial<BusinessHours>): Promise<BusinessHours | undefined> {
    const hours = this.businessHours.get(id);
    if (!hours) return undefined;
    
    const updatedHours = { ...hours, ...updates, updatedAt: new Date() };
    this.businessHours.set(id, updatedHours);
    return updatedHours;
  }

  // Dashboard metrics
  async getDashboardMetrics(businessId: number): Promise<any> {
    const todaysAppointments = await this.getTodaysAppointments(businessId);
    const upcomingAppointments = await this.getUpcomingAppointments(businessId);
    const totalCustomers = Array.from(this.customers.values())
      .filter(customer => customer.businessId === businessId && customer.isActive).length;
    const totalServices = Array.from(this.services.values())
      .filter(service => service.businessId === businessId && service.isActive).length;

    return {
      appointmentsToday: todaysAppointments.length,
      upcomingAppointments: upcomingAppointments.length,
      totalCustomers,
      totalServices,
      revenueToday: todaysAppointments.reduce((sum, apt) => {
        const service = this.services.get(apt.serviceId);
        return sum + (service ? parseFloat(service.price || "0") : 0);
      }, 0),
      appointmentStatusBreakdown: {
        scheduled: todaysAppointments.filter(a => a.status === "scheduled").length,
        confirmed: todaysAppointments.filter(a => a.status === "confirmed").length,
        completed: todaysAppointments.filter(a => a.status === "completed").length,
        cancelled: todaysAppointments.filter(a => a.status === "cancelled").length,
      }
    };
  }

  async getAppointmentStats(businessId: number): Promise<any> {
    const allAppointments = Array.from(this.appointments.values())
      .filter(appointment => appointment.businessId === businessId);
    
    const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentAppointments = allAppointments.filter(
      apt => new Date(apt.createdAt!) >= last30Days
    );

    return {
      totalAppointments: allAppointments.length,
      recentAppointments: recentAppointments.length,
      averagePerDay: Math.round(recentAppointments.length / 30),
      statusDistribution: {
        scheduled: allAppointments.filter(a => a.status === "scheduled").length,
        confirmed: allAppointments.filter(a => a.status === "confirmed").length,
        completed: allAppointments.filter(a => a.status === "completed").length,
        cancelled: allAppointments.filter(a => a.status === "cancelled").length,
        no_show: allAppointments.filter(a => a.status === "no_show").length,
      }
    };
  }
}

export const storage = new DatabaseStorage();
