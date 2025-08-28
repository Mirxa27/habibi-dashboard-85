
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { FinancialOverview } from "@/components/dashboard/FinancialOverview";
import { ChannelBreakdown } from "@/components/dashboard/ChannelBreakdown";
import { PropertyCard } from "@/components/dashboard/PropertyCard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ChevronRight, Filter } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

// Mock property data
const properties = [
  {
    id: "prop1",
    name: "Beachfront Villa",
    location: "Miami, Florida",
    image: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1074&q=80",
    owner: "John Smith",
    monthly_income: 9800,
    occupancy: 92,
    channels: ["airbnb", "booking", "expedia"],
  },
  {
    id: "prop2",
    name: "Downtown Apartment",
    location: "New York, NY",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1170&q=80",
    owner: "Sarah Johnson",
    monthly_income: 7400,
    occupancy: 88,
    channels: ["airbnb", "booking", "direct"],
  },
  {
    id: "prop3",
    name: "Mountain Cabin",
    location: "Aspen, Colorado",
    image: "https://images.unsplash.com/photo-1518780664697-55e3ad937233?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=765&q=80",
    owner: "Robert Williams",
    monthly_income: 6900,
    occupancy: 79,
    channels: ["airbnb", "vrbo"],
  },
  {
    id: "prop4",
    name: "Lake House",
    location: "Lake Tahoe, California",
    image: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1170&q=80",
    owner: "Jennifer Davis",
    monthly_income: 5100,
    occupancy: 75,
    channels: ["airbnb", "vrbo", "direct"],
  },
  {
    id: "prop5",
    name: "City Loft",
    location: "Chicago, Illinois",
    image: "https://images.unsplash.com/photo-1596194210643-1290b1a6aec1?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=687&q=80",
    owner: "Michael Brown",
    monthly_income: 4800,
    occupancy: 82,
    channels: ["airbnb", "booking"],
  },
  {
    id: "prop6",
    name: "Seaside Cottage",
    location: "Cape Cod, Massachusetts",
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=1170&q=80",
    owner: "David Miller",
    monthly_income: 4200,
    occupancy: 70,
    channels: ["airbnb", "vrbo"],
  },
];

const Index = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    
    return () => clearTimeout(timer);
  }, []);
  
  const handlePropertyClick = (propertyId: string) => {
    toast({
      title: "Property Selected",
      description: `Property ID: ${propertyId}`,
      duration: 3000,
    });
  };
  
  return (
    <DashboardLayout>
      {isLoading ? (
        <div className="flex items-center justify-center h-[calc(100vh-150px)]">
          <div className="space-y-4 text-center">
            <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="text-muted-foreground animate-pulse">Loading dashboard data...</p>
          </div>
        </div>
      ) : (
        <div className="fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pt-2">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Dashboard Overview</h1>
            <div className="flex flex-col xs:flex-row gap-2 sm:space-x-2">
              <Button variant="outline" size="sm" className="h-9 w-full xs:w-auto">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button size="sm" className="h-9 w-full xs:w-auto">
                View All Properties
              </Button>
            </div>
          </div>
          
          <div className="space-y-6">
            <section className="slide-up">
              <h2 className="text-lg font-medium mb-4">Financial Overview</h2>
              <FinancialOverview />
            </section>
            
            <section className="slide-up">
              <Tabs defaultValue="properties" className="w-full">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <h2 className="text-lg font-medium">Properties & Channels</h2>
                  <TabsList className="w-full sm:w-auto">
                    <TabsTrigger value="properties" className="flex-1 sm:flex-initial">Properties</TabsTrigger>
                    <TabsTrigger value="channels" className="flex-1 sm:flex-initial">Channels</TabsTrigger>
                  </TabsList>
                </div>
                
                <TabsContent value="properties" className="mt-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                    {properties.map((property, index) => (
                      <div key={property.id} className="slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                        <PropertyCard property={property} onClick={handlePropertyClick} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex justify-center">
                    <Button variant="ghost" className="text-muted-foreground w-full sm:w-auto">
                      View All Properties
                      <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </TabsContent>
                
                <TabsContent value="channels" className="mt-0">
                  <ChannelBreakdown />
                </TabsContent>
              </Tabs>
            </section>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Index;
