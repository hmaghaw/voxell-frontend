import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Phone, Plus, Trash2, Edit, PhoneCall } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { BusinessPhone } from "@shared/schema";

export default function BusinessPhonesPage() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingPhone, setEditingPhone] = useState<BusinessPhone | null>(null);
  const [newPhoneNumber, setNewPhoneNumber] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const { toast } = useToast();

  // Get business_id from localStorage (set during login)
  const businessId = localStorage.getItem('businessId') || '1';
  const adminId = localStorage.getItem('adminId') || '';

  // Fetch business phones
  const { data: businessPhones, isLoading } = useQuery({
    queryKey: ['business-phones', businessId],
    queryFn: async () => {
      const response = await fetch(`/api/business/${businessId}/phones`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch business phones');
      return response.json() as Promise<BusinessPhone[]>;
    },
  });

  // Fetch admin profile
  const { data: adminProfile } = useQuery({
    queryKey: ['admin-profile', adminId],
    queryFn: async () => {
      const response = await fetch(`/api/admin/${adminId}/profile`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch admin profile');
      const data = await response.json();
      setAdminPhone(data.adminPhone || '');
      return data;
    },
  });

  // Add business phone mutation
  const addPhoneMutation = useMutation({
    mutationFn: async (phoneNumber: string) => {
      const response = await fetch(`/api/business/${businessId}/phones`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ phoneNumber }),
      });
      if (!response.ok) throw new Error('Failed to add phone number');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-phones'] });
      toast({
        title: "Success",
        description: "Business phone number added successfully",
      });
      setIsAddDialogOpen(false);
      setNewPhoneNumber('');
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add phone number: " + error.message,
        variant: "destructive",
      });
    },
  });

  // Update admin phone mutation
  const updateAdminPhoneMutation = useMutation({
    mutationFn: async (phoneNumber: string) => {
      const response = await fetch(`/api/admin/${adminId}/phone`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
        body: JSON.stringify({ adminPhone: phoneNumber }),
      });
      if (!response.ok) throw new Error('Failed to update admin phone');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-profile'] });
      toast({
        title: "Success",
        description: "Admin phone updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update admin phone: " + error.message,
        variant: "destructive",
      });
    },
  });

  // Delete business phone mutation
  const deletePhoneMutation = useMutation({
    mutationFn: async (phoneId: string) => {
      const response = await fetch(`/api/business/phones/${phoneId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('authToken')}`,
        },
      });
      if (!response.ok) throw new Error('Failed to delete phone number');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['business-phones'] });
      toast({
        title: "Success",
        description: "Business phone number removed successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete phone number: " + error.message,
        variant: "destructive",
      });
    },
  });

  const handleAddPhone = () => {
    if (newPhoneNumber.trim()) {
      addPhoneMutation.mutate(newPhoneNumber.trim());
    }
  };

  const handleUpdateAdminPhone = () => {
    updateAdminPhoneMutation.mutate(adminPhone);
  };

  const handleDeletePhone = (phoneId: string) => {
    deletePhoneMutation.mutate(phoneId);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Business Phone Management</h1>
          <p className="text-muted-foreground">
            Manage your business phone numbers and admin contact information
          </p>
        </div>
      </div>

      {/* Admin Phone Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PhoneCall className="h-5 w-5" />
            Admin Phone Number
          </CardTitle>
          <CardDescription>
            Your personal contact number as the business administrator
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="adminPhone">Admin Phone</Label>
              <Input
                id="adminPhone"
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={adminPhone}
                onChange={(e) => setAdminPhone(e.target.value)}
              />
            </div>
            <Button 
              onClick={handleUpdateAdminPhone}
              disabled={updateAdminPhoneMutation.isPending}
            >
              {updateAdminPhoneMutation.isPending ? 'Updating...' : 'Update Phone'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Business Phones Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Business Phone Numbers
              </CardTitle>
              <CardDescription>
                Phone numbers assigned to your business by the system administrator
              </CardDescription>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Phone Number
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Business Phone Number</DialogTitle>
                  <DialogDescription>
                    Add a new phone number for your business operations
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="newPhone">Phone Number</Label>
                    <Input
                      id="newPhone"
                      type="tel"
                      placeholder="+1 (555) 987-6543"
                      value={newPhoneNumber}
                      onChange={(e) => setNewPhoneNumber(e.target.value)}
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleAddPhone}
                      disabled={addPhoneMutation.isPending || !newPhoneNumber.trim()}
                    >
                      {addPhoneMutation.isPending ? 'Adding...' : 'Add Phone'}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">Loading business phones...</div>
            </div>
          ) : businessPhones && businessPhones.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Phone Number</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned Date</TableHead>
                  <TableHead>Assigned By</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {businessPhones.map((phone) => (
                  <TableRow key={phone.id}>
                    <TableCell className="font-medium">{phone.phoneNumber}</TableCell>
                    <TableCell>
                      <Badge variant={phone.isActive ? "default" : "secondary"}>
                        {phone.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(phone.assignedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{phone.assignedBy || 'System Admin'}</TableCell>
                    <TableCell className="text-right">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remove Phone Number</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to remove "{phone.phoneNumber}" from your business? 
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDeletePhone(phone.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Remove
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <Phone className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Business Phones</h3>
              <p className="text-muted-foreground mb-4">
                No phone numbers have been assigned to your business yet.
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add First Phone Number
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}