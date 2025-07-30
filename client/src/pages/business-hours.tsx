import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Edit, Clock, Calendar, Save, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getBusinessId } from "@/lib/auth";

interface BusinessHours {
  business_hours_id: number;
  business_id?: number;
  day_number: number;
  day_of_week: string;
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
  const [editingHour, setEditingHour] = useState<BusinessHours | null>(null);
  const [editForm, setEditForm] = useState({
    is_closed: false,
    open_time: '',
    close_time: ''
  });
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Get business_id from logged-in user's session
  const businessId = getBusinessId();

  const { data: businessHours, isLoading, error } = useQuery({
    queryKey: ['/api/business/working-hours', businessId],
    queryFn: async () => {
      if (!businessId) throw new Error('Business ID not found');
      
      console.log('Fetching business hours for business_id:', businessId);
      
      const response = await fetch('https://2b474c57fe64.ngrok-free.app/api/business/working-hours', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          business_id: parseInt(businessId)
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', response.status, errorText);
        throw new Error(`Failed to fetch business hours: ${response.status} ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Business hours data:', data);
      
      // Add business_hours_id if not present (using day_number as fallback)
      if (data.working_hours) {
        data.working_hours = data.working_hours.map((hour: any, index: number) => ({
          ...hour,
          business_hours_id: hour.business_hours_id || (hour.day_number + 1) // Use day_number + 1 as ID if not provided
        }));
      }
      
      return data;
    },
    enabled: !!businessId,
  });

  // Update business hours mutation
  const updateHoursMutation = useMutation({
    mutationFn: async (updateData: {
      business_hours_id: number;
      is_closed: boolean;
      open_time: string;
      close_time: string;
    }) => {
      const response = await fetch('https://2b474c57fe64.ngrok-free.app/api/business-hours/update', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(updateData),
      });
      
      if (!response.ok) throw new Error('Failed to update business hours');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Hours Updated",
        description: "Business hours have been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/business/working-hours', businessId] });
      setEditingHour(null);
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: `Failed to update hours: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const formatTime = (time: string | null) => {
    if (!time) return '-';
    try {
      // Handle time format like "09:00:00" or "9:00:00"
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours, 10);
      const minute = parseInt(minutes, 10);
      
      const period = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
      
      return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`;
    } catch (error) {
      console.error('Error formatting time:', time, error);
      return time; // Return original if formatting fails
    }
  };

  const getHoursForDay = (dayId: number): BusinessHours | undefined => {
    return businessHours?.working_hours?.find((hours: BusinessHours) => hours.day_number === dayId);
  };

  const handleEditHour = (hour: BusinessHours) => {
    setEditingHour(hour);
    setEditForm({
      is_closed: hour.is_closed,
      open_time: hour.open_time || '',
      close_time: hour.close_time || ''
    });
  };

  const handleSaveHour = () => {
    if (!editingHour) return;
    
    console.log('Updating business hours with ID:', editingHour.business_hours_id);
    
    updateHoursMutation.mutate({
      business_hours_id: editingHour.business_hours_id,
      is_closed: editForm.is_closed,
      open_time: editForm.is_closed ? '' : editForm.open_time,
      close_time: editForm.is_closed ? '' : editForm.close_time,
    });
  };

  const handleCloseDialog = () => {
    setEditingHour(null);
    setEditForm({
      is_closed: false,
      open_time: '',
      close_time: ''
    });
  };

  if (!businessId) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center text-red-600">
              Business ID not found. Please log in again.
              <div className="mt-2 text-sm">
                Debug: businessId = {String(businessId)}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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
              Error loading business hours: {(error as Error).message}
              <div className="mt-2 text-sm">
                Debug: businessId = {String(businessId)}
              </div>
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

      </div>

      {/* Business Info */}
      <Card>
        <CardHeader>
          <CardTitle>Current Business</CardTitle>
          <CardDescription>
            Managing operating hours for Business ID: {businessId}
            {isLoading && <span className="ml-2 text-blue-600">Loading...</span>}
            {businessHours && <span className="ml-2 text-green-600">✓ Data loaded ({businessHours.working_hours?.length || 0} days)</span>}
            {error && <span className="ml-2 text-red-600">✗ Error loading data</span>}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Hours Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Weekly Schedule
          </CardTitle>
          <CardDescription>
            Operating hours for your business (ID: {businessId})
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Day</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Open Time</TableHead>
                  <TableHead>Close Time</TableHead>
                  <TableHead className="text-right">Edit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {businessHours?.working_hours?.map((hours: BusinessHours) => {
                  const isOpen = !hours.is_closed;

                  return (
                    <TableRow key={hours.day_number}>
                      {/* Hidden business_hours_id for reference */}
                      <TableCell className="hidden">{hours.business_hours_id}</TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">{hours.day_of_week}</span>
                          <Badge variant="outline" className="text-xs text-muted-foreground">
                            {hours.day_of_week.substring(0, 3)}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={isOpen ? "default" : "secondary"}>
                          {isOpen ? "Open" : "Closed"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className={`${!isOpen ? 'text-muted-foreground' : 'font-medium'}`}>
                          {isOpen && hours.open_time ? formatTime(hours.open_time) : '-'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`${!isOpen ? 'text-muted-foreground' : 'font-medium'}`}>
                          {isOpen && hours.close_time ? formatTime(hours.close_time) : '-'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleEditHour(hours)}
                          disabled={updateHoursMutation.isPending}
                        >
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
                  {businessHours?.working_hours?.filter((h: BusinessHours) => !h.is_closed).length || 0} / {businessHours?.working_hours?.length || 7}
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
                  {businessHours?.working_hours?.reduce((total: number, h: BusinessHours) => {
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
                    const openTimes = businessHours?.working_hours?.filter((h: BusinessHours) => !h.is_closed && h.open_time) || [];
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
                    const closeTimes = businessHours?.working_hours?.filter((h: BusinessHours) => !h.is_closed && h.close_time) || [];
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

      {/* Edit Hours Dialog */}
      <Dialog open={!!editingHour} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Business Hours</DialogTitle>
            <DialogDescription>
              Update hours for {editingHour?.day_of_week}
            </DialogDescription>
          </DialogHeader>
          
          {editingHour && (
            <div className="space-y-4">
              {/* Day name (non-editable) */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Day</label>
                <div className="p-2 bg-muted rounded-md text-muted-foreground">
                  {editingHour.day_of_week}
                  <span className="ml-2 text-xs">(ID: {editingHour.business_hours_id})</span>
                </div>
              </div>

              {/* Closed toggle */}
              <div className="flex items-center space-x-2">
                <Switch
                  id="is-closed"
                  checked={!editForm.is_closed}
                  onCheckedChange={(checked) => setEditForm(prev => ({ ...prev, is_closed: !checked }))}
                />
                <label htmlFor="is-closed" className="text-sm font-medium">
                  {editForm.is_closed ? 'Closed' : 'Open'}
                </label>
              </div>

              {/* Time inputs (only when open) */}
              {!editForm.is_closed && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Opening Time</label>
                    <Input
                      type="time"
                      value={editForm.open_time}
                      onChange={(e) => setEditForm(prev => ({ ...prev, open_time: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Closing Time</label>
                    <Input
                      type="time"
                      value={editForm.close_time}
                      onChange={(e) => setEditForm(prev => ({ ...prev, close_time: e.target.value }))}
                    />
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex space-x-2 pt-4">
                <Button 
                  onClick={handleSaveHour}
                  disabled={updateHoursMutation.isPending}
                  className="flex-1"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {updateHoursMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleCloseDialog}
                  disabled={updateHoursMutation.isPending}
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}