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
      
      const response = await fetch('https://2b474c57fe64.ngrok-free.app/api/business/working-hours', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          business_id: businessId
        }),
      });
      
      if (!response.ok) throw new Error('Failed to fetch business hours');
      return response.json();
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
    return new Date(`2000-01-01T${time}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const getHoursForDay = (dayId: number): BusinessHours | undefined => {
    return businessHours?.data?.find((hours: BusinessHours) => hours.day_of_week === dayId);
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

      {/* Business Info */}
      <Card>
        <CardHeader>
          <CardTitle>Current Business</CardTitle>
          <CardDescription>Managing operating hours for Business ID: {businessId}</CardDescription>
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
                          <span className="text-muted-foreground">{day.name}</span>
                          <Badge variant="outline" className="text-xs text-muted-foreground">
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
                        {hours && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleEditHour(hours)}
                            disabled={updateHoursMutation.isPending}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                        )}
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

      {/* Edit Hours Dialog */}
      <Dialog open={!!editingHour} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Business Hours</DialogTitle>
            <DialogDescription>
              Update hours for {editingHour && daysOfWeek.find(d => d.id === editingHour.day_of_week)?.name}
            </DialogDescription>
          </DialogHeader>
          
          {editingHour && (
            <div className="space-y-4">
              {/* Day name (non-editable) */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Day</label>
                <div className="p-2 bg-muted rounded-md text-muted-foreground">
                  {daysOfWeek.find(d => d.id === editingHour.day_of_week)?.name}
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