import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Users, Edit, Trash2, Phone, Eye, X, MessageSquare, PhoneCall } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { getBusinessId } from "@/lib/auth";
import { format } from "date-fns";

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

interface ConversationMessage {
  call_conversation_id?: number;
  call_sid?: string;
  content: string;
  created_at?: string;
  function_call?: any;
  name?: string;
  role: string;
  updated_at?: string;
}

const customerFormSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  customer_phone: z.string().min(1, "Phone number is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  language: z.string().min(1, "Language is required"),
  notes: z.string().optional(),
  is_active: z.boolean().default(true),
});

type CustomerFormData = z.infer<typeof customerFormSchema>;

export default function CustomersPage() {
  const businessId = getBusinessId();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCalls, setViewingCalls] = useState<Customer | null>(null);
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null);
  const [isConversationOpen, setIsConversationOpen] = useState(false);

  // Fetch customers
  const { data: customers = [], isLoading: isLoadingCustomers } = useQuery({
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
      
      if (!response.ok) {
        console.error('Customers API error:', response.status);
        throw new Error('Failed to fetch customers');
      }
      
      const data = await response.json();
      return Array.isArray(data) ? data : data.customers || [];
    },
    enabled: !!businessId,
  });

  // Fetch customer calls
  const { data: customerCalls = [], isLoading: isLoadingCalls } = useQuery({
    queryKey: ['/api/call-meta/customer', viewingCalls?.customer_id],
    queryFn: async () => {
      if (!businessId || !viewingCalls) return [];
      
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/call-meta/list`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ 
          business_id: parseInt(businessId),
          customer_id: viewingCalls.customer_id
        }),
      });
      
      if (!response.ok) {
        console.error('Customer calls API error:', response.status);
        throw new Error('Failed to fetch customer calls');
      }
      
      const data = await response.json();
      return Array.isArray(data) ? data : data.calls || [];
    },
    enabled: !!businessId && !!viewingCalls,
  });

  // Fetch conversation
  const { data: conversation = [] } = useQuery({
    queryKey: ['/api/call-meta/conversation', selectedCall?.call_sid],
    queryFn: async () => {
      if (!selectedCall?.call_sid) return [];
      
      console.log('Fetching conversation for call_sid:', selectedCall.call_sid);
      
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/call-meta/conversation`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ call_sid: selectedCall.call_sid }),
      });
      
      if (!response.ok) {
        console.error('Conversation API error:', response.status);
        throw new Error('Failed to fetch conversation');
      }
      
      const data = await response.json();
      console.log('Conversation data:', data);
      return Array.isArray(data) ? data : data.conversation || [];
    },
    enabled: !!selectedCall?.call_sid && isConversationOpen,
  });

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      customer_phone: "",
      email: "",
      language: "en",
      notes: "",
      is_active: true,
    },
  });

  const createCustomerMutation = useMutation({
    mutationFn: async (data: CustomerFormData) => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/customers/create`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ 
          business_id: parseInt(businessId),
          ...data 
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to create customer');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/customers/list'] });
      setIsFormOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Customer created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateCustomerMutation = useMutation({
    mutationFn: async (data: CustomerFormData) => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/customers/update`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ 
          customer_id: editingCustomer?.customer_id,
          business_id: parseInt(businessId),
          ...data 
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update customer');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/customers/list'] });
      setIsFormOpen(false);
      setEditingCustomer(null);
      form.reset();
      toast({
        title: "Success",
        description: "Customer updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteCustomerMutation = useMutation({
    mutationFn: async (customerId: number) => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/customers/delete`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({ 
          customer_id: customerId,
          business_id: parseInt(businessId)
        }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete customer');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/customers/list'] });
      toast({
        title: "Success",
        description: "Customer deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: CustomerFormData) => {
    if (editingCustomer) {
      updateCustomerMutation.mutate(data);
    } else {
      createCustomerMutation.mutate(data);
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    form.reset({
      first_name: customer.first_name,
      last_name: customer.last_name,
      customer_phone: customer.customer_phone,
      email: customer.email || "",
      language: customer.language,
      notes: customer.notes || "",
      is_active: customer.is_active,
    });
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setEditingCustomer(null);
    form.reset();
    setIsFormOpen(true);
  };

  const handleViewCalls = (customer: Customer) => {
    setViewingCalls(customer);
  };

  const handleCallClick = (call: CallRecord) => {
    setSelectedCall(call);
    setIsConversationOpen(true);
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString || dateString === null) return 'N/A';
    try {
      return format(new Date(dateString), 'MMM d, yyyy h:mm a');
    } catch {
      return dateString;
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds || seconds === null) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDirectionBadge = (direction: string) => {
    return (
      <Badge variant={direction === 'inbound' ? 'default' : 'secondary'}>
        {direction === 'inbound' ? 'Inbound' : 'Outbound'}
      </Badge>
    );
  };

  const getChannelBadge = (channel: string) => {
    return (
      <Badge variant="outline" className="flex items-center gap-1">
        {channel === 'phone' ? <Phone className="w-3 h-3" /> : <MessageSquare className="w-3 h-3" />}
        {channel.toUpperCase()}
      </Badge>
    );
  };

  if (isLoadingCustomers) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 md:p-6 space-y-4 md:space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Users className="w-6 h-6 md:w-8 md:h-8" />
            Customer Management
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage customer information, contact details, and call history
          </p>
        </div>
        <Button onClick={handleAdd} className="flex items-center gap-2" size="sm">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add New Customer</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Customer Directory
            <Badge variant="outline" className="ml-2">
              {customers.length} customers
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {customers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No customers found</h3>
              <p className="text-sm">Create your first customer to get started.</p>
            </div>
          ) : (
            <ScrollArea className="h-[400px] md:h-[600px]">
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>First Name</TableHead>
                      <TableHead>Last Name</TableHead>
                      <TableHead>Phone Number</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Language</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((customer: Customer) => (
                    <TableRow key={customer.customer_id} className="cursor-pointer hover:bg-muted/50">
                      <TableCell className="font-medium">{customer.first_name}</TableCell>
                      <TableCell>{customer.last_name}</TableCell>
                      <TableCell>{customer.customer_phone || 'N/A'}</TableCell>
                      <TableCell>{customer.email || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{customer.language?.toUpperCase() || 'EN'}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={customer.is_active ? "default" : "secondary"}>
                          {customer.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs truncate">{customer.notes || 'No notes'}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewCalls(customer)}
                            title="View Calls"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(customer)}
                            title="Edit Customer"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:text-red-700"
                                title="Delete Customer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Customer</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete {customer.first_name} {customer.last_name}? 
                                  This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteCustomerMutation.mutate(customer.customer_id)}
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
                  ))}
                </TableBody>
              </Table>
              </div>
              
              {/* Mobile Card View */}
              <div className="md:hidden space-y-3">
                {customers.map((customer: Customer) => (
                  <Card key={customer.customer_id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <div className="font-semibold text-lg">
                            {customer.first_name} {customer.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {customer.customer_phone || 'No phone'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={customer.is_active ? "default" : "secondary"} className="text-xs">
                            {customer.is_active ? "Active" : "Inactive"}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {customer.language?.toUpperCase() || 'EN'}
                          </Badge>
                        </div>
                      </div>
                      
                      {customer.email && (
                        <div className="text-sm text-muted-foreground mb-2">
                          {customer.email}
                        </div>
                      )}
                      
                      {customer.notes && (
                        <div className="text-sm mb-3 p-2 bg-muted rounded text-muted-foreground">
                          {customer.notes}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 pt-2 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewCalls(customer)}
                          className="flex-1"
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          View Calls
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(customer)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Customer</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete {customer.first_name} {customer.last_name}? 
                                This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => deleteCustomerMutation.mutate(customer.customer_id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>

      {/* Customer Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCustomer ? 'Edit Customer' : 'Add New Customer'}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="first_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter first name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="last_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter last name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customer_phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter phone number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter email address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="language"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Preferred Language</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="en">English</SelectItem>
                        <SelectItem value="ar">Arabic</SelectItem>
                        <SelectItem value="fr">French</SelectItem>
                        <SelectItem value="es">Spanish</SelectItem>
                        <SelectItem value="zh">Chinese</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Enter customer notes..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={(value) => field.onChange(value === 'true')} defaultValue={field.value.toString()}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="true">Active</SelectItem>
                        <SelectItem value="false">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createCustomerMutation.isPending || updateCustomerMutation.isPending}
                  className="flex-1"
                >
                  {editingCustomer ? 'Update' : 'Create'} Customer
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Customer Calls Dialog */}
      <Dialog open={!!viewingCalls} onOpenChange={() => setViewingCalls(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PhoneCall className="w-5 h-5" />
              Call History - {viewingCalls?.first_name} {viewingCalls?.last_name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {isLoadingCalls ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading calls...</p>
              </div>
            ) : customerCalls.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <PhoneCall className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">No calls found</h3>
                <p className="text-sm">No call records available for this customer.</p>
              </div>
            ) : (
              <ScrollArea className="h-[400px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Start Time</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Channel</TableHead>
                      <TableHead>Direction</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customerCalls.map((call: CallRecord) => (
                      <TableRow 
                        key={call.call_sid}
                        className="cursor-pointer hover:bg-muted/50"
                        onClick={() => handleCallClick(call)}
                      >
                        <TableCell>
                          {call.call_start ? formatDateTime(call.call_start) : formatDateTime(call.created_at)}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {formatDuration(call.call_duration)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {getChannelBadge(call.communication_channel)}
                        </TableCell>
                        <TableCell>
                          {getDirectionBadge(call.direction)}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCallClick(call);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Conversation Dialog */}
      <Dialog open={isConversationOpen} onOpenChange={setIsConversationOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Call Conversation
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsConversationOpen(false)}
                className="ml-auto"
              >
                <X className="w-4 h-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          {selectedCall && (
            <div className="space-y-4">
              {/* Call Details */}
              <Card>
                <CardContent className="pt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Customer:</strong> {selectedCall.customer_name?.trim() || 'Unknown Customer'}
                    </div>
                    <div>
                      <strong>Phone:</strong> {selectedCall.customer_phone || 'N/A'}
                    </div>
                    <div>
                      <strong>Duration:</strong> {formatDuration(selectedCall.call_duration)}
                    </div>
                    <div>
                      <strong>Start:</strong> {selectedCall.call_start ? formatDateTime(selectedCall.call_start) : formatDateTime(selectedCall.created_at || null)}
                    </div>
                    <div>
                      <strong>End:</strong> {selectedCall.call_end ? formatDateTime(selectedCall.call_end) : formatDateTime(selectedCall.updated_at || null)}
                    </div>
                    <div>
                      <strong>Channel:</strong> {selectedCall.communication_channel}
                    </div>
                    <div>
                      <strong>Direction:</strong> {getDirectionBadge(selectedCall.direction)}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Conversation */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Conversation Transcript</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    {!conversation || conversation.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        <MessageSquare className="w-8 h-8 mx-auto mb-4 opacity-50" />
                        <p className="text-sm">No conversation transcript available for this call.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {conversation.map((message: ConversationMessage, index: number) => (
                          <div key={message.call_conversation_id || index} className="border-l-2 border-muted pl-4 py-2">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={message.role?.toLowerCase() === 'user' ? 'default' : 'secondary'}>
                                {message.role === 'user' ? 'Customer' : message.role === 'assistant' ? 'Assistant' : message.role || 'Unknown'}
                              </Badge>
                              {message.created_at && (
                                <span className="text-xs text-muted-foreground">
                                  {formatDateTime(message.created_at)}
                                </span>
                              )}
                            </div>
                            <p className="text-sm leading-relaxed">
                              {message.content || 'No message content'}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}