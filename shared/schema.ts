import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  role: text("role").notNull().default("agent"),
  department: text("department"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const callRecords = pgTable("call_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  callId: text("call_id").notNull().unique(),
  agentId: varchar("agent_id").references(() => users.id),
  duration: integer("duration").notNull(), // in seconds
  sentimentScore: decimal("sentiment_score", { precision: 3, scale: 2 }),
  emotionDetected: text("emotion_detected"),
  transcription: text("transcription"),
  keywords: text("keywords").array(),
  resolutionStatus: text("resolution_status").notNull().default("pending"),
  customerSatisfaction: decimal("customer_satisfaction", { precision: 2, scale: 1 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const voiceAnalytics = pgTable("voice_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  callId: varchar("call_id").references(() => callRecords.id),
  speechAccuracy: decimal("speech_accuracy", { precision: 5, scale: 2 }),
  processingSpeed: decimal("processing_speed", { precision: 4, scale: 3 }), // in seconds
  audioClarity: decimal("audio_clarity", { precision: 5, scale: 2 }),
  backgroundNoise: text("background_noise"),
  speakingRate: text("speaking_rate"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sentimentAnalysis = pgTable("sentiment_analysis", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  callId: varchar("call_id").references(() => callRecords.id),
  overallSentiment: decimal("overall_sentiment", { precision: 3, scale: 2 }),
  positiveScore: decimal("positive_score", { precision: 5, scale: 2 }),
  negativeScore: decimal("negative_score", { precision: 5, scale: 2 }),
  neutralScore: decimal("neutral_score", { precision: 5, scale: 2 }),
  emotionBreakdown: text("emotion_breakdown"), // JSON string
  topicSentiments: text("topic_sentiments"), // JSON string
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertCallRecordSchema = createInsertSchema(callRecords).omit({
  id: true,
  createdAt: true,
});

export const insertVoiceAnalyticsSchema = createInsertSchema(voiceAnalytics).omit({
  id: true,
  createdAt: true,
});

export const insertSentimentAnalysisSchema = createInsertSchema(sentimentAnalysis).omit({
  id: true,
  createdAt: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type CallRecord = typeof callRecords.$inferSelect;
export type InsertCallRecord = z.infer<typeof insertCallRecordSchema>;
export type VoiceAnalytics = typeof voiceAnalytics.$inferSelect;
export type InsertVoiceAnalytics = z.infer<typeof insertVoiceAnalyticsSchema>;
export type SentimentAnalysis = typeof sentimentAnalysis.$inferSelect;
export type InsertSentimentAnalysis = z.infer<typeof insertSentimentAnalysisSchema>;
