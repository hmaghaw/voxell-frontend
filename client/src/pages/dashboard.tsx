import { useQuery } from "@tanstack/react-query";
import { KPICard } from "@/components/dashboard/kpi-cards";
import { CallVolumeChart, SentimentChart } from "@/components/dashboard/charts";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { KeywordsWidget } from "@/components/dashboard/keywords-widget";
import { Phone, Heart, CheckCircle, Star } from "lucide-react";

type DashboardMetrics = {
  appointmentsToday: number;
  upcomingAppointments: number;
  totalCustomers: number;
  totalServices: number;
  revenueToday: number;
  appointmentStatusBreakdown: {
    scheduled: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  };
};

export default function Dashboard() {
  const { data: metrics } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const defaultMetrics: DashboardMetrics = {
    appointmentsToday: 5,
    upcomingAppointments: 12,
    totalCustomers: 45,
    totalServices: 8,
    revenueToday: 850,
    appointmentStatusBreakdown: {
      scheduled: 2,
      confirmed: 1,
      completed: 1,
      cancelled: 1,
    }
  };

  const currentMetrics = (metrics as DashboardMetrics) || defaultMetrics;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Appointment Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Real-time insights for Elite Wellness Spa - manage appointments, customers, and services
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Appointments Today"
          value={currentMetrics.appointmentsToday}
          change="+12.5% from yesterday"
          trend="up"
          icon={Phone}
          iconColor="bg-blue-500"
        />
        <KPICard
          title="Upcoming Appointments"
          value={currentMetrics.upcomingAppointments}
          change="+0.3 from last week"
          trend="up"
          icon={Heart}
          iconColor="bg-green-500"
        />
        <KPICard
          title="Total Customers"
          value={currentMetrics.totalCustomers}
          change="+2.1% from last month"
          trend="up"
          icon={CheckCircle}
          iconColor="bg-purple-500"
        />
        <KPICard
          title="Revenue Today"
          value={`$${currentMetrics.revenueToday}`}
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
