import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, User, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getBusinessId } from "@/lib/auth";
import { Appointment, AppointmentRequest } from "@shared/schema";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addWeeks, addMonths, subDays, subWeeks, subMonths, isSameDay, parseISO, startOfDay, endOfDay } from "date-fns";

type ViewType = 'day' | 'week' | 'month';

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewType, setViewType] = useState<ViewType>('week');
  const businessId = getBusinessId();

  // Calculate date range based on view type
  const getDateRange = () => {
    switch (viewType) {
      case 'day':
        return {
          start: format(startOfDay(currentDate), 'yyyy-MM-dd'),
          end: format(endOfDay(currentDate), 'yyyy-MM-dd')
        };
      case 'week':
        return {
          start: format(startOfWeek(currentDate), 'yyyy-MM-dd'),
          end: format(endOfWeek(currentDate), 'yyyy-MM-dd')
        };
      case 'month':
        return {
          start: format(startOfMonth(currentDate), 'yyyy-MM-dd'),
          end: format(endOfMonth(currentDate), 'yyyy-MM-dd')
        };
    }
  };

  const dateRange = getDateRange();

  // Fetch appointments from API
  const { data: appointmentsData, isLoading, error } = useQuery({
    queryKey: ['/api/appointments/business', businessId, dateRange.start, dateRange.end, viewType],
    queryFn: async () => {
      if (!businessId) throw new Error('Business ID not found');
      
      console.log('Fetching appointments for business_id:', businessId, 'from', dateRange.start, 'to', dateRange.end);
      
      const requestPayload: AppointmentRequest = {
        business_id: parseInt(businessId),
        start_date: dateRange.start,
        end_date: dateRange.end
      };

      const response = await fetch('https://2b474c57fe64.ngrok-free.app/api/appointments/business', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(requestPayload),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        throw new Error(`Failed to fetch appointments: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Appointments data:', data);
      return data;
    },
    enabled: !!businessId,
  });

  // Navigation functions
  const navigate = (direction: 'prev' | 'next') => {
    switch (viewType) {
      case 'day':
        setCurrentDate(direction === 'next' ? addDays(currentDate, 1) : subDays(currentDate, 1));
        break;
      case 'week':
        setCurrentDate(direction === 'next' ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1));
        break;
      case 'month':
        setCurrentDate(direction === 'next' ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
        break;
    }
  };

  const formatTime = (dateTimeString: string) => {
    try {
      // Handle the GMT format from API like "Tue, 15 Jul 2025 13:00:00 GMT"
      const date = new Date(dateTimeString);
      return format(date, 'h:mm a');
    } catch (error) {
      console.error('Error formatting time:', dateTimeString, error);
      return dateTimeString;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'confirmed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'completed': return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
      case 'cancelled': 
      case 'canceled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  // Handle the API response - it returns an array directly, not wrapped in an object
  const appointments = Array.isArray(appointmentsData) ? appointmentsData : [];

  if (!businessId) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-red-600">
              Business ID not found. Please log in again.
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-red-600">
              Error loading appointments: {(error as Error).message}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <CalendarIcon className="w-8 h-8" />
            Appointment Calendar
          </h1>
          <p className="text-muted-foreground mt-2">
            View and manage your appointments in daily, weekly, or monthly views
          </p>
        </div>

        {/* View Controls */}
        <div className="flex items-center gap-4">
          <Select value={viewType} onValueChange={(value: ViewType) => setViewType(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Day View</SelectItem>
              <SelectItem value="week">Week View</SelectItem>
              <SelectItem value="month">Month View</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Navigation */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('prev')}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <CardTitle className="text-xl">
              {viewType === 'day' && format(currentDate, 'EEEE, MMMM d, yyyy')}
              {viewType === 'week' && `${format(startOfWeek(currentDate), 'MMM d')} - ${format(endOfWeek(currentDate), 'MMM d, yyyy')}`}
              {viewType === 'month' && format(currentDate, 'MMMM yyyy')}
            </CardTitle>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('next')}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Loading State */}
      {isLoading && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-muted-foreground">
              Loading appointments...
            </div>
          </CardContent>
        </Card>
      )}

      {/* Appointments Display */}
      {!isLoading && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              Appointments
              <Badge variant="outline" className="ml-2">
                {appointments.length} total
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {appointments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No appointments found for the selected {viewType}.
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appointment: any) => (
                  <div
                    key={appointment.appointment_id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex flex-col items-center">
                        <Clock className="w-4 h-4 text-muted-foreground mb-1" />
                        <div className="text-sm font-medium">
                          {formatTime(appointment.start_time)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatTime(appointment.end_time)}
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium">
                            {(appointment as any).customer_full_name || (appointment as any).customer_first_name || `Customer ${appointment.customer_id}`}
                          </span>
                          {(appointment as any).customer_email && (
                            <span className="text-sm text-muted-foreground">
                              ({(appointment as any).customer_email})
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Briefcase className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">
                            {(appointment as any).service_name || `Service ${appointment.service_id}`}
                          </span>
                          {(appointment as any).service_description && (
                            <span className="text-xs text-muted-foreground ml-1">
                              - {(appointment as any).service_description}
                            </span>
                          )}
                        </div>
                        
                        {appointment.notes && (
                          <div className="text-sm text-muted-foreground mt-1">
                            Note: {appointment.notes}
                          </div>
                        )}
                        
                        <div className="text-xs text-muted-foreground mt-1">
                          {format(new Date(appointment.start_time), 'EEEE, MMMM d, yyyy')}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(appointment.status)}>
                        {appointment.status}
                      </Badge>
                      <div className="text-xs text-muted-foreground">
                        ID: {appointment.appointment_id}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Stats Cards */}
      {!isLoading && appointments.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total</p>
                  <p className="text-2xl font-bold">{appointments.length}</p>
                </div>
                <CalendarIcon className="w-8 h-8 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Scheduled</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {appointments.filter((a: any) => a.status.toLowerCase() === 'scheduled').length}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Confirmed</p>
                  <p className="text-2xl font-bold text-green-600">
                    {appointments.filter((a: any) => a.status.toLowerCase() === 'confirmed').length}
                  </p>
                </div>
                <User className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold text-gray-600">
                    {appointments.filter((a: any) => a.status.toLowerCase() === 'completed').length}
                  </p>
                </div>
                <Briefcase className="w-8 h-8 text-gray-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}