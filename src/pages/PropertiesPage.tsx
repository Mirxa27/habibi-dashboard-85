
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
import PropertyService from "@/api/properties/propertyService";

type PropertyRow = {
  id: string;
  name: string;
  location: string;
  image: string;
  owner: string;
  monthly_income: number;
  occupancy: number;
  channels: string[];
};

const PropertiesPage = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  const [filteredProperties, setFilteredProperties] = useState<PropertyRow[]>([]);
  
  useEffect(() => {
    const load = async () => {
      try {
        const data = await PropertyService.getProperties();
        const rows: PropertyRow[] = data.map((p) => ({
          id: p.id,
          name: p.name,
          location: `${p.city}, ${p.country}`,
          image: p.main_image || (p.images && p.images[0]) || 
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
          owner: p.owner_id.substring(0, 6),
          monthly_income: 0,
          occupancy: 0,
          channels: Object.keys(p.external_ids || {}),
        }));
        setProperties(rows);
        setFilteredProperties(rows);
      } finally {
        setIsLoading(false);
      }
    };
    load();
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
        <div className="flex items-center justify-between mb-6 pt-2">
          <h1 className="text-2xl font-semibold tracking-tight">Properties</h1>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" className="h-9">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Button size="sm" className="h-9" onClick={handleAddProperty}>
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
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.length > 0 ? (
              filteredProperties.map((property, index) => (
                <div key={property.id} className="slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                  <PropertyCard property={property} onClick={handlePropertyClick} />
                </div>
              ))
            ) : (
              <div className="col-span-3 py-12 text-center text-muted-foreground">
                <Building className="h-12 w-12 mx-auto mb-4 opacity-20" />
                <h3 className="text-lg font-medium mb-1">No properties found</h3>
                <p>Try adjusting your search or filters</p>
              </div>
            )}
          </div>
          
          {filteredProperties.length > 0 && (
            <div className="mt-4 flex justify-center">
              <Button variant="ghost" className="text-muted-foreground">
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
