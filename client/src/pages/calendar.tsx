import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, User, Briefcase, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getBusinessId } from "@/lib/auth";
import { Appointment, AppointmentRequest } from "@shared/schema";
import { AppointmentManager } from "@/components/appointment-manager";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, addWeeks, addMonths, subDays, subWeeks, subMonths, isSameDay, parseISO, startOfDay, endOfDay, eachDayOfInterval, isToday, isSameMonth } from "date-fns";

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

      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/appointments/business`, {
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

  // Helper function to get appointments for a specific date
  const getAppointmentsForDate = (date: Date) => {
    return appointments.filter((appointment: any) => {
      const appointmentDate = new Date(appointment.start_time);
      return isSameDay(appointmentDate, date);
    });
  };

  // Function to handle date click and switch to day view
  const handleDateClick = (date: Date) => {
    setCurrentDate(date);
    setViewType('day');
  };

  // Generate calendar grid days
  const getCalendarDays = () => {
    if (viewType === 'month') {
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);
      const calendarStart = startOfWeek(monthStart);
      const calendarEnd = endOfWeek(monthEnd);
      return eachDayOfInterval({ start: calendarStart, end: calendarEnd });
    } else if (viewType === 'week') {
      const weekStart = startOfWeek(currentDate);
      const weekEnd = endOfWeek(currentDate);
      return eachDayOfInterval({ start: weekStart, end: weekEnd });
    } else {
      return [currentDate]; // day view
    }
  };

  const calendarDays = getCalendarDays();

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
    <div className="container mx-auto px-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <CalendarIcon className="w-6 h-6 md:w-8 md:h-8" />
            Appointment Calendar
          </h1>
          <p className="text-muted-foreground mt-1 md:mt-2 text-sm md:text-base">
            View and manage your appointments in daily, weekly, or monthly views
          </p>
        </div>

        {/* Create Appointment Button */}
        <div className="flex items-center gap-4">
          <AppointmentManager mode="create" />
        </div>
      </div>

      {/* Navigation */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('prev')}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              
              <CardTitle className="text-lg md:text-xl">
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

            {/* View Controls */}
            <Select value={viewType} onValueChange={(value: ViewType) => setViewType(value)}>
              <SelectTrigger className="w-28 md:w-32 text-sm md:text-base">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Day View</SelectItem>
                <SelectItem value="week">Week View</SelectItem>
                <SelectItem value="month">Month View</SelectItem>
              </SelectContent>
            </Select>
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

      {/* Calendar Grid */}
      {!isLoading && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5" />
              {viewType === 'day' ? 'Daily Schedule' : 
               viewType === 'week' ? 'Weekly Calendar' : 'Monthly Calendar'}
              <Badge variant="outline" className="ml-2">
                {appointments.length} appointments
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Day View */}
            {viewType === 'day' && (
              <div className="space-y-4">
                {getAppointmentsForDate(currentDate).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No appointments for {format(currentDate, 'EEEE, MMMM d, yyyy')}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {getAppointmentsForDate(currentDate)
                      .sort((a: any, b: any) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
                      .map((appointment: any) => (
                        <div key={appointment.appointment_id} className="flex items-center gap-4 p-4 border rounded-lg hover:shadow-sm transition-shadow">
                          <div className="flex flex-col items-center min-w-[60px]">
                            <div className="text-sm font-medium">{formatTime(appointment.start_time)}</div>
                            <div className="text-xs text-muted-foreground">{formatTime(appointment.end_time)}</div>
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{appointment.customer_full_name || appointment.customer_first_name}</div>
                            <div className="text-sm text-muted-foreground">{appointment.service_name || `Service ${appointment.service_id}`}</div>
                            {appointment.notes && <div className="text-xs text-muted-foreground mt-1">{appointment.notes}</div>}
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={getStatusColor(appointment.status)}>{appointment.status}</Badge>
                            {appointment.status !== 'cancelled' && appointment.status !== 'canceled' && appointment.status !== 'completed' && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreHorizontal className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <AppointmentManager mode="reschedule" appointment={appointment} />
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                    <AppointmentManager mode="cancel" appointment={appointment} />
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* Week View */}
            {viewType === 'week' && (
              <div className="overflow-x-auto">
                <div className="grid grid-cols-7 gap-1 min-w-[700px]">
                  {/* Week header */}
                  {calendarDays.map((day) => (
                    <div key={day.toISOString()} className="p-2 text-center border-b cursor-pointer hover:bg-muted/50" onClick={() => handleDateClick(day)}>
                      <div className="text-sm font-medium">{format(day, 'EEE')}</div>
                      <div className={`text-lg ${isToday(day) ? 'bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center mx-auto' : ''}`}>
                        {format(day, 'd')}
                      </div>
                    </div>
                  ))}
                  {/* Week content */}
                  {calendarDays.map((day) => (
                    <div key={`content-${day.toISOString()}`} className="min-h-[120px] p-1 border-r border-b cursor-pointer hover:bg-muted/50" onClick={() => handleDateClick(day)}>
                      <div className="space-y-1">
                        {getAppointmentsForDate(day)
                          .sort((a: any, b: any) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
                          .slice(0, 3) // Show max 3 appointments per day in week view
                          .map((appointment: any) => (
                            <div key={appointment.appointment_id} className="text-xs p-1 rounded bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800 cursor-pointer group relative">
                              <div className="font-medium truncate">
                                {formatTime(appointment.start_time)} {appointment.customer_first_name}
                              </div>
                              <div className="text-muted-foreground truncate">
                                {appointment.service_name || `Service ${appointment.service_id}`}
                              </div>
                              {appointment.status !== 'cancelled' && appointment.status !== 'canceled' && appointment.status !== 'completed' && (
                                <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-auto p-0.5">
                                        <MoreHorizontal className="w-3 h-3" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <AppointmentManager mode="reschedule" appointment={appointment} />
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <AppointmentManager mode="cancel" appointment={appointment} />
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              )}
                            </div>
                          ))}
                        {getAppointmentsForDate(day).length > 3 && (
                          <div className="text-xs text-muted-foreground text-center">
                            +{getAppointmentsForDate(day).length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Month View */}
            {viewType === 'month' && (
              <div className="overflow-x-auto">
                <div className="grid grid-cols-7 gap-1 min-w-[700px]">
                  {/* Month header */}
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                    <div key={day} className="p-2 text-center font-medium border-b">
                      {day}
                    </div>
                  ))}
                  {/* Month content */}
                  {calendarDays.map((day) => (
                    <div key={day.toISOString()} className={`min-h-[100px] p-1 border-r border-b cursor-pointer hover:bg-muted/50 ${!isSameMonth(day, currentDate) ? 'bg-gray-50 dark:bg-gray-800' : ''}`} onClick={() => handleDateClick(day)}>
                      <div className={`text-sm mb-1 cursor-pointer ${isToday(day) ? 'bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center' : !isSameMonth(day, currentDate) ? 'text-muted-foreground' : ''}`}>
                        {format(day, 'd')}
                      </div>
                      <div className="space-y-1">
                        {getAppointmentsForDate(day)
                          .slice(0, 2) // Show max 2 appointments per day in month view
                          .map((appointment: any) => (
                            <div key={appointment.appointment_id} className="text-xs p-1 rounded bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800 cursor-pointer group relative">
                              <div className="font-medium truncate">
                                {formatTime(appointment.start_time)}
                              </div>
                              <div className="text-muted-foreground truncate">
                                {appointment.customer_first_name}
                              </div>
                              {appointment.status !== 'cancelled' && appointment.status !== 'canceled' && appointment.status !== 'completed' && (
                                <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-auto p-0.5">
                                        <MoreHorizontal className="w-3 h-3" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <AppointmentManager mode="reschedule" appointment={appointment} />
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        <AppointmentManager mode="cancel" appointment={appointment} />
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              )}
                            </div>
                          ))}
                        {getAppointmentsForDate(day).length > 2 && (
                          <div className="text-xs text-muted-foreground text-center">
                            +{getAppointmentsForDate(day).length - 2}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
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
                    {appointments.filter((a: any) => a.status && a.status.toLowerCase() === 'scheduled').length}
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
                    {appointments.filter((a: any) => a.status && a.status.toLowerCase() === 'confirmed').length}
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
                    {appointments.filter((a: any) => a.status && a.status.toLowerCase() === 'completed').length}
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