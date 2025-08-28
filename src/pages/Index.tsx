
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { FinancialOverview } from "@/components/dashboard/FinancialOverview";
import { ChannelBreakdown } from "@/components/dashboard/ChannelBreakdown";
import { PropertyCard } from "@/components/dashboard/PropertyCard";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ChevronRight, Filter } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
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

const Index = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [properties, setProperties] = useState<PropertyRow[]>([]);
  
  useEffect(() => {
    const load = async () => {
      try {
        const data = await PropertyService.getFeaturedProperties(6);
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
      } finally {
        setIsLoading(false);
      }
    };
    load();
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
          <div className="flex items-center justify-between mb-6 pt-2">
            <h1 className="text-2xl font-semibold tracking-tight">Dashboard Overview</h1>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" className="h-9">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
              <Button size="sm" className="h-9">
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
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-medium">Properties & Channels</h2>
                  <TabsList>
                    <TabsTrigger value="properties">Properties</TabsTrigger>
                    <TabsTrigger value="channels">Channels</TabsTrigger>
                  </TabsList>
                </div>
                
                <TabsContent value="properties" className="mt-0">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {properties.map((property, index) => (
                      <div key={property.id} className="slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
                        <PropertyCard property={property} onClick={handlePropertyClick} />
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-center">
                    <Button variant="ghost" className="text-muted-foreground">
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
