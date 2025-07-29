import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Edit, Clock, Calendar } from "lucide-react";

interface BusinessHours {
  business_hours_id: number;
  business_id: number;
  day_of_week: number;
  open_time: string | null;
  close_time: string | null;
  is_closed: boolean;
}

const daysOfWeek = [
  { id: 0, name: 'Monday', short: 'Mon' },
  { id: 1, name: 'Tuesday', short: 'Tue' },
  { id: 2, name: 'Wednesday', short: 'Wed' },
  { id: 3, name: 'Thursday', short: 'Thu' },
  { id: 4, name: 'Friday', short: 'Fri' },
  { id: 5, name: 'Saturday', short: 'Sat' },
  { id: 6, name: 'Sunday', short: 'Sun' },
];

export default function BusinessHoursPage() {
  const [selectedBusiness, setSelectedBusiness] = useState(1);

  const { data: businessHours, isLoading, error } = useQuery({
    queryKey: ['/api/business-hours', { businessId: selectedBusiness }],
    queryFn: async () => {
      const response = await fetch(`http://localhost:8000/api/business-hours?businessId=${selectedBusiness}`);
      if (!response.ok) throw new Error('Failed to fetch business hours');
      return response.json();
    },
  });

  const { data: businesses } = useQuery({
    queryKey: ['/api/businesses'],
    queryFn: async () => {
      const response = await fetch('http://localhost:8000/api/businesses');
      if (!response.ok) throw new Error('Failed to fetch businesses');
      return response.json();
    },
  });

  const formatTime = (time: string | null) => {
    if (!time) return '-';
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getHoursForDay = (dayId: number): BusinessHours | undefined => {
    return businessHours?.data?.find((hours: BusinessHours) => hours.day_of_week === dayId);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading business hours...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-red-600">
              Error loading business hours: {error.message}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Clock className="w-8 h-8" />
            Business Hours
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage operating hours and closed days for your business
          </p>
        </div>
        <Button className="flex items-center gap-2">
          <Edit className="w-4 h-4" />
          Edit Hours
        </Button>
      </div>

      {/* Business Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Business Selection</CardTitle>
          <CardDescription>Select a business to view and edit its operating hours</CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedBusiness.toString()} onValueChange={(value) => setSelectedBusiness(parseInt(value))}>
            <SelectTrigger className="w-64">
              <SelectValue placeholder="Select business" />
            </SelectTrigger>
            <SelectContent>
              {businesses?.data?.map((business: any) => (
                <SelectItem key={business.business_id} value={business.business_id.toString()}>
                  {business.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Hours Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Weekly Schedule
          </CardTitle>
          <CardDescription>
            Operating hours for {businesses?.data?.find((b: any) => b.business_id === selectedBusiness)?.name || 'Selected Business'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Day</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Opening Time</TableHead>
                  <TableHead>Closing Time</TableHead>
                  <TableHead>Total Hours</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {daysOfWeek.map((day) => {
                  const hours = getHoursForDay(day.id);
                  const isOpen = hours && !hours.is_closed;
                  const totalHours = isOpen && hours?.open_time && hours?.close_time ?
                    (() => {
                      const open = new Date(`2000-01-01T${hours.open_time}`);
                      const close = new Date(`2000-01-01T${hours.close_time}`);
                      const diff = (close.getTime() - open.getTime()) / (1000 * 60 * 60);
                      return `${diff}h`;
                    })() : '-';

                  return (
                    <TableRow key={day.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <span>{day.name}</span>
                          <Badge variant="outline" className="text-xs">
                            {day.short}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Switch 
                            checked={isOpen} 
                            disabled 
                            className="scale-75" 
                          />
                          <Badge variant={isOpen ? "default" : "secondary"}>
                            {isOpen ? "Open" : "Closed"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`${!isOpen ? 'text-muted-foreground' : ''}`}>
                          {formatTime(hours?.open_time || null)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`${!isOpen ? 'text-muted-foreground' : ''}`}>
                          {formatTime(hours?.close_time || null)}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`${!isOpen ? 'text-muted-foreground' : 'font-medium'}`}>
                          {totalHours}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm">
                          <Edit className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Open Days</p>
                <p className="text-2xl font-bold">
                  {businessHours?.data?.filter((h: BusinessHours) => !h.is_closed).length || 0} / 7
                </p>
              </div>
              <Calendar className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Weekly Hours</p>
                <p className="text-2xl font-bold">
                  {businessHours?.data?.reduce((total: number, h: BusinessHours) => {
                    if (h.is_closed || !h.open_time || !h.close_time) return total;
                    const open = new Date(`2000-01-01T${h.open_time}`);
                    const close = new Date(`2000-01-01T${h.close_time}`);
                    return total + (close.getTime() - open.getTime()) / (1000 * 60 * 60);
                  }, 0) || 0}h
                </p>
              </div>
              <Clock className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Earliest Open</p>
                <p className="text-2xl font-bold">
                  {(() => {
                    const openTimes = businessHours?.data?.filter((h: BusinessHours) => !h.is_closed && h.open_time) || [];
                    if (openTimes.length === 0) return '-';
                    const earliest = openTimes.reduce((min: string, h: BusinessHours) => 
                      h.open_time! < min ? h.open_time! : min, openTimes[0].open_time!);
                    return formatTime(earliest);
                  })()}
                </p>
              </div>
              <Badge className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Latest Close</p>
                <p className="text-2xl font-bold">
                  {(() => {
                    const closeTimes = businessHours?.data?.filter((h: BusinessHours) => !h.is_closed && h.close_time) || [];
                    if (closeTimes.length === 0) return '-';
                    const latest = closeTimes.reduce((max: string, h: BusinessHours) => 
                      h.close_time! > max ? h.close_time! : max, closeTimes[0].close_time!);
                    return formatTime(latest);
                  })()}
                </p>
              </div>
              <Badge className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}