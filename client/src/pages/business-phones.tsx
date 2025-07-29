import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Phone, Star } from "lucide-react";

interface BusinessPhone {
  business_phone_id: number;
  business_id: number;
  business_phone: string;
  is_primary: boolean;
  created_at: string;
}

export default function BusinessPhonesPage() {
  const [selectedBusiness, setSelectedBusiness] = useState(1);

  const { data: businessPhones, isLoading, error } = useQuery({
    queryKey: ['/api/business-phones', { businessId: selectedBusiness }],
    queryFn: async () => {
      const response = await fetch(`http://localhost:8000/api/business-phones?businessId=${selectedBusiness}`);
      if (!response.ok) throw new Error('Failed to fetch business phones');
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

  const formatPhoneNumber = (phone: string) => {
    // Basic US phone number formatting
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11 && cleaned.startsWith('1')) {
      const number = cleaned.substring(1);
      return `+1 (${number.substring(0, 3)}) ${number.substring(3, 6)}-${number.substring(6)}`;
    } else if (cleaned.length === 10) {
      return `+1 (${cleaned.substring(0, 3)}) ${cleaned.substring(3, 6)}-${cleaned.substring(6)}`;
    }
    return phone; // Return original if formatting fails
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading business phones...</div>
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
              Error loading business phones: {error.message}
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
            <Phone className="w-8 h-8" />
            Business Phone Numbers
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage phone numbers and contact information for your business
          </p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Phone Number
        </Button>
      </div>

      {/* Business Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Business Selection</CardTitle>
          <CardDescription>Select a business to view and manage its phone numbers</CardDescription>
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

      {/* Phone Numbers Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="w-5 h-5" />
            Phone Numbers
          </CardTitle>
          <CardDescription>
            {businessPhones?.data?.length || 0} phone number{(businessPhones?.data?.length || 0) !== 1 ? 's' : ''} configured
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Phone Number</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Added</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(!businessPhones?.data || businessPhones.data.length === 0) ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No phone numbers configured for this business
                    </TableCell>
                  </TableRow>
                ) : (
                  businessPhones.data.map((phone: BusinessPhone) => (
                    <TableRow key={phone.business_phone_id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Phone className="w-4 h-4" />
                          <span className="font-mono">
                            {formatPhoneNumber(phone.business_phone)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {phone.is_primary && <Star className="w-4 h-4 text-yellow-500" />}
                          <Badge variant={phone.is_primary ? "default" : "secondary"}>
                            {phone.is_primary ? "Primary" : "Secondary"}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100">
                          Active
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(phone.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-1 justify-end">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="text-red-600 hover:text-red-700"
                            disabled={phone.is_primary}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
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

      {/* Phone Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Numbers</p>
                <p className="text-2xl font-bold">{businessPhones?.data?.length || 0}</p>
              </div>
              <Phone className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Primary Number</p>
                <p className="text-lg font-bold">
                  {businessPhones?.data?.find((p: BusinessPhone) => p.is_primary) ? "Set" : "None"}
                </p>
              </div>
              <Star className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Secondary Numbers</p>
                <p className="text-2xl font-bold">
                  {businessPhones?.data?.filter((p: BusinessPhone) => !p.is_primary).length || 0}
                </p>
              </div>
              <Badge className="w-8 h-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Primary Phone Display */}
      {businessPhones?.data?.find((p: BusinessPhone) => p.is_primary) && (
        <Card className="border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
              <Star className="w-5 h-5" />
              Primary Contact Number
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-3xl font-bold font-mono text-yellow-900 dark:text-yellow-100">
                {formatPhoneNumber(businessPhones.data.find((p: BusinessPhone) => p.is_primary)!.business_phone)}
              </p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-2">
                This is the main phone number customers will see for appointments
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}