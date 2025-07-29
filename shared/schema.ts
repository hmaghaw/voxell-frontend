import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean, time, serial } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const business = pgTable("business", {
  businessId: integer("business_id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  timezone: varchar("timezone", { length: 50 }).notNull().default("UTC"),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const businessMessages = pgTable("business_messages", {
  businessMessageId: integer("business_message_id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => business.businessId, { onDelete: "cascade" }),
  type: varchar("type", { length: 50 }).notNull().default("greeting"),
  message: text("message").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const businessPhone = pgTable("business_phone", {
  businessPhoneId: integer("business_phone_id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => business.businessId, { onDelete: "cascade" }),
  businessPhone: varchar("business_phone", { length: 20 }).notNull().unique(),
  isPrimary: boolean("is_primary").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customer = pgTable("customer", {
  customerId: serial("customer_id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => business.businessId, { onDelete: "cascade" }),
  customerPhone: varchar("customer_phone", { length: 20 }).notNull(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  email: varchar("email", { length: 255 }),
  language: varchar("language", { length: 10 }).default("en"),
  notes: text("notes"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const service = pgTable("service", {
  serviceId: serial("service_id").primaryKey(),  
  businessId: integer("business_id").notNull().references(() => business.businessId, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  durationMinutes: integer("duration_minutes").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }),
  isActive: boolean("is_active").default(true),
  bufferBeforeMinutes: integer("buffer_before_minutes").default(0),
  bufferAfterMinutes: integer("buffer_after_minutes").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const businessHours = pgTable("business_hours", {
  businessHoursId: integer("business_hours_id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => business.businessId, { onDelete: "cascade" }),
  dayOfWeek: integer("day_of_week").notNull(), // 0=Monday, 6=Sunday
  openTime: time("open_time"),
  closeTime: time("close_time"),
  isClosed: boolean("is_closed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const translations = pgTable("translations", {
  translationId: serial("translation_id").primaryKey(),
  phrase: varchar("phrase", { length: 255 }).notNull(),
  languageCode: varchar("language_code", { length: 10 }).notNull(),
  translatedPhrase: text("translated_phrase").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const appointment = pgTable("appointment", {
  appointmentId: serial("appointment_id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => business.businessId, { onDelete: "cascade" }),
  customerId: integer("customer_id").notNull().references(() => customer.customerId, { onDelete: "cascade" }),
  serviceId: integer("service_id").notNull().references(() => service.serviceId, { onDelete: "cascade" }),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("scheduled"),
  notes: text("notes"),
  callTranscript: text("call_transcript"),
  callDuration: integer("call_duration_seconds"),
  callRecordingUrl: varchar("call_recording_url", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const businessAdminPhone = pgTable("business_admin_phone", {
  businessAdminPhoneId: integer("business_admin_phone_id").primaryKey(),
  businessId: integer("business_id").notNull().references(() => business.businessId, { onDelete: "cascade" }),
  adminPhone: varchar("admin_phone", { length: 20 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const serviceTranslation = pgTable("service_translation", {
  translationId: integer("translation_id").primaryKey(),
  serviceId: integer("service_id").notNull().references(() => service.serviceId, { onDelete: "cascade" }),
  languageCode: varchar("language_code", { length: 10 }).notNull(),
  name: varchar("name", { length: 255 }),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const businessRelations = relations(business, ({ many }) => ({
  appointments: many(appointment),
  customers: many(customer),
  services: many(service),
  businessHours: many(businessHours),
}));

export const customerRelations = relations(customer, ({ one, many }) => ({
  business: one(business, {
    fields: [customer.businessId],
    references: [business.businessId],
  }),
  appointments: many(appointment),
}));

export const serviceRelations = relations(service, ({ one, many }) => ({
  business: one(business, {
    fields: [service.businessId],
    references: [business.businessId],
  }),
  appointments: many(appointment),
}));

export const appointmentRelations = relations(appointment, ({ one }) => ({
  business: one(business, {
    fields: [appointment.businessId],
    references: [business.businessId],
  }),
  customer: one(customer, {
    fields: [appointment.customerId],
    references: [customer.customerId],
  }),
  service: one(service, {
    fields: [appointment.serviceId],
    references: [service.serviceId],
  }),
}));

// Create insert schemas
export const insertBusinessSchema = createInsertSchema(business).omit({
  businessId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCustomerSchema = createInsertSchema(customer).omit({
  customerId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertServiceSchema = createInsertSchema(service).omit({
  serviceId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAppointmentSchema = createInsertSchema(appointment).omit({
  appointmentId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBusinessHoursSchema = createInsertSchema(businessHours).omit({
  businessHoursId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTranslationSchema = createInsertSchema(translations).omit({
  translationId: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBusinessPhoneSchema = createInsertSchema(businessPhone).omit({
  businessPhoneId: true,
  createdAt: true,
});

// Export types
export type Business = typeof business.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
export type Customer = typeof customer.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Service = typeof service.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;
export type Appointment = typeof appointment.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type BusinessHours = typeof businessHours.$inferSelect;
export type InsertBusinessHours = z.infer<typeof insertBusinessHoursSchema>;
export type BusinessPhone = typeof businessPhone.$inferSelect;
export type InsertBusinessPhone = z.infer<typeof insertBusinessPhoneSchema>;
export type Translation = typeof translations.$inferSelect;
export type InsertTranslation = z.infer<typeof insertTranslationSchema>;
