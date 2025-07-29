import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, Clock, BarChart3, CheckCircle } from "lucide-react";

export default function CallInsights() {
  const callMetrics = {
    total: 3247,
    avgDuration: "5:23",
    peakHour: "2:00 PM",
    successRate: "89.2%"
  };

  const agents = [
    {
      id: "1",
      name: "John Smith",
      department: "Customer Support",
      calls: 247,
      avgDuration: "4:23",
      successRate: "94.2%",
      satisfaction: 4.8,
      rank: 1
    },
    {
      id: "2",
      name: "Sarah Johnson", 
      department: "Sales",
      calls: 198,
      avgDuration: "6:12",
      successRate: "92.1%",
      satisfaction: 4.6,
      rank: 2
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Call Insights</h1>
        <p className="text-muted-foreground mt-2">
          Comprehensive call analytics and performance metrics
        </p>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Calls</p>
                <p className="text-2xl font-bold text-foreground mt-2">{callMetrics.total}</p>
              </div>
              <Phone className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Duration</p>
                <p className="text-2xl font-bold text-foreground mt-2">{callMetrics.avgDuration}</p>
              </div>
              <Clock className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Peak Hour</p>
                <p className="text-2xl font-bold text-foreground mt-2">{callMetrics.peakHour}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold text-foreground mt-2">{callMetrics.successRate}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Geographic & Peak Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Geographic Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { region: "North America", percentage: 45, color: "bg-blue-500" },
                { region: "Europe", percentage: 32, color: "bg-green-500" },
                { region: "Asia Pacific", percentage: 18, color: "bg-purple-500" },
                { region: "Other", percentage: 5, color: "bg-gray-500" }
              ].map((region) => (
                <div key={region.region} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${region.color}`} />
                    <span className="text-sm font-medium">{region.region}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{region.percentage}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Peak Hours Heatmap</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-6 gap-2">
              {Array.from({ length: 24 }, (_, hour) => (
                <div
                  key={hour}
                  className={`h-8 rounded text-xs flex items-center justify-center text-white font-medium ${
                    hour >= 9 && hour <= 17 ? 'bg-primary' : 
                    hour >= 8 && hour <= 18 ? 'bg-primary/70' : 'bg-muted'
                  }`}
                >
                  {hour}:00
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Agent Performance Leaderboard */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Agent Performance Leaderboard</CardTitle>
          <Select defaultValue="week">
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {agents.map((agent) => (
              <div key={agent.id} className="flex items-center justify-between p-4 rounded-lg border">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground text-sm font-bold">
                    {agent.rank}
                  </div>
                  <div>
                    <p className="font-medium">{agent.name}</p>
                    <p className="text-sm text-muted-foreground">{agent.department}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-6 text-sm">
                  <div>
                    <p className="font-medium">{agent.calls} calls</p>
                    <p className="text-muted-foreground">Avg: {agent.avgDuration}</p>
                  </div>
                  <Badge variant="secondary">{agent.successRate}</Badge>
                  <div className="flex items-center">
                    <span className="text-yellow-400">★</span>
                    <span className="ml-1">{agent.satisfaction}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
