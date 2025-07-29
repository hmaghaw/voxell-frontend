export const mockMetrics = {
  callsToday: 1247,
  avgSentiment: 4.2,
  resolutionRate: 87.3,
  satisfaction: 94.8,
  callVolumeTrend: [120, 190, 300, 500, 200, 300, 450],
  sentimentDistribution: { positive: 65, neutral: 25, negative: 10 }
};

export const mockActivities = [
  {
    id: "1",
    type: "success",
    message: "High satisfaction call completed",
    details: "Agent: Sarah Johnson • 2 minutes ago",
    timestamp: new Date(Date.now() - 2 * 60 * 1000)
  },
  {
    id: "2", 
    type: "warning",
    message: "Negative sentiment detected",
    details: "Call ID: #7429 • 5 minutes ago",
    timestamp: new Date(Date.now() - 5 * 60 * 1000)
  },
  {
    id: "3",
    type: "info", 
    message: "New voice pattern identified",
    details: "Pattern: Urgency Detection • 12 minutes ago",
    timestamp: new Date(Date.now() - 12 * 60 * 1000)
  },
  {
    id: "4",
    type: "info",
    message: "Weekly report generated", 
    details: "Report: Call Analytics Summary • 1 hour ago",
    timestamp: new Date(Date.now() - 60 * 60 * 1000)
  }
];

export const mockKeywords = [
  { keyword: "Product Issue", percentage: 78, color: "bg-red-500" },
  { keyword: "Billing Question", percentage: 65, color: "bg-yellow-500" },
  { keyword: "Technical Support", percentage: 52, color: "bg-blue-500" },
  { keyword: "Account Access", percentage: 43, color: "bg-green-500" },
  { keyword: "Refund Request", percentage: 31, color: "bg-purple-500" }
];

export const mockVoiceMetrics = {
  accuracy: "96.8%",
  speed: "0.3s", 
  emotion: "92.4%",
  emotionBreakdown: [
    { emotion: "Happy", percentage: 42, color: "bg-green-500" },
    { emotion: "Neutral", percentage: 35, color: "bg-blue-500" },
    { emotion: "Frustrated", percentage: 18, color: "bg-yellow-500" },
    { emotion: "Angry", percentage: 5, color: "bg-red-500" }
  ],
  qualityMetrics: [
    { metric: "Audio Clarity", percentage: 88, color: "bg-green-500" },
    { metric: "Background Noise", percentage: 15, color: "bg-yellow-500", label: "Low" },
    { metric: "Speaking Rate", percentage: 72, color: "bg-blue-500", label: "Normal" }
  ]
};

export const mockTeamData = {
  totalMembers: 24,
  activeAgents: 18, 
  departments: 3,
  avgPerformance: 87.3,
  topPerformers: [
    {
      id: "1",
      name: "Sarah Johnson",
      department: "Customer Support", 
      performance: 94.8,
      calls: 247,
      rank: 1
    },
    {
      id: "2", 
      name: "John Smith",
      department: "Sales",
      performance: 92.1,
      calls: 198,
      rank: 2
    }
  ]
};
