import { useState } from "react";
import React from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Clock, DollarSign, Users, Languages } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

import { Service, ServicesResponse } from "@shared/schema";

export default function ServicesPage() {
  // Get business_id from logged-in user's localStorage
  const getBusinessId = () => {
    const storedBusinessId = localStorage.getItem('business_id');
    return storedBusinessId ? parseInt(storedBusinessId) : 1; // fallback to 1 if not found
  };

  const [selectedBusiness, setSelectedBusiness] = useState(getBusinessId());
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [translateService, setTranslateService] = useState<Service | null>(null);
  const [isTranslateDialogOpen, setIsTranslateDialogOpen] = useState(false);
  const { toast } = useToast();

  const { data: services, isLoading, error } = useQuery({
    queryKey: ['external-services', getBusinessId(), selectedLanguage],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/business/services`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          business_id: getBusinessId(),
          language: selectedLanguage,
          all: true
        })
      });
      if (!response.ok) throw new Error('Failed to fetch services');
      return response.json() as Promise<ServicesResponse>;
    },
  });

  // Get business info from localStorage
  const getBusinessInfo = () => {
    const businessName = localStorage.getItem('businessName') || 'Elite Wellness Spa';
    const businessId = getBusinessId();
    return [
      { business_id: businessId, name: businessName, status: "active" }
    ];
  };

  const businesses = getBusinessInfo();

  // Delete service mutation
  const deleteServiceMutation = useMutation({
    mutationFn: async (serviceId: number) => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/business/services`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ service_id: serviceId })
      });
      if (!response.ok) throw new Error('Failed to delete service');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['external-services'] });
      toast({
        title: "Success",
        description: "Service deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete service: " + error.message,
        variant: "destructive",
      });
    },
  });

  // Upsert service mutation (for both add and edit)
  const upsertServiceMutation = useMutation({
    mutationFn: async (serviceData: any) => {
      // Log the payload for debugging
      console.log('Sending service data:', serviceData);
      
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/business/services/upsert`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(serviceData)
      });
      if (!response.ok) throw new Error('Failed to save service');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['external-services'] });
      setIsAddDialogOpen(false);
      setIsEditDialogOpen(false);
      setEditingService(null);
      toast({
        title: "Success",
        description: "Service saved successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save service: " + error.message,
        variant: "destructive",
      });
    },
  });

  const handleDeleteService = (serviceId: number) => {
    deleteServiceMutation.mutate(serviceId);
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    setIsEditDialogOpen(true);
  };

  const handleAddService = () => {
    setEditingService(null);
    setIsAddDialogOpen(true);
  };

  const handleTranslateService = (service: Service) => {
    setTranslateService(service);
    setIsTranslateDialogOpen(true);
  };

  const filteredServices = services?.services?.filter((service: Service) => {
    const name = service.translated_name || service.name;
    const description = service.translated_description || service.description || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           description.toLowerCase().includes(searchTerm.toLowerCase());
  }) || [];

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading services...</div>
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
              Error loading services: {error.message}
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
            <Users className="w-8 h-8" />
            Service Management
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage services, pricing, and translations for your business
          </p>
        </div>
        <Button onClick={handleAddService} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Service
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <CardDescription>Filter services by business, language, and search terms</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 items-center flex-wrap">
            <div className="flex-1">
              <Input
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Select value={getBusinessId().toString()} disabled>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Your business" />
              </SelectTrigger>
              <SelectContent>
                {businesses?.map((business: any) => (
                  <SelectItem key={business.business_id} value={business.business_id.toString()}>
                    {business.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">🇺🇸 EN</SelectItem>
                <SelectItem value="ar">🇸🇦 AR</SelectItem>
                <SelectItem value="fr">🇫🇷 FR</SelectItem>
                <SelectItem value="zh">🇨🇳 ZH</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Services Table */}
      <Card>
        <CardHeader>
          <CardTitle>Services</CardTitle>
          <CardDescription>
            {filteredServices.length} service{filteredServices.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Service Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Buffer Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredServices.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No services found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredServices.map((service: Service) => (
                    <TableRow key={service.service_id}>
                      <TableCell className="font-medium">
                        <div>
                          <div>{service.translated_name || service.name}</div>
                          {service.translated_name && (
                            <div className="text-sm text-muted-foreground">
                              Original: {service.name}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <div className="truncate" title={service.translated_description || service.description}>
                          {service.translated_description || service.description}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{service.duration_minutes}m</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          <span>${service.price}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div>Before: {service.buffer_before_minutes}m</div>
                          <div>After: {service.buffer_after_minutes}m</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={service.is_active !== false ? "default" : "secondary"}>
                          {service.is_active !== false ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <Button variant="ghost" size="sm" onClick={() => handleTranslateService(service)} title="Translate Service">
                            <Languages className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleEditService(service)} title="Edit Service">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" title="Delete Service">
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Service</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{service.name}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDeleteService(service.service_id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Service Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Services</p>
                <p className="text-2xl font-bold">{services?.services?.length || 0}</p>
              </div>
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Services</p>
                <p className="text-2xl font-bold">
                  {services?.services?.length || 0}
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
                <p className="text-sm font-medium text-muted-foreground">Avg Duration</p>
                <p className="text-2xl font-bold">
                  {services?.services?.length ? Math.round(services.services.reduce((acc: number, s: Service) => acc + s.duration_minutes, 0) / services.services.length) : 0}m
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
                <p className="text-sm font-medium text-muted-foreground">Avg Price</p>
                <p className="text-2xl font-bold">
                  ${services?.services?.length ? Math.round(services.services.reduce((acc: number, s: Service) => acc + s.price, 0) / services.services.length) : 0}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Add Service Dialog */}
      <ServiceDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        service={null}
        businessId={getBusinessId()}
        onSave={(serviceData) => upsertServiceMutation.mutate(serviceData)}
        isLoading={upsertServiceMutation.isPending}
      />

      {/* Edit Service Dialog */}
      <ServiceDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        service={editingService}
        businessId={getBusinessId()}
        onSave={(serviceData) => upsertServiceMutation.mutate(serviceData)}
        isLoading={upsertServiceMutation.isPending}
      />

      {/* Translate Service Dialog */}
      <TranslateDialog
        open={isTranslateDialogOpen}
        onOpenChange={setIsTranslateDialogOpen}
        service={translateService}
        businessId={getBusinessId()}
      />
    </div>
  );
}

// Service Dialog Component
interface ServiceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
  businessId: number;
  onSave: (serviceData: Partial<Service>) => void;
  isLoading: boolean;
}

function ServiceDialog({ open, onOpenChange, service, businessId, onSave, isLoading }: ServiceDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration_minutes: 30,
    price: 0,
    buffer_before_minutes: 5,
    buffer_after_minutes: 5,
    is_active: true,
  });

  // Update form data when service changes
  React.useEffect(() => {
    if (service) {
      setFormData({
        name: service.name || '',
        description: service.description || '',
        duration_minutes: service.duration_minutes || 30,
        price: service.price || 0,
        buffer_before_minutes: service.buffer_before_minutes || 5,
        buffer_after_minutes: service.buffer_after_minutes || 5,
        is_active: service.is_active !== undefined ? service.is_active : true,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        duration_minutes: 30,
        price: 0,
        buffer_before_minutes: 5,
        buffer_after_minutes: 5,
        is_active: true,
      });
    }
  }, [service]);

  const handleSave = () => {
    const serviceData: any = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      duration_minutes: Number(formData.duration_minutes),
      price: parseFloat(formData.price.toString()) || 0,
      buffer_before_minutes: Number(formData.buffer_before_minutes),
      buffer_after_minutes: Number(formData.buffer_after_minutes),
      is_active: Boolean(formData.is_active),
      business_id: Number(businessId),
    };
    
    // For updates, include service_id. For new services, omit it.
    if (service && service.service_id) {
      serviceData.service_id = Number(service.service_id);
    }
    
    onSave(serviceData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{service ? 'Edit Service' : 'Add New Service'}</DialogTitle>
          <DialogDescription>
            {service ? 'Update the service details below.' : 'Create a new service for your business.'}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="col-span-3"
              placeholder="Service name"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="description" className="text-right">
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="col-span-3"
              placeholder="Service description"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="duration" className="text-right">
              Duration (min)
            </Label>
            <Input
              id="duration"
              type="number"
              value={formData.duration_minutes}
              onChange={(e) => setFormData({ ...formData, duration_minutes: Number(e.target.value) || 0 })}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="price" className="text-right">
              Price ($)
            </Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="buffer_before" className="text-right">
              Buffer Before (min)
            </Label>
            <Input
              id="buffer_before"
              type="number"
              value={formData.buffer_before_minutes}
              onChange={(e) => setFormData({ ...formData, buffer_before_minutes: Number(e.target.value) || 0 })}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="buffer_after" className="text-right">
              Buffer After (min)
            </Label>
            <Input
              id="buffer_after"
              type="number"
              value={formData.buffer_after_minutes}
              onChange={(e) => setFormData({ ...formData, buffer_after_minutes: Number(e.target.value) || 0 })}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="is_active" className="text-right">
              Active
            </Label>
            <div className="col-span-3 flex items-center space-x-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active" className="text-sm text-muted-foreground">
                {formData.is_active ? 'Service is active and bookable' : 'Service is inactive and hidden'}
              </Label>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading || !formData.name.trim()}>
            {isLoading ? 'Saving...' : service ? 'Update Service' : 'Create Service'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Translate Dialog Component
interface TranslateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service: Service | null;
  businessId: number;
}

const TranslateDialog = ({ open, onOpenChange, service, businessId }: TranslateDialogProps) => {
  const [targetLanguage, setTargetLanguage] = useState('ar');
  const [translatedName, setTranslatedName] = useState('');
  const [translatedDescription, setTranslatedDescription] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const { toast } = useToast();

  const translateMutation = useMutation({
    mutationFn: async (data: { service_id: number; language: string; translated_name: string; translated_description: string }) => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/business/services/translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to save translation');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['external-services'] });
      toast({
        title: "Success",
        description: "Translation saved successfully",
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save translation: " + error.message,
        variant: "destructive",
      });
    },
  });

  const handleTranslate = async () => {
    if (!service) return;
    
    setIsTranslating(true);
    try {
      // Auto-translate using a simple API call or use existing translations
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/business/services/auto-translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          service_id: service.service_id,
          target_language: targetLanguage,
          name: service.name,
          description: service.description
        })
      });
      
      if (response.ok) {
        const result = await response.json();
        setTranslatedName(result.translated_name || '');
        setTranslatedDescription(result.translated_description || '');
      }
    } catch (error) {
      console.error('Auto-translate failed:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSaveTranslation = () => {
    if (!service) return;
    
    translateMutation.mutate({
      service_id: service.service_id,
      language: targetLanguage,
      translated_name: translatedName,
      translated_description: translatedDescription
    });
  };

  // Reset form when service changes
  React.useEffect(() => {
    if (service) {
      setTranslatedName('');
      setTranslatedDescription('');
      setTargetLanguage('ar');
    }
  }, [service]);

  if (!service) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Translate Service: {service.name}</DialogTitle>
          <DialogDescription>
            Translate this service to different languages for better customer experience.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="target_language" className="text-right">
              Target Language
            </Label>
            <Select value={targetLanguage} onValueChange={setTargetLanguage}>
              <SelectTrigger className="col-span-3">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ar">🇸🇦 Arabic</SelectItem>
                <SelectItem value="fr">🇫🇷 French</SelectItem>
                <SelectItem value="zh">🇨🇳 Chinese</SelectItem>
                <SelectItem value="es">🇪🇸 Spanish</SelectItem>
                <SelectItem value="de">🇩🇪 German</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="border-t pt-4">
            <div className="mb-4">
              <Label className="text-sm font-medium">Original Name:</Label>
              <p className="text-sm text-muted-foreground mt-1">{service.name}</p>
            </div>
            <div className="mb-4">
              <Label className="text-sm font-medium">Original Description:</Label>
              <p className="text-sm text-muted-foreground mt-1">{service.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="translated_name" className="text-right">
              Translated Name
            </Label>
            <Input
              id="translated_name"
              value={translatedName}
              onChange={(e) => setTranslatedName(e.target.value)}
              className="col-span-3"
              placeholder="Enter translated name"
            />
          </div>
          
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="translated_description" className="text-right">
              Translated Description
            </Label>
            <Textarea
              id="translated_description"
              value={translatedDescription}
              onChange={(e) => setTranslatedDescription(e.target.value)}
              className="col-span-3"
              placeholder="Enter translated description"
            />
          </div>

          <div className="flex justify-center">
            <Button 
              variant="outline" 
              onClick={handleTranslate}
              disabled={isTranslating}
            >
              {isTranslating ? 'Auto-translating...' : 'Auto-Translate'}
            </Button>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleSaveTranslation} 
            disabled={translateMutation.isPending || !translatedName.trim()}
          >
            {translateMutation.isPending ? 'Saving...' : 'Save Translation'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};