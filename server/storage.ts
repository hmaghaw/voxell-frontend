import { type User, type InsertUser, type CallRecord, type InsertCallRecord, type VoiceAnalytics, type InsertVoiceAnalytics, type SentimentAnalysis, type InsertSentimentAnalysis } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Call records
  getCallRecords(limit?: number, offset?: number): Promise<CallRecord[]>;
  getCallRecord(id: string): Promise<CallRecord | undefined>;
  createCallRecord(record: InsertCallRecord): Promise<CallRecord>;
  getCallRecordsByAgent(agentId: string): Promise<CallRecord[]>;
  
  // Voice analytics
  getVoiceAnalytics(callId: string): Promise<VoiceAnalytics | undefined>;
  createVoiceAnalytics(analytics: InsertVoiceAnalytics): Promise<VoiceAnalytics>;
  
  // Sentiment analysis
  getSentimentAnalysis(callId: string): Promise<SentimentAnalysis | undefined>;
  createSentimentAnalysis(analysis: InsertSentimentAnalysis): Promise<SentimentAnalysis>;
  
  // Dashboard metrics
  getDashboardMetrics(): Promise<any>;
  getTeamPerformance(): Promise<any>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private callRecords: Map<string, CallRecord>;
  private voiceAnalytics: Map<string, VoiceAnalytics>;
  private sentimentAnalysis: Map<string, SentimentAnalysis>;

  constructor() {
    this.users = new Map();
    this.callRecords = new Map();
    this.voiceAnalytics = new Map();
    this.sentimentAnalysis = new Map();
    this.seedData();
  }

  private seedData() {
    // Create demo users
    const demoUsers = [
      {
        id: "user-1",
        email: "admin@voxxell.com",
        password: "admin123",
        firstName: "John",
        lastName: "Smith",
        role: "admin",
        department: "Management",
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: "user-2", 
        email: "sarah.johnson@voxxell.com",
        password: "password123",
        firstName: "Sarah",
        lastName: "Johnson",
        role: "agent",
        department: "Customer Support",
        isActive: true,
        createdAt: new Date(),
      },
      {
        id: "user-3",
        email: "demo@voxxell.com",
        password: "demo123",
        firstName: "Demo",
        lastName: "User",
        role: "agent",
        department: "Sales",
        isActive: true,
        createdAt: new Date(),
      }
    ];

    demoUsers.forEach(user => this.users.set(user.id, user));

    // Create sample call records
    const sampleCalls = [
      {
        id: "call-1",
        callId: "C001248",
        agentId: "user-2",
        duration: 324,
        sentimentScore: "4.2",
        emotionDetected: "happy",
        transcription: "Customer was satisfied with the product quality and delivery time.",
        keywords: ["quality", "delivery", "satisfied"],
        resolutionStatus: "resolved",
        customerSatisfaction: "4.8",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      },
      {
        id: "call-2",
        callId: "C001249",
        agentId: "user-3",
        duration: 187,
        sentimentScore: "2.1",
        emotionDetected: "frustrated",
        transcription: "Customer reported billing issues and requested refund.",
        keywords: ["billing", "refund", "issue"],
        resolutionStatus: "pending",
        customerSatisfaction: "2.3",
        createdAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
      },
      {
        id: "call-3",
        callId: "C001250",
        agentId: "user-2",
        duration: 458,
        sentimentScore: "3.8",
        emotionDetected: "neutral",
        transcription: "Technical support call for account setup assistance.",
        keywords: ["technical", "setup", "account"],
        resolutionStatus: "resolved",
        customerSatisfaction: "4.1",
        createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      }
    ];

    sampleCalls.forEach(call => this.callRecords.set(call.id, call));

    // Create voice analytics data
    const voiceAnalytics = [
      {
        id: "analytics-1",
        callId: "call-1",
        speechAccuracy: "96.8",
        processingSpeed: "0.34",
        audioClarity: "94.2",
        backgroundNoise: "low",
        speakingRate: "normal",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        id: "analytics-2",
        callId: "call-2",
        speechAccuracy: "89.3",
        processingSpeed: "0.28",
        audioClarity: "87.5",
        backgroundNoise: "medium",
        speakingRate: "fast",
        createdAt: new Date(Date.now() - 5 * 60 * 1000),
      }
    ];

    voiceAnalytics.forEach(analytics => this.voiceAnalytics.set(analytics.id, analytics));

    // Create sentiment analysis data
    const sentimentData = [
      {
        id: "sentiment-1",
        callId: "call-1",
        overallSentiment: "4.2",
        positiveScore: "78.5",
        negativeScore: "12.1",
        neutralScore: "9.4",
        emotionBreakdown: JSON.stringify({ happy: 65, excited: 13, calm: 22 }),
        topicSentiments: JSON.stringify({ product: 4.5, service: 4.0, delivery: 4.8 }),
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
      {
        id: "sentiment-2",
        callId: "call-2",
        overallSentiment: "2.1",
        positiveScore: "15.2",
        negativeScore: "68.3",
        neutralScore: "16.5",
        emotionBreakdown: JSON.stringify({ frustrated: 68, angry: 15, disappointed: 17 }),
        topicSentiments: JSON.stringify({ billing: 1.8, support: 2.4, resolution: 2.0 }),
        createdAt: new Date(Date.now() - 5 * 60 * 1000),
      }
    ];

    sentimentData.forEach(sentiment => this.sentimentAnalysis.set(sentiment.id, sentiment));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      role: insertUser.role || "agent",
      department: insertUser.department || null,
      isActive: true,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getCallRecords(limit = 50, offset = 0): Promise<CallRecord[]> {
    const records = Array.from(this.callRecords.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(offset, offset + limit);
    return records;
  }

  async getCallRecord(id: string): Promise<CallRecord | undefined> {
    return this.callRecords.get(id);
  }

  async createCallRecord(insertRecord: InsertCallRecord): Promise<CallRecord> {
    const id = randomUUID();
    const record: CallRecord = {
      ...insertRecord,
      id,
      agentId: insertRecord.agentId || null,
      sentimentScore: insertRecord.sentimentScore || null,
      emotionDetected: insertRecord.emotionDetected || null,
      transcription: insertRecord.transcription || null,
      keywords: insertRecord.keywords || null,
      resolutionStatus: insertRecord.resolutionStatus || "pending",
      customerSatisfaction: insertRecord.customerSatisfaction || null,
      createdAt: new Date(),
    };
    this.callRecords.set(id, record);
    return record;
  }

  async getCallRecordsByAgent(agentId: string): Promise<CallRecord[]> {
    return Array.from(this.callRecords.values()).filter(record => record.agentId === agentId);
  }

  async getVoiceAnalytics(callId: string): Promise<VoiceAnalytics | undefined> {
    return Array.from(this.voiceAnalytics.values()).find(analytics => analytics.callId === callId);
  }

  async createVoiceAnalytics(insertAnalytics: InsertVoiceAnalytics): Promise<VoiceAnalytics> {
    const id = randomUUID();
    const analytics: VoiceAnalytics = {
      ...insertAnalytics,
      id,
      callId: insertAnalytics.callId || null,
      speechAccuracy: insertAnalytics.speechAccuracy || null,
      processingSpeed: insertAnalytics.processingSpeed || null,
      audioClarity: insertAnalytics.audioClarity || null,
      backgroundNoise: insertAnalytics.backgroundNoise || null,
      speakingRate: insertAnalytics.speakingRate || null,
      createdAt: new Date(),
    };
    this.voiceAnalytics.set(id, analytics);
    return analytics;
  }

  async getSentimentAnalysis(callId: string): Promise<SentimentAnalysis | undefined> {
    return Array.from(this.sentimentAnalysis.values()).find(analysis => analysis.callId === callId);
  }

  async createSentimentAnalysis(insertAnalysis: InsertSentimentAnalysis): Promise<SentimentAnalysis> {
    const id = randomUUID();
    const analysis: SentimentAnalysis = {
      ...insertAnalysis,
      id,
      callId: insertAnalysis.callId || null,
      overallSentiment: insertAnalysis.overallSentiment || null,
      positiveScore: insertAnalysis.positiveScore || null,
      negativeScore: insertAnalysis.negativeScore || null,
      neutralScore: insertAnalysis.neutralScore || null,
      emotionBreakdown: insertAnalysis.emotionBreakdown || null,
      topicSentiments: insertAnalysis.topicSentiments || null,
      createdAt: new Date(),
    };
    this.sentimentAnalysis.set(id, analysis);
    return analysis;
  }

  async getDashboardMetrics(): Promise<any> {
    const totalCalls = this.callRecords.size;
    const avgSentiment = 4.2;
    const resolutionRate = 87.3;
    const satisfaction = 94.8;

    return {
      callsToday: totalCalls,
      avgSentiment,
      resolutionRate,
      satisfaction,
      callVolumeTrend: [120, 190, 300, 500, 200, 300, 450],
      sentimentDistribution: { positive: 65, neutral: 25, negative: 10 }
    };
  }

  async getTeamPerformance(): Promise<any> {
    return {
      totalMembers: 24,
      activeAgents: 18,
      departments: 3,
      avgPerformance: 87.3
    };
  }
}

export const storage = new MemStorage();
