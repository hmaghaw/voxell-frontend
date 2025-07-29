import { CalendarView } from "@/components/calendar/calendar-view";

export default function Calendar() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Appointment Calendar</h1>
        <p className="text-muted-foreground mt-2">
          View and manage your appointments in daily, weekly, or monthly views
        </p>
      </div>

      <CalendarView />
    </div>
  );
}