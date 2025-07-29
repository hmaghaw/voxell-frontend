import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";

export default function SentimentAnalysis() {
  const sentimentOverview = {
    overall: 4.2,
    positive: 78.2,
    negative: 12.8
  };

  const alerts = [
    {
      id: "1",
      type: "error",
      title: "High negative sentiment detected",
      description: "Call #C001248 • Agent: Mike Davis • 5 min ago",
      timestamp: "5 min ago"
    },
    {
      id: "2", 
      type: "warning",
      title: "Declining sentiment trend",
      description: "Sales Team • Last 2 hours",
      timestamp: "2 hours ago"
    }
  ];

  const moodIndicators = [
    { mood: "😊", label: "Happy", percentage: 45, color: "bg-green-500" },
    { mood: "😐", label: "Neutral", percentage: 33, color: "bg-gray-500" },
    { mood: "😔", label: "Sad", percentage: 15, color: "bg-blue-500" },
    { mood: "😠", label: "Frustrated", percentage: 7, color: "bg-red-500" }
  ];

  const topicAnalysis = [
    {
      topic: "Product Quality",
      mentions: 247,
      sentiment: "Positive",
      score: 4.2,
      trend: "up",
      keywords: "excellent, quality, satisfied"
    },
    {
      topic: "Customer Service", 
      mentions: 189,
      sentiment: "Neutral",
      score: 3.1,
      trend: "down",
      keywords: "support, help, response"
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Sentiment Analysis</h1>
        <p className="text-muted-foreground mt-2">
          Real-time customer mood monitoring and analysis
        </p>
      </div>

      {/* Sentiment Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-4">Overall Sentiment</h3>
              <div className="text-4xl font-bold text-green-500 mb-2">{sentimentOverview.overall}</div>
              <p className="text-sm text-muted-foreground">out of 5.0</p>
              <div className="flex justify-center mt-4">
                <div className="flex text-yellow-400">
                  {Array.from({ length: 5 }, (_, i) => (
                    <span key={i} className={i < Math.floor(sentimentOverview.overall) ? "★" : "☆"}>
                      ★
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Positive Sentiment</h3>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-green-500">{sentimentOverview.positive}%</div>
                <p className="text-sm text-muted-foreground mt-1">+5.3% this week</p>
              </div>
              <div className="w-16 h-16">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-gray-300 dark:text-gray-600"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    className="text-green-500"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray={`${sentimentOverview.positive}, 100`}
                  />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Negative Sentiment</h3>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-3xl font-bold text-red-500">{sentimentOverview.negative}%</div>
                <p className="text-sm text-muted-foreground mt-1">-2.1% this week</p>
              </div>
              <div className="w-16 h-16">
                <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-gray-300 dark:text-gray-600"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    className="text-red-500"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray={`${sentimentOverview.negative}, 100`}
                  />
                </svg>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts & Mood Indicators */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Alerts</CardTitle>
            <Badge variant="destructive">3 Active</Badge>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {alerts.map((alert) => (
                <div key={alert.id} className={`flex items-start space-x-4 p-4 rounded-lg border ${
                  alert.type === "error" ? "bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800" :
                  "bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-800"
                }`}>
                  <AlertTriangle className={`w-5 h-5 mt-0.5 ${
                    alert.type === "error" ? "text-red-500" : "text-yellow-500"
                  }`} />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{alert.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">{alert.description}</p>
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="p-0 h-auto text-xs mt-2"
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Customer Mood Indicators</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {moodIndicators.map((indicator) => (
                <div key={indicator.label} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{indicator.mood}</div>
                    <span className="text-sm font-medium">{indicator.label}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Progress value={indicator.percentage} className="w-20 h-2" />
                    <span className="text-sm text-muted-foreground min-w-[35px]">
                      {indicator.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Topic Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Sentiment Analysis by Topic</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topicAnalysis.map((topic) => (
              <div key={topic.topic} className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex-1">
                  <p className="font-medium">{topic.topic}</p>
                  <p className="text-sm text-muted-foreground">{topic.mentions} mentions</p>
                </div>
                <div className="flex items-center space-x-4">
                  <Badge variant={topic.sentiment === "Positive" ? "default" : "secondary"}>
                    {topic.sentiment} ({topic.score})
                  </Badge>
                  <div className="flex items-center">
                    {topic.trend === "up" ? (
                      <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm ${topic.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                      {topic.trend === "up" ? "+0.3" : "-0.2"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground max-w-32 truncate">
                    {topic.keywords}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
