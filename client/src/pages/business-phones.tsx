import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Phone, Search, Trash2, ShoppingCart, Loader2 } from "lucide-react";
import { getBusinessId } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

// Canadian provinces and territories
const canadianRegions = [
  { code: 'AB', name: 'Alberta' },
  { code: 'BC', name: 'British Columbia' },
  { code: 'MB', name: 'Manitoba' },
  { code: 'NB', name: 'New Brunswick' },
  { code: 'NL', name: 'Newfoundland and Labrador' },
  { code: 'NS', name: 'Nova Scotia' },
  { code: 'NT', name: 'Northwest Territories' },
  { code: 'NU', name: 'Nunavut' },
  { code: 'ON', name: 'Ontario' },
  { code: 'PE', name: 'Prince Edward Island' },
  { code: 'QC', name: 'Quebec' },
  { code: 'SK', name: 'Saskatchewan' },
  { code: 'YT', name: 'Yukon' }
];

interface BusinessPhone {
  business_phone: string;
  friendly_name: string;
  phone_sid?: string;
}

interface AvailableNumber {
  phone_number: string;
  iso_country: string;
  region: string;
  locality: string;
}

export default function BusinessPhones() {
  const [searchFilters, setSearchFilters] = useState({
    region: 'ON',
    area_code: '',
    contains: ''
  });
  const [searchResults, setSearchResults] = useState<AvailableNumber[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  
  const businessId = getBusinessId();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch existing business phone numbers
  const { data: businessPhones, isLoading: phonesLoading } = useQuery({
    queryKey: ['/api/business/phones', businessId],
    queryFn: async () => {
      if (!businessId) throw new Error('Business ID not found');
      
      console.log('Fetching business phones for business_id:', businessId);
      
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/business/phones`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          business_id: parseInt(businessId)
        })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch business phones: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Business phones API response:', data);
      return data.phones || [];
    },
    enabled: !!businessId,
  });

  // Search available numbers mutation
  const searchNumbersMutation = useMutation({
    mutationFn: async (filters: typeof searchFilters) => {
      // Build payload with only non-empty fields
      const payload: any = {};
      
      if (filters.region && filters.region.trim()) {
        payload.region = filters.region.trim().toUpperCase().substring(0, 2); // Ensure 2-char format like "ON"
      }
      
      if (filters.area_code && filters.area_code.trim()) {
        payload.area_code = filters.area_code.trim();
      }
      
      if (filters.contains && filters.contains.trim()) {
        payload.contains = filters.contains.trim();
      }

      console.log('Search payload:', payload);

      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/twilio/available-numbers`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Search API error:', response.status, errorText);
        throw new Error(`Failed to search numbers: ${response.status} - ${errorText}`);
      }
      
      const result = await response.json();
      console.log('Search API response:', result);
      return result;
    },
    onSuccess: (data) => {
      // Handle the API response format: {count: 30, numbers: [...], status: "success"}
      const numbers = data.numbers || [];
      setSearchResults(numbers);
      setShowSearchResults(true);
      toast({
        title: "Search Complete",
        description: `Found ${data.count || 0} available numbers`,
      });
    },
    onError: (error) => {
      toast({
        title: "Search Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Purchase number mutation
  const purchaseNumberMutation = useMutation({
    mutationFn: async ({ phoneNumber, businessName }: { phoneNumber: string; businessName: string }) => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/twilio/purchase-and-configure`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          business_id: parseInt(businessId!),
          phone_number: phoneNumber,
          friendly_name: businessName
        })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to purchase number: ${response.status}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/business/phones', businessId] });
      toast({
        title: "Number Purchased",
        description: "Phone number purchased and configured successfully",
      });
      setShowSearchResults(false);
      setSearchResults([]);
    },
    onError: (error) => {
      toast({
        title: "Purchase Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Delete phone number mutation
  const deletePhoneMutation = useMutation({
    mutationFn: async ({ phoneSid }: { phoneSid: string }) => {
      const response = await fetch(`${import.meta.env.VITE_EXTERNAL_API_BASE_URL || "https://332fcc80fcaf.ngrok-free.app"}/api/twilio/delete-phone`, {
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true'
        },
        body: JSON.stringify({
          business_id: parseInt(businessId!),
          phone_sid: phoneSid
        })
      });
      
      if (!response.ok) {
        throw new Error(`Failed to delete phone: ${response.status}`);
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/business/phones', businessId] });
      toast({
        title: "Phone Deleted",
        description: "Phone number deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Delete Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const handleSearch = () => {
    console.log('Current search filters:', searchFilters);
    if (!searchFilters.region && !searchFilters.area_code && !searchFilters.contains) {
      toast({
        title: "Search Criteria Required",
        description: "Please select at least one search criteria (region, area code, or contains)",
        variant: "destructive"
      });
      return;
    }
    searchNumbersMutation.mutate(searchFilters);
  };

  const handlePurchase = (phoneNumber: string, businessName: string) => {
    purchaseNumberMutation.mutate({ phoneNumber, businessName });
  };

  const handleDelete = (phoneSid: string) => {
    deletePhoneMutation.mutate({ phoneSid });
  };

  const phones = businessPhones || [];

  return (
    <div className="container mx-auto px-4 md:p-6 space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Phone className="w-6 h-6 md:w-8 md:h-8" />
            Business Phone Numbers
          </h1>
          <p className="text-muted-foreground mt-1 md:mt-2 text-sm md:text-base">
            Manage your business phone numbers and search for new ones
          </p>
        </div>
      </div>

      {/* Current Business Phone Numbers */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Phone className="w-5 h-5" />
            Current Business Phone Numbers
          </CardTitle>
        </CardHeader>
        <CardContent>
          {phonesLoading ? (
            <div className="text-center py-8">
              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
              Loading phone numbers...
            </div>
          ) : phones.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No business phone numbers found. Search and purchase a number below.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Business Phone</th>
                    <th className="text-left p-2">Friendly Name</th>
                    <th className="text-left p-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {phones.map((phone: BusinessPhone, index: number) => (
                    <tr key={index} className="border-b">
                      <td className="p-2 font-mono font-medium">{phone.business_phone}</td>
                      <td className="p-2">{phone.friendly_name}</td>
                      <td className="p-2">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={deletePhoneMutation.isPending}
                              className="min-h-[44px] min-w-[80px]"
                            >
                              {deletePhoneMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-1" />
                              ) : (
                                <Trash2 className="w-4 h-4 mr-1" />
                              )}
                              Delete
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Phone Number</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete the phone number <strong>{phone.business_phone}</strong> ({phone.friendly_name})? 
                                This action cannot be undone and may affect your business communications.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => phone.phone_sid && handleDelete(phone.phone_sid)}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Delete Phone Number
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Search Available Phone Numbers
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="region">Region</Label>
              <Select value={searchFilters.region} onValueChange={(value) => setSearchFilters({...searchFilters, region: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select region" />
                </SelectTrigger>
                <SelectContent>
                  {canadianRegions.map((region) => (
                    <SelectItem key={region.code} value={region.code}>
                      {region.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="area_code">Area Code</Label>
              <Input
                id="area_code"
                placeholder="e.g. 416"
                maxLength={3}
                value={searchFilters.area_code}
                onChange={(e) => setSearchFilters({...searchFilters, area_code: e.target.value.replace(/\D/g, '')})}
              />
            </div>
            <div>
              <Label htmlFor="contains">Contains</Label>
              <Input
                id="contains"
                placeholder="e.g. 2222"
                value={searchFilters.contains}
                onChange={(e) => setSearchFilters({...searchFilters, contains: e.target.value.replace(/\D/g, '')})}
              />
            </div>
            <div className="flex items-end">
              <Button 
                onClick={handleSearch}
                disabled={searchNumbersMutation.isPending}
                className="w-full"
              >
                {searchNumbersMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Search className="w-4 h-4 mr-2" />
                )}
                Search
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {showSearchResults && (
        <Card>
          <CardHeader>
            <CardTitle>Available Numbers ({searchResults.length} found)</CardTitle>
          </CardHeader>
          <CardContent>
            {searchResults.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No numbers found matching your criteria
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">Phone Number</th>
                      <th className="text-left p-2">Country</th>
                      <th className="text-left p-2">Region</th>
                      <th className="text-left p-2">Locality</th>
                      <th className="text-left p-2">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {searchResults.map((number, index) => (
                      <tr key={index} className="border-b">
                        <td className="p-2 font-mono font-medium">{number.phone_number}</td>
                        <td className="p-2">{number.iso_country}</td>
                        <td className="p-2">{number.region}</td>
                        <td className="p-2">{number.locality || 'N/A'}</td>
                        <td className="p-2">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="sm"
                                disabled={purchaseNumberMutation.isPending}
                                className="min-h-[44px] min-w-[80px]"
                              >
                                {purchaseNumberMutation.isPending ? (
                                  <Loader2 className="w-4 h-4 animate-spin mr-1" />
                                ) : (
                                  <ShoppingCart className="w-4 h-4 mr-1" />
                                )}
                                Purchase
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Purchase Phone Number</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to purchase the phone number <strong>{number.phone_number}</strong> 
                                  from {number.locality}, {number.region}? This will be added to your business phone numbers.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => handlePurchase(number.phone_number, "Elite Wellness Spa")}
                                >
                                  Purchase Number
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}