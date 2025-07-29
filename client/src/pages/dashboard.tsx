import { useQuery } from "@tanstack/react-query";
import { KPICard } from "@/components/dashboard/kpi-cards";
import { CallVolumeChart, SentimentChart } from "@/components/dashboard/charts";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { KeywordsWidget } from "@/components/dashboard/keywords-widget";
import { Phone, Heart, CheckCircle, Star } from "lucide-react";

type DashboardMetrics = {
  callsToday: number;
  avgSentiment: number;
  resolutionRate: number;
  satisfaction: number;
};

export default function Dashboard() {
  const { data: metrics } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const defaultMetrics: DashboardMetrics = {
    callsToday: 1247,
    avgSentiment: 4.2,
    resolutionRate: 87.3,
    satisfaction: 94.8
  };

  const currentMetrics = (metrics as DashboardMetrics) || defaultMetrics;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-2">
          Real-time insights from your voice analytics platform
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Calls Analyzed Today"
          value={currentMetrics.callsToday}
          change="+12.5% from yesterday"
          trend="up"
          icon={Phone}
          iconColor="bg-blue-500"
        />
        <KPICard
          title="Avg Sentiment Score"
          value={currentMetrics.avgSentiment}
          change="+0.3 from last week"
          trend="up"
          icon={Heart}
          iconColor="bg-green-500"
        />
        <KPICard
          title="Resolution Rate"
          value={`${currentMetrics.resolutionRate}%`}
          change="+2.1% from last month"
          trend="up"
          icon={CheckCircle}
          iconColor="bg-purple-500"
        />
        <KPICard
          title="Customer Satisfaction"
          value={currentMetrics.satisfaction}
          change="-0.1 from last week"
          trend="down"
          icon={Star}
          iconColor="bg-yellow-500"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CallVolumeChart />
        <SentimentChart />
      </div>

      {/* Recent Activity & Keywords */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActivityFeed />
        <KeywordsWidget />
      </div>
    </div>
  );
}
