import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, ChevronLeft, ChevronRight, Clock, User } from "lucide-react";
import { CallTranscriptViewer } from "@/components/call-transcript/call-transcript-viewer";
import { format, startOfWeek, endOfWeek, eachDayOfInterval, addDays, subDays, addWeeks, subWeeks, addMonths, subMonths, startOfMonth, endOfMonth, isSameDay, isSameMonth, parseISO } from "date-fns";

type ViewType = "day" | "week" | "month";

type CalendarAppointment = {
  appointmentId: number;
  startTime: string;
  endTime: string;
  status: "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
  notes?: string;
  callTranscript?: string;
  customer: {
    customerId: number;
    firstName: string;
    lastName: string;
    customerPhone: string;
    email: string;
  };
  service: {
    serviceId: number;
    name: string;
    description: string;
    price: string;
    durationMinutes: number;
  };
};

const statusColors = {
  scheduled: "bg-blue-100 text-blue-800 border-blue-200",
  confirmed: "bg-green-100 text-green-800 border-green-200",
  completed: "bg-gray-100 text-gray-800 border-gray-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
  no_show: "bg-orange-100 text-orange-800 border-orange-200"
};

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewType, setViewType] = useState<ViewType>("week");

  // Calculate date range based on view type
  const getDateRange = () => {
    if (viewType === "day") {
      return {
        startDate: format(currentDate, 'yyyy-MM-dd'),
        endDate: format(currentDate, 'yyyy-MM-dd')
      };
    } else if (viewType === "week") {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });
      return {
        startDate: format(weekStart, 'yyyy-MM-dd'),
        endDate: format(weekEnd, 'yyyy-MM-dd')
      };
    } else {
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);
      return {
        startDate: format(monthStart, 'yyyy-MM-dd'),
        endDate: format(monthEnd, 'yyyy-MM-dd')
      };
    }
  };

  const dateRange = getDateRange();

  const { data: apiResponse = [] } = useQuery({
    queryKey: ["/api/external/appointments", { 
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      businessId: 1,
      viewType: viewType
    }],
  });

  // Handle both external API format and fallback format
  const appointments = Array.isArray(apiResponse) 
    ? apiResponse 
    : ((apiResponse as any)?.data || []);

  const getCustomerName = (appointment: CalendarAppointment) => {
    return `${appointment.customer.firstName} ${appointment.customer.lastName}`.trim() || appointment.customer.customerPhone;
  };

  const getServiceName = (appointment: CalendarAppointment) => {
    return appointment.service.name;
  };

  const navigateDate = (direction: "prev" | "next") => {
    if (viewType === "day") {
      setCurrentDate(direction === "next" ? addDays(currentDate, 1) : subDays(currentDate, 1));
    } else if (viewType === "week") {
      setCurrentDate(direction === "next" ? addWeeks(currentDate, 1) : subWeeks(currentDate, 1));
    } else {
      setCurrentDate(direction === "next" ? addMonths(currentDate, 1) : subMonths(currentDate, 1));
    }
  };

  const getDisplayDates = () => {
    if (viewType === "day") {
      return [currentDate];
    } else if (viewType === "week") {
      return eachDayOfInterval({
        start: startOfWeek(currentDate, { weekStartsOn: 1 }),
        end: endOfWeek(currentDate, { weekStartsOn: 1 })
      });
    } else {
      return eachDayOfInterval({
        start: startOfMonth(currentDate),
        end: endOfMonth(currentDate)
      });
    }
  };

  const getAppointmentsForDate = (date: Date) => {
    return (appointments as CalendarAppointment[]).filter((apt: CalendarAppointment) => {
      const aptDate = parseISO(apt.startTime);
      return isSameDay(aptDate, date);
    });
  };

  const formatDateHeader = () => {
    if (viewType === "day") {
      return format(currentDate, "EEEE, MMMM d, yyyy");
    } else if (viewType === "week") {
      const start = startOfWeek(currentDate, { weekStartsOn: 1 });
      const end = endOfWeek(currentDate, { weekStartsOn: 1 });
      return `${format(start, "MMM d")} - ${format(end, "MMM d, yyyy")}`;
    } else {
      return format(currentDate, "MMMM yyyy");
    }
  };

  const renderDayView = () => {
    const dayAppointments = getAppointmentsForDate(currentDate);
    
    return (
      <div className="space-y-4">
        <div className="grid gap-2">
          {dayAppointments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No appointments scheduled for this day
            </div>
          ) : (
            dayAppointments.map((apt: CalendarAppointment) => (
              <Card key={apt.appointmentId} className="border-l-4 border-l-blue-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {format(parseISO(apt.startTime), "h:mm a")} - {format(parseISO(apt.endTime), "h:mm a")}
                      </span>
                    </div>
                    <Badge variant="secondary" className={statusColors[apt.status as keyof typeof statusColors]}>
                      {apt.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 mb-1">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span>{getCustomerName(apt)}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {getServiceName(apt)} • ${apt.service.price}
                  </div>
                  {apt.notes && (
                    <div className="text-sm text-muted-foreground mt-2 italic">
                      {apt.notes}
                    </div>
                  )}
                  <div className="mt-3 flex gap-2">
                    <CallTranscriptViewer 
                      appointment={apt}
                      customer={apt.customer}
                      service={apt.service}
                    />
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    );
  };

  const renderWeekView = () => {
    const weekDays = getDisplayDates();
    
    return (
      <div className="grid grid-cols-7 gap-2">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div key={day} className="text-center font-medium p-2 bg-muted rounded-t">
            {day}
          </div>
        ))}
        {weekDays.map((day) => {
          const dayAppointments = getAppointmentsForDate(day);
          return (
            <div key={day.toISOString()} className="min-h-32 border rounded-b p-2 bg-card">
              <div className="font-medium mb-2 text-sm">
                {format(day, "d")}
              </div>
              <div className="space-y-1">
                {dayAppointments.slice(0, 3).map((apt: CalendarAppointment) => (
                  <div key={apt.appointmentId} className="text-xs p-1 bg-blue-100 rounded text-blue-800">
                    <div className="font-medium">{format(parseISO(apt.startTime), "h:mm a")} {getCustomerName(apt)}</div>
                    <div className="text-blue-600 truncate">{getServiceName(apt)}</div>
                  </div>
                ))}
                {dayAppointments.length > 3 && (
                  <div className="text-xs text-muted-foreground">
                    +{dayAppointments.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMonthView = () => {
    const monthDays = getDisplayDates();
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    
    // Add padding days to start from Monday
    const startWeek = startOfWeek(startDate, { weekStartsOn: 1 });
    const endWeek = endOfWeek(endDate, { weekStartsOn: 1 });
    const calendarDays = eachDayOfInterval({ start: startWeek, end: endWeek });
    
    return (
      <div className="grid grid-cols-7 gap-1">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div key={day} className="text-center font-medium p-2 bg-muted">
            {day}
          </div>
        ))}
        {calendarDays.map((day) => {
          const dayAppointments = getAppointmentsForDate(day);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isToday = isSameDay(day, new Date());
          
          return (
            <div 
              key={day.toISOString()} 
              className={`min-h-24 border p-1 ${
                isCurrentMonth ? "bg-card" : "bg-muted/50"
              } ${isToday ? "ring-2 ring-primary" : ""}`}
            >
              <div className={`text-sm font-medium mb-1 ${
                isCurrentMonth ? "text-foreground" : "text-muted-foreground"
              }`}>
                {format(day, "d")}
              </div>
              <div className="space-y-1">
                {dayAppointments.slice(0, 2).map((apt: CalendarAppointment) => (
                  <div key={apt.appointmentId} className="text-xs p-1 bg-blue-100 rounded text-blue-800">
                    <div className="font-medium">{format(parseISO(apt.startTime), "h:mm")} {getCustomerName(apt)}</div>
                    <div className="text-blue-600 truncate">{getServiceName(apt)}</div>
                  </div>
                ))}
                {dayAppointments.length > 2 && (
                  <div className="text-xs text-muted-foreground">
                    +{dayAppointments.length - 2}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            <CardTitle>Appointment Calendar</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Select value={viewType} onValueChange={(value: ViewType) => setViewType(value)}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">Day</SelectItem>
                <SelectItem value="week">Week</SelectItem>
                <SelectItem value="month">Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigateDate("prev")}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigateDate("next")}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <h3 className="text-lg font-semibold">{formatDateHeader()}</h3>
        </div>
      </CardHeader>
      <CardContent>
        {viewType === "day" && renderDayView()}
        {viewType === "week" && renderWeekView()}
        {viewType === "month" && renderMonthView()}
      </CardContent>
    </Card>
  );
}