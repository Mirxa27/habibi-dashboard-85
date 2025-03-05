
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataCard } from "@/components/ui/DataCard";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Building, 
  ChevronRight, 
  DollarSign, 
  Filter, 
  Plus, 
  Search, 
  TrendingUp, 
  Users 
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { CurrencyConverter } from "@/components/CurrencyConverter";

// Mock owner data
const owners = [
  {
    id: "owner1",
    name: "Abdullah Mirza",
    email: "abdullah@example.com",
    properties: 3,
    monthlyRevenue: 83200,
    totalDisbursed: 665600,
    totalBookings: 175,
    joinDate: "2022-03-15",
    status: "active",
    avatar: null
  },
  {
    id: "owner2",
    name: "Sarah Johnson",
    email: "sarah@example.com",
    properties: 2,
    monthlyRevenue: 45500,
    totalDisbursed: 364000,
    totalBookings: 92,
    joinDate: "2022-05-22",
    status: "active",
    avatar: null
  },
  {
    id: "owner3",
    name: "Mohammed Al-Farsi",
    email: "mohammed@example.com",
    properties: 1,
    monthlyRevenue: 24800,
    totalDisbursed: 198400,
    totalBookings: 47,
    joinDate: "2022-08-10",
    status: "active",
    avatar: null
  },
  {
    id: "owner4",
    name: "Fatima Zahra",
    email: "fatima@example.com",
    properties: 4,
    monthlyRevenue: 96000,
    totalDisbursed: 768000,
    totalBookings: 201,
    joinDate: "2022-01-05",
    status: "active",
    avatar: null
  },
  {
    id: "owner5",
    name: "John Smith",
    email: "john@example.com",
    properties: 2,
    monthlyRevenue: 37900,
    totalDisbursed: 303200,
    totalBookings: 78,
    joinDate: "2022-07-18",
    status: "inactive",
    avatar: null
  },
  {
    id: "owner6",
    name: "Leila Hakim",
    email: "leila@example.com",
    properties: 1,
    monthlyRevenue: 18700,
    totalDisbursed: 149600,
    totalBookings: 39,
    joinDate: "2022-11-22",
    status: "pending",
    avatar: null
  },
];

// Helper function to format dates
const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric' 
  };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

// Helper to get status badge
const getStatusBadge = (status: string) => {
  switch (status) {
    case "active":
      return <Badge className="bg-green-500">Active</Badge>;
    case "inactive":
      return <Badge variant="outline">Inactive</Badge>;
    case "pending":
      return <Badge className="bg-yellow-500">Pending</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};

// Get initials from name
const getInitials = (name: string) => {
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

const OwnersPage = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredOwners, setFilteredOwners] = useState(owners);
  
  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    
    return () => clearTimeout(timer);
  }, []);
  
  useEffect(() => {
    // Filter owners based on search term
    if (searchTerm) {
      setFilteredOwners(owners.filter(owner => 
        owner.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        owner.email.toLowerCase().includes(searchTerm.toLowerCase())
      ));
    } else {
      setFilteredOwners(owners);
    }
  }, [searchTerm]);
  
  const handleOwnerClick = (ownerId: string) => {
    toast({
      title: "Owner Selected",
      description: `Owner ID: ${ownerId}`,
      duration: 3000,
    });
  };
  
  const handleAddOwner = () => {
    toast({
      title: "Add Owner",
      description: "This feature is coming soon!",
      duration: 3000,
    });
  };
  
  // Calculate metrics
  const metrics = {
    totalOwners: owners.length,
    activeOwners: owners.filter(o => o.status === "active").length,
    totalProperties: owners.reduce((sum, o) => sum + o.properties, 0),
    totalMonthlyRevenue: owners.reduce((sum, o) => sum + o.monthlyRevenue, 0),
  };
  
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[calc(100vh-150px)]">
          <div className="space-y-4 text-center">
            <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="text-muted-foreground animate-pulse">Loading owners data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="flex items-center justify-between mb-6 pt-2">
          <h1 className="text-2xl font-semibold tracking-tight">Property Owners</h1>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" className="h-9">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button size="sm" className="h-9" onClick={handleAddOwner}>
              <Plus className="h-4 w-4 mr-2" />
              Add Owner
            </Button>
          </div>
        </div>
        
        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <DataCard
            title="Total Owners"
            value={metrics.totalOwners}
            icon={<Users className="h-4 w-4" />}
          />
          <DataCard
            title="Active Owners"
            value={metrics.activeOwners}
            trend={{ value: 10, isPositive: true }}
          />
          <DataCard
            title="Total Properties"
            value={metrics.totalProperties}
            icon={<Building className="h-4 w-4" />}
          />
          <DataCard
            title="Monthly Revenue"
            value={`${metrics.totalMonthlyRevenue.toLocaleString()} SAR`}
            icon={<TrendingUp className="h-4 w-4" />}
            footer={
              <div className="text-xs text-muted-foreground">
                <CurrencyConverter 
                  amount={metrics.totalMonthlyRevenue} 
                  fromCurrency="SAR" 
                  toCurrency="USD" 
                />
              </div>
            }
          />
        </div>
        
        {/* Owners Table */}
        <div className="bg-card rounded-lg border shadow-sm">
          <div className="p-4 flex justify-between items-center">
            <h2 className="text-lg font-medium">Owner Directory</h2>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search owners..."
                className="pl-8 w-[250px] h-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[250px]">Owner</TableHead>
                  <TableHead>Properties</TableHead>
                  <TableHead>Monthly Revenue</TableHead>
                  <TableHead>Total Disbursed</TableHead>
                  <TableHead>Bookings</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOwners.map((owner) => (
                  <TableRow 
                    key={owner.id} 
                    className="hover:bg-muted/50 cursor-pointer"
                    onClick={() => handleOwnerClick(owner.id)}
                  >
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          {owner.avatar ? (
                            <AvatarImage src={owner.avatar} alt={owner.name} />
                          ) : null}
                          <AvatarFallback>{getInitials(owner.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{owner.name}</div>
                          <div className="text-sm text-muted-foreground">{owner.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{owner.properties}</TableCell>
                    <TableCell>
                      <div>
                        {owner.monthlyRevenue.toLocaleString()} SAR
                        <div className="text-xs text-muted-foreground">
                          <CurrencyConverter 
                            amount={owner.monthlyRevenue} 
                            fromCurrency="SAR" 
                            toCurrency="USD" 
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        {owner.totalDisbursed.toLocaleString()} SAR
                        <div className="text-xs text-muted-foreground">
                          <CurrencyConverter 
                            amount={owner.totalDisbursed} 
                            fromCurrency="SAR" 
                            toCurrency="USD" 
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{owner.totalBookings}</TableCell>
                    <TableCell>{formatDate(owner.joinDate)}</TableCell>
                    <TableCell>{getStatusBadge(owner.status)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default OwnersPage;
