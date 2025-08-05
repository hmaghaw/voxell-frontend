import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Clock, Phone, Users, TrendingUp, Plus, Eye, ArrowRight, BarChart3, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { getBusinessId } from "@/lib/auth";
import { format, isToday, startOfWeek, endOfWeek, startOfDay, endOfDay } from "date-fns";
import { useLocation } from "wouter";

interface Appointment {
  appointment_id: number;
  business_id: number;
  customer_email: string;
  customer_first_name: string;
  customer_last_name: string;
  customer_phone: string;
  notes: string;
  service_id: number;
  service_name: string;
  start_time: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface CallRecord {
  call_sid: string;
  customer_name: string;
  customer_phone: string;
  call_start: string | null;
  call_end: string | null;
  call_duration: number | null;
  communication_channel: string;
  direction: string;
  call_status?: string;
  created_at?: string;
  updated_at?: string;
}

interface Customer {
  customer_id: number;
  business_id: number;
  customer_phone: string;
  first_name: string;
  last_name: string;
  email: string;
  language: string;
  notes: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Service {
  service_id: number;
  business_id: number;
  service_name: string;
  service_duration: number;
  service_price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export default function Dashboard() {
  const businessId = getBusinessId();
  const [, setLocation] = useLocation();

  // Fetch appointments
  const { data: appointments = [] } = useQuery({
    queryKey: ['/api/appointments/list', businessId],
    queryFn: async () => {
      if (!businessId) return [];
      
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/appointments/list`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ business_id: parseInt(businessId) }),
      });
      
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data) ? data : data.appointments || [];
    },
    enabled: !!businessId,
  });

  // Fetch calls
  const { data: calls = [] } = useQuery({
    queryKey: ['/api/calls/list', businessId],
    queryFn: async () => {
      if (!businessId) return [];
      
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/call-meta/list`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ business_id: parseInt(businessId) }),
      });
      
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data) ? data : data.calls || [];
    },
    enabled: !!businessId,
  });

  // Fetch customers
  const { data: customers = [] } = useQuery({
    queryKey: ['/api/customers/list', businessId],
    queryFn: async () => {
      if (!businessId) return [];
      
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/customers/list`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ business_id: parseInt(businessId) }),
      });
      
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data) ? data : data.customers || [];
    },
    enabled: !!businessId,
  });

  // Fetch services
  const { data: services = [] } = useQuery({
    queryKey: ['/api/services/list', businessId],
    queryFn: async () => {
      if (!businessId) return [];
      
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/business/services`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ 
          business_id: parseInt(businessId),
          language: "en"
        }),
      });
      
      if (!response.ok) return [];
      const data = await response.json();
      return Array.isArray(data) ? data : data.services || [];
    },
    enabled: !!businessId,
  });

  // Process data for dashboard metrics
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const weekStart = startOfWeek(now);
  const weekEnd = endOfWeek(now);

  // Today's appointments
  const todayAppointments = appointments.filter((apt: Appointment) => {
    const aptDate = new Date(apt.start_time);
    return isToday(aptDate);
  }).sort((a: Appointment, b: Appointment) => 
    new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
  );

  // Upcoming appointments (next 5)
  const upcomingAppointments = appointments
    .filter((apt: Appointment) => new Date(apt.start_time) > now)
    .sort((a: Appointment, b: Appointment) => 
      new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    )
    .slice(0, 5);

  // Today's calls
  const todayCalls = calls.filter((call: CallRecord) => {
    const callDate = new Date(call.call_start || call.created_at || '');
    return callDate >= todayStart && callDate <= todayEnd;
  });

  // Recent calls (last 5)
  const recentCalls = calls
    .sort((a: CallRecord, b: CallRecord) => {
      const dateA = new Date(a.call_start || a.created_at || '');
      const dateB = new Date(b.call_start || b.created_at || '');
      return dateB.getTime() - dateA.getTime();
    })
    .slice(0, 5);

  // New customers this week
  const newCustomersThisWeek = customers.filter((customer: Customer) => {
    const createdDate = new Date(customer.created_at);
    return createdDate >= weekStart && createdDate <= weekEnd;
  });

  // Active customers
  const activeCustomers = customers.filter((customer: Customer) => customer.is_active);

  // Language distribution
  const languageStats = customers.reduce((acc: Record<string, number>, customer: Customer) => {
    const lang = customer.language || 'en';
    acc[lang] = (acc[lang] || 0) + 1;
    return acc;
  }, {});

  // Service performance - count appointments by service
  const serviceStats = appointments.reduce((acc: Record<string, { count: number; revenue: number; name: string }>, apt: Appointment) => {
    const service = services.find((s: Service) => s.service_id === apt.service_id);
    const serviceName = service?.service_name || apt.service_name || 'Unknown Service';
    const servicePrice = service?.service_price || 0;
    
    if (!acc[serviceName]) {
      acc[serviceName] = { count: 0, revenue: 0, name: serviceName };
    }
    acc[serviceName].count += 1;
    acc[serviceName].revenue += servicePrice;
    return acc;
  }, {});

  // Average call duration
  const validCallDurations = todayCalls
    .filter((call: CallRecord) => call.call_duration && call.call_duration > 0)
    .map((call: CallRecord) => call.call_duration!);
  
  const avgCallDuration = validCallDurations.length > 0 
    ? validCallDurations.reduce((sum: number, duration: number) => sum + duration, 0) / validCallDurations.length
    : 0;

  // No-shows and cancellations today
  const todayNoShows = todayAppointments.filter((apt: Appointment) => 
    apt.status === 'no-show' || apt.status === 'canceled'
  );

  // Customers without recent bookings
  const customersWithoutBookings = customers.filter((customer: Customer) => {
    const hasRecentBooking = appointments.some((apt: Appointment) => 
      apt.customer_email === customer.email || 
      apt.customer_phone === customer.customer_phone
    );
    return !hasRecentBooking && customer.is_active;
  }).slice(0, 5);

  const formatTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'h:mm a');
    } catch {
      return 'N/A';
    }
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'MMM d, h:mm a');
    } catch {
      return dateString;
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      'confirmed': 'default',
      'completed': 'secondary',
      'canceled': 'destructive',
      'no-show': 'destructive',
      'pending': 'outline'
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || 'outline'}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const topServices = Object.values(serviceStats)
    .sort((a: { count: number; revenue: number; name: string }, b: { count: number; revenue: number; name: string }) => b.count - a.count)
    .slice(0, 5);

  return (
    <div className="container mx-auto px-4 md:p-6 space-y-4 md:space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="w-6 h-6 md:w-8 md:h-8" />
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1 md:mt-2 text-sm md:text-base">
            Business overview and key metrics for {format(now, 'MMMM d, yyyy')}
          </p>
        </div>
      </div>

      {/* Key Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card>
          <CardContent className="pt-4 md:pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm font-medium text-muted-foreground">Today's Appointments</p>
                <p className="text-xl md:text-2xl font-bold">{todayAppointments.length}</p>
              </div>
              <Calendar className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 md:pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm font-medium text-muted-foreground">Total Calls Today</p>
                <p className="text-xl md:text-2xl font-bold">{todayCalls.length}</p>
              </div>
              <Phone className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 md:pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm font-medium text-muted-foreground">Active Customers</p>
                <p className="text-xl md:text-2xl font-bold">{activeCustomers.length}</p>
              </div>
              <Users className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 md:pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs md:text-sm font-medium text-muted-foreground">Avg Call Duration</p>
                <p className="text-xl md:text-2xl font-bold">{formatDuration(Math.round(avgCallDuration))}</p>
              </div>
              <Clock className="w-6 h-6 md:w-8 md:h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        
        {/* Today's Overview Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Today's Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Daily Schedule Section */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium">Daily Schedule</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLocation('/calendar')}
                    className="flex items-center gap-1"
                  >
                    <Eye className="w-4 h-4" />
                    View All
                  </Button>
                </div>
                
                {todayAppointments.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No appointments scheduled for today</p>
                  </div>
                ) : (
                  <ScrollArea className="h-64">
                    <div className="space-y-2">
                      {todayAppointments.map((apt: Appointment) => (
                        <div key={apt.appointment_id} className="flex items-center justify-between p-3 border rounded-lg bg-white dark:bg-gray-900">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <div className="font-medium text-blue-600 dark:text-blue-400 text-sm">
                                {formatTime(apt.start_time)}
                              </div>
                              <div className="w-1 h-4 bg-blue-200 dark:bg-blue-800 rounded"></div>
                              <div className="font-medium">
                                {apt.customer_first_name} {apt.customer_last_name}
                              </div>
                            </div>
                            <div className="text-sm text-muted-foreground ml-16">
                              {apt.service_name || `Service ID: ${apt.service_id}`}
                            </div>
                            {apt.notes && (
                              <div className="text-xs text-muted-foreground ml-16 mt-1">
                                Note: {apt.notes}
                              </div>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {getStatusBadge(apt.status)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </div>

              {/* Upcoming Appointments (Next Few Days) */}
              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Upcoming Appointments</h4>
                {upcomingAppointments.length === 0 ? (
                  <div className="text-center py-4 text-muted-foreground">
                    <p className="text-sm">No upcoming appointments</p>
                  </div>
                ) : (
                  <ScrollArea className="h-32">
                    <div className="space-y-2">
                      {upcomingAppointments.slice(0, 3).map((apt: Appointment) => (
                        <div key={apt.appointment_id} className="flex items-center justify-between p-2 border rounded text-sm">
                          <div className="flex-1">
                            <div className="font-medium">
                              {apt.customer_first_name} {apt.customer_last_name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {format(new Date(apt.start_time), 'MMM d')} • {formatTime(apt.start_time)} • {apt.service_name || `Service ${apt.service_id}`}
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                            {getStatusBadge(apt.status)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </div>

              {todayNoShows.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-medium text-red-600 mb-2">Today's Issues</h4>
                  <div className="space-y-1">
                    {todayNoShows.map((apt: Appointment) => (
                      <div key={apt.appointment_id} className="text-sm flex items-center justify-between">
                        <span>{apt.customer_first_name} {apt.customer_last_name}</span>
                        {getStatusBadge(apt.status)}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Call Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="w-5 h-5" />
              Call Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{todayCalls.length}</div>
                  <div className="text-sm text-muted-foreground">Total Today</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{formatDuration(Math.round(avgCallDuration))}</div>
                  <div className="text-sm text-muted-foreground">Avg Duration</div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Latest Conversations</h4>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLocation('/call-conversations')}
                    className="flex items-center gap-1"
                  >
                    <ArrowRight className="w-4 h-4" />
                    See Full Log
                  </Button>
                </div>
                
                {recentCalls.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No recent calls</p>
                  </div>
                ) : (
                  <ScrollArea className="h-48">
                    <div className="space-y-2">
                      {recentCalls.map((call: CallRecord) => (
                        <div key={call.call_sid} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex-1">
                            <div className="text-sm font-medium">
                              {call.customer_name?.trim() || 'Unknown Customer'}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatDateTime(call.call_start || call.created_at)}
                            </div>
                          </div>
                          <div className="text-right">
                            <Badge variant={call.direction === 'inbound' ? 'default' : 'secondary'} className="text-xs">
                              {call.direction}
                            </Badge>
                            <div className="text-xs text-muted-foreground mt-1">
                              {formatDuration(call.call_duration)}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Customer Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Customer Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">{newCustomersThisWeek.length}</div>
                  <div className="text-sm text-muted-foreground">New This Week</div>
                </div>
                <div className="text-center p-3 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{activeCustomers.length}</div>
                  <div className="text-sm text-muted-foreground">Total Active</div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-2">Top Languages</h4>
                <div className="space-y-2">
                  {Object.entries(languageStats)
                    .sort(([,a], [,b]) => (b as number) - (a as number))
                    .slice(0, 3)
                    .map(([lang, count]) => (
                      <div key={lang} className="flex items-center justify-between">
                        <span className="text-sm capitalize">{lang === 'en' ? 'English' : lang}</span>
                        <div className="flex items-center gap-2">
                          <Progress value={((count as number) / customers.length) * 100} className="w-16 h-2" />
                          <span className="text-sm font-medium">{count as number}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {customersWithoutBookings.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Customers Without Recent Bookings</h4>
                  <ScrollArea className="h-24">
                    <div className="space-y-1">
                      {customersWithoutBookings.map((customer: Customer) => (
                        <div key={customer.customer_id} className="text-sm flex items-center justify-between">
                          <span>{customer.first_name} {customer.last_name}</span>
                          <Button variant="ghost" size="sm" onClick={() => setLocation('/customers')}>
                            Follow Up
                          </Button>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Service Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Service Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-3">Top Booked Services</h4>
                {topServices.length === 0 ? (
                  <div className="text-center py-6 text-muted-foreground">
                    <TrendingUp className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No service data available</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {topServices.map((service: { count: number; revenue: number; name: string }, index: number) => (
                      <div key={service.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                            {index + 1}
                          </div>
                          <span className="text-sm font-medium">{service.name}</span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-bold">{service.count} bookings</div>
                          {service.revenue > 0 && (
                            <div className="text-xs text-muted-foreground">
                              ${service.revenue.toFixed(2)} revenue
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {services.length > 0 && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">Service Overview</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="text-center p-2 border rounded">
                      <div className="font-bold">{services.filter((s: Service) => s.is_active).length}</div>
                      <div className="text-muted-foreground">Active Services</div>
                    </div>
                    <div className="text-center p-2 border rounded">
                      <div className="font-bold">
                        {services.length > 0 
                          ? Math.round(services.reduce((sum: number, s: Service) => sum + (s.service_duration || 0), 0) / services.length)
                          : 0} min
                      </div>
                      <div className="text-muted-foreground">Avg Duration</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}