import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Calendar, Edit3, X, Clock, User, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getBusinessId } from "@/lib/auth";
import { CreateAppointmentRequest, UpdateAppointmentRequest, Service } from "@shared/schema";
import { format, addMinutes } from "date-fns";

interface AppointmentManagerProps {
  appointment?: any;
  mode: 'create' | 'reschedule' | 'cancel';
  onSuccess?: () => void;
}

export function AppointmentManager({ appointment, mode, onSuccess }: AppointmentManagerProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const businessId = getBusinessId();
  const [isOpen, setIsOpen] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    service_id: appointment?.service_id?.toString() || '',
    start_time: appointment?.start_time ? format(new Date(appointment.start_time), "yyyy-MM-dd'T'HH:mm") : '',
    notes: appointment?.notes || '',
    customer_first_name: appointment?.customer_first_name || '',
    customer_last_name: appointment?.customer_last_name || '',
    customer_email: appointment?.customer_email || '',
    customer_phone: appointment?.customer_phone || '',
    duration_minutes: 30
  });

  // Fetch services
  const { data: services = [], isLoading: isLoadingServices } = useQuery({
    queryKey: ['/api/services', businessId],
    queryFn: async () => {
      if (!businessId) return [];
      
      console.log('Fetching services for business_id:', businessId);
      
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/business/services`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ business_id: parseInt(businessId), language: 'en' }),
      });
      
      if (!response.ok) {
        console.error('Services API error:', response.status);
        throw new Error('Failed to fetch services');
      }
      
      const data = await response.json();
      console.log('Services data:', data);
      // Handle different response formats
      if (data && data.services && Array.isArray(data.services)) {
        return data.services;
      }
      return Array.isArray(data) ? data : [];
    },
    enabled: !!businessId && isOpen,
  });

  // Create appointment mutation
  const createAppointment = useMutation({
    mutationFn: async (data: CreateAppointmentRequest) => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/appointments/create`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to create appointment: ${errorText}`);
      }
      
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Appointment created successfully" });
      queryClient.invalidateQueries({ queryKey: ['/api/appointments/business'] });
      setIsOpen(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error.message,
        variant: "destructive"
      });
    },
  });

  // Update appointment mutation
  const updateAppointment = useMutation({
    mutationFn: async (data: UpdateAppointmentRequest) => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/appointments/update`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to update appointment: ${errorText}`);
      }
      
      return await response.json();
    },
    onSuccess: () => {
      const action = mode === 'reschedule' ? 'rescheduled' : 'cancelled';
      toast({ title: "Success", description: `Appointment ${action} successfully` });
      queryClient.invalidateQueries({ queryKey: ['/api/appointments/business'] });
      setIsOpen(false);
      onSuccess?.();
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error.message,
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!businessId) {
      toast({ title: "Error", description: "Business ID not found", variant: "destructive" });
      return;
    }

    if (mode === 'create') {
      const selectedService = services.find((s: any) => s.service_id === parseInt(formData.service_id));
      const startTime = new Date(formData.start_time);
      const endTime = addMinutes(startTime, selectedService?.duration_minutes || formData.duration_minutes);

      const createData: CreateAppointmentRequest = {
        business_id: parseInt(businessId),
        service_id: parseInt(formData.service_id),
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        notes: formData.notes || undefined,
        customer_first_name: formData.customer_first_name || undefined,
        customer_last_name: formData.customer_last_name || undefined,
        customer_email: formData.customer_email || undefined,
        customer_phone: formData.customer_phone || undefined,
      };
      
      console.log('Creating appointment with data:', createData);
      createAppointment.mutate(createData);
    } else if (mode === 'reschedule') {
      const startTime = new Date(formData.start_time);
      const selectedService = services.find((s: any) => s.service_id === appointment.service_id);
      const endTime = addMinutes(startTime, selectedService?.duration_minutes || 30);

      const updateData: UpdateAppointmentRequest = {
        appointment_id: appointment.appointment_id,
        start_time: startTime.toISOString(),
        end_time: endTime.toISOString(),
        notes: formData.notes || undefined,
      };
      
      console.log('Updating appointment with data:', updateData);
      updateAppointment.mutate(updateData);
    } else if (mode === 'cancel') {
      const updateData: UpdateAppointmentRequest = {
        appointment_id: appointment.appointment_id,
        status: 'cancelled',
      };
      
      console.log('Cancelling appointment with data:', updateData);
      updateAppointment.mutate(updateData);
    }
  };

  const getButtonConfig = () => {
    switch (mode) {
      case 'create':
        return { 
          icon: Plus, 
          text: 'New Appointment', 
          variant: 'default' as const,
          className: 'bg-blue-600 hover:bg-blue-700'
        };
      case 'reschedule':
        return { 
          icon: Edit3, 
          text: 'Reschedule', 
          variant: 'outline' as const,
          className: 'text-orange-600 border-orange-600 hover:bg-orange-50'
        };
      case 'cancel':
        return { 
          icon: X, 
          text: 'Cancel', 
          variant: 'outline' as const,
          className: 'text-red-600 border-red-600 hover:bg-red-50'
        };
    }
  };

  const buttonConfig = getButtonConfig();
  const ButtonIcon = buttonConfig.icon;

  if (mode === 'cancel') {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button 
            variant={buttonConfig.variant}
            size="sm"
            className={buttonConfig.className}
          >
            <ButtonIcon className="w-4 h-4 mr-1" />
            {buttonConfig.text}
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Appointment</DialogTitle>
          </DialogHeader>
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-muted-foreground" />
                  <span className="font-medium">
                    {appointment.customer_full_name || appointment.customer_first_name}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground" />
                  <span>
                    {format(new Date(appointment.start_time), 'EEEE, MMMM d, yyyy')}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-muted-foreground" />
                  <span>
                    {format(new Date(appointment.start_time), 'h:mm a')} - {format(new Date(appointment.end_time), 'h:mm a')}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Briefcase className="w-5 h-5 text-muted-foreground" />
                  <span>
                    {appointment.service_name || `Service ${appointment.service_id}`}
                  </span>
                </div>
              </div>
              
              <div className="mt-6 pt-4 border-t">
                <p className="text-sm text-muted-foreground mb-4">
                  Are you sure you want to cancel this appointment? This action cannot be undone.
                </p>
                <div className="flex gap-2 justify-end">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsOpen(false)}
                    disabled={updateAppointment.isPending}
                  >
                    Keep Appointment
                  </Button>
                  <Button 
                    variant="destructive"
                    onClick={handleSubmit}
                    disabled={updateAppointment.isPending}
                  >
                    {updateAppointment.isPending ? 'Cancelling...' : 'Cancel Appointment'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant={buttonConfig.variant}
          size={mode === 'create' ? 'default' : 'sm'}
          className={buttonConfig.className}
        >
          <ButtonIcon className="w-4 h-4 mr-1" />
          {buttonConfig.text}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {mode === 'create' ? 'Create New Appointment' : 'Reschedule Appointment'}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Service Selection */}
          <div className="space-y-2">
            <Label htmlFor="service">Service *</Label>
            {isLoadingServices ? (
              <div className="text-sm text-muted-foreground">Loading services...</div>
            ) : (
              <Select 
                value={formData.service_id} 
                onValueChange={(value) => setFormData({ ...formData, service_id: value })}
                disabled={mode === 'reschedule'}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a service" />
                </SelectTrigger>
                <SelectContent>
                  {services.length === 0 ? (
                    <SelectItem value="no-services" disabled>
                      No services available - please add services first
                    </SelectItem>
                  ) : (
                    services.map((service: any) => (
                      <SelectItem key={service.service_id} value={service.service_id.toString()}>
                        {service.service_name || `Service ${service.service_id}`} 
                        {service.duration_minutes && service.price && ` (${service.duration_minutes} min - $${service.price})`}
                      </SelectItem>
                    ))
                  )}
                  {/* Fallback options for testing */}
                  <SelectItem value="1">General Consultation (30 min - $50)</SelectItem>
                  <SelectItem value="2">Premium Service (60 min - $100)</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Date and Time */}
          <div className="space-y-2">
            <Label htmlFor="start_time">Date & Time *</Label>
            <Input
              id="start_time"
              type="datetime-local"
              value={formData.start_time}
              onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
              required
            />
          </div>

          {/* Customer Information (only for new appointments) */}
          {mode === 'create' && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Customer Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customer_first_name">First Name</Label>
                  <Input
                    id="customer_first_name"
                    value={formData.customer_first_name}
                    onChange={(e) => setFormData({ ...formData, customer_first_name: e.target.value })}
                    placeholder="Customer's first name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer_last_name">Last Name</Label>
                  <Input
                    id="customer_last_name"
                    value={formData.customer_last_name}
                    onChange={(e) => setFormData({ ...formData, customer_last_name: e.target.value })}
                    placeholder="Customer's last name"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customer_email">Email</Label>
                  <Input
                    id="customer_email"
                    type="email"
                    value={formData.customer_email}
                    onChange={(e) => setFormData({ ...formData, customer_email: e.target.value })}
                    placeholder="customer@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customer_phone">Phone</Label>
                  <Input
                    id="customer_phone"
                    value={formData.customer_phone}
                    onChange={(e) => setFormData({ ...formData, customer_phone: e.target.value })}
                    placeholder="(555) 123-4567"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional notes for the appointment..."
              rows={3}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 justify-end pt-4 border-t">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              disabled={createAppointment.isPending || updateAppointment.isPending}
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={createAppointment.isPending || updateAppointment.isPending || !formData.service_id || !formData.start_time || formData.service_id === 'no-services'}
            >
              {createAppointment.isPending || updateAppointment.isPending ? 
                'Saving...' : 
                (mode === 'create' ? 'Create Appointment' : 'Reschedule')
              }
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}