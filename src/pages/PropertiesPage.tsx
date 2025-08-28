
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataCard } from "@/components/ui/DataCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { PropertyCard } from "@/components/dashboard/PropertyCard";
import { useToast } from "@/components/ui/use-toast";
import { 
  Building, 
  ChevronRight, 
  Filter, 
  Plus, 
  Search, 
  Users 
} from "lucide-react";
import { Input } from "@/components/ui/input";

// Mock property data (reused from Index.tsx)
const properties = [
  {
    id: "prop1",
    name: "Al Rajhi Villa",
    location: "Al Olaya, Riyadh",
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1074&q=80",
    owner: "Abdullah Mirza",
    monthly_income: 38000,
    occupancy: 92,
    channels: ["airbnb", "booking", "expedia"],
  },
  {
    id: "prop2",
    name: "Downtown Apartment",
    location: "King Fahd Road, Riyadh",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1170&q=80",
    owner: "Sarah Johnson",
    monthly_income: 24500,
    occupancy: 88,
    channels: ["airbnb", "booking", "direct"],
  },
  {
    id: "prop3",
    name: "Al Olaya Studio",
    location: "Al Olaya, Riyadh",
    image: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=765&q=80",
    owner: "Robert Williams",
    monthly_income: 18900,
    occupancy: 79,
    channels: ["airbnb", "vrbo"],
  },
  {
    id: "prop4",
    name: "King Abdullah Villa",
    location: "Al Malqa, Riyadh",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1170&q=80",
    owner: "Jennifer Davis",
    monthly_income: 45100,
    occupancy: 95,
    channels: ["airbnb", "vrbo", "direct"],
  },
  {
    id: "prop5",
    name: "Executive Suite",
    location: "Hittin, Riyadh",
    image: "https://images.unsplash.com/photo-1596194210643-1290b1a6aec1?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=687&q=80",
    owner: "Michael Brown",
    monthly_income: 22800,
    occupancy: 82,
    channels: ["airbnb", "booking"],
  },
  {
    id: "prop6",
    name: "Al Wadi Penthouse",
    location: "Al Wadi, Riyadh",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1170&q=80",
    owner: "David Miller",
    monthly_income: 32200,
    occupancy: 90,
    channels: ["airbnb", "vrbo"],
  },
];

const PropertiesPage = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredProperties, setFilteredProperties] = useState(properties);
  
  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    
    return () => clearTimeout(timer);
  }, []);
  
  useEffect(() => {
    // Filter properties based on search term
    if (searchTerm) {
      setFilteredProperties(properties.filter(property => 
        property.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        property.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.owner.toLowerCase().includes(searchTerm.toLowerCase())
      ));
    } else {
      setFilteredProperties(properties);
    }
  }, [searchTerm]);
  
  const handlePropertyClick = (propertyId: string) => {
    toast({
      title: "Property Selected",
      description: `Property ID: ${propertyId}`,
      duration: 3000,
    });
  };

  const handleAddProperty = () => {
    toast({
      title: "Add Property",
      description: "This feature is coming soon!",
      duration: 3000,
    });
  };
  
  // Calculate metrics
  const metrics = {
    totalProperties: properties.length,
    totalOwners: new Set(properties.map(p => p.owner)).size,
    avgOccupancy: Math.round(properties.reduce((sum, p) => sum + p.occupancy, 0) / properties.length),
    totalIncome: properties.reduce((sum, p) => sum + p.monthly_income, 0),
  };
  
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[calc(100vh-150px)]">
          <div className="space-y-4 text-center">
            <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="text-muted-foreground animate-pulse">Loading properties data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pt-2">
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Properties</h1>
          <div className="flex flex-col xs:flex-row gap-2 sm:space-x-2">
            <Button variant="outline" size="sm" className="h-9 w-full xs:w-auto">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button size="sm" className="h-9 w-full xs:w-auto" onClick={handleAddProperty}>
              <Plus className="h-4 w-4 mr-2" />
              Add Property
            </Button>
          </div>
        </div>
        
        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <DataCard
            title="Total Properties"
            value={metrics.totalProperties}
            icon={<Building className="h-4 w-4" />}
          />
          <DataCard
            title="Property Owners"
            value={metrics.totalOwners}
            icon={<Users className="h-4 w-4" />}
          />
          <DataCard
            title="Average Occupancy"
            value={`${metrics.avgOccupancy}%`}
            trend={{ value: 8, isPositive: true }}
          />
          <DataCard
            title="Monthly Revenue"
            value={`${metrics.totalIncome.toLocaleString()} SAR`}
            trend={{ value: 12, isPositive: true }}
          />
        </div>
        
        {/* Properties Grid with Search */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
            <Tabs defaultValue="all" className="w-full max-w-[400px]">
              <TabsList>
                <TabsTrigger value="all">All Properties</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="maintenance">Maintenance</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search properties..."
                className="pl-8 w-full sm:w-[250px] h-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {filteredProperties.length > 0 ? (
              filteredProperties.map((property, index) => (
                <div key={property.id} className="slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                  <PropertyCard property={property} onClick={handlePropertyClick} />
                </div>
              ))
            ) : (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                <Building className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-medium mb-1">No properties found</h3>
                <p>Try adjusting your search or filters</p>
              </div>
            )}
          </div>
          
          {filteredProperties.length > 0 && (
            <div className="mt-6 flex justify-center">
              <Button variant="ghost" className="text-muted-foreground w-full sm:w-auto">
                View All Properties
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PropertiesPage;
