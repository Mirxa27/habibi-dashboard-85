
import { useState, useEffect } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { DataCard } from "@/components/ui/DataCard";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Calendar, 
  DollarSign, 
  Download, 
  Filter, 
  PieChart, 
  TrendingUp 
} from "lucide-react";
import { FinancialOverview } from "@/components/dashboard/FinancialOverview";
import { ChannelBreakdown } from "@/components/dashboard/ChannelBreakdown";
import { useToast } from "@/components/ui/use-toast";
import { CurrencyConverter } from "@/components/CurrencyConverter";
import SettingsService from "@/api/settings/settingsService";

type Metrics = {
  totalEarnings: number;
  prevMonthEarnings: number;
  currentMonthEarnings: number;
  projectedEarnings: number;
  yearToDateEarnings: number;
  ownerPayouts: number;
  platformFees: number;
  netProfit: number;
  growthRate: number;
};

const FinancialPage = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [financialMetrics, setFinancialMetrics] = useState<Metrics | null>(null);
  
  useEffect(() => {
    const load = async () => {
      try {
        // Placeholder: pull some public config; in a real app, call analytics endpoint
        await SettingsService.getPublic();
        setFinancialMetrics({
          totalEarnings: 0,
          prevMonthEarnings: 0,
          currentMonthEarnings: 0,
          projectedEarnings: 0,
          yearToDateEarnings: 0,
          ownerPayouts: 0,
          platformFees: 0,
          netProfit: 0,
          growthRate: 0,
        });
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);
  
  const handleDownloadReport = () => {
    toast({
      title: "Download Initiated",
      description: "Your financial report is being generated",
      duration: 3000,
    });
  };
  
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[calc(100vh-150px)]">
          <div className="space-y-4 text-center">
            <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="text-muted-foreground animate-pulse">Loading financial data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="flex items-center justify-between mb-6 pt-2">
          <h1 className="text-2xl font-semibold tracking-tight">Financial Overview</h1>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" className="h-9">
              <Calendar className="h-4 w-4 mr-2" />
              Date Range
            </Button>
            <Button size="sm" className="h-9" onClick={handleDownloadReport}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </div>
        
        {/* Financial Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <DataCard
            title="Total Revenue (YTD)"
            value={`${(Number(financialMetrics?.yearToDateEarnings || 0)/1000).toFixed(0)}K SAR`}
            icon={<DollarSign className="h-4 w-4" />}
            trend={{ value: 8.5, isPositive: true }}
            footer={
              <div className="text-xs text-muted-foreground">
                <CurrencyConverter 
                  amount={Number(financialMetrics?.yearToDateEarnings || 0)} 
                  fromCurrency="SAR" 
                  toCurrency="USD" 
                />
              </div>
            }
          />
          <DataCard
            title="Current Month"
            value={`${(Number(financialMetrics?.currentMonthEarnings || 0)/1000).toFixed(0)}K SAR`}
            icon={<TrendingUp className="h-4 w-4" />}
            trend={{ value: Number(financialMetrics?.growthRate || 0), isPositive: true }}
            footer={
              <div className="text-xs text-muted-foreground">
                <CurrencyConverter 
                  amount={financialMetrics.currentMonthEarnings} 
                  fromCurrency="SAR" 
                  toCurrency="USD" 
                />
              </div>
            }
          />
          <DataCard
            title="Owner Payouts"
            value={`${(financialMetrics.ownerPayouts/1000).toFixed(0)}K SAR`}
            icon={<PieChart className="h-4 w-4" />}
            footer={
              <div className="text-xs text-muted-foreground">
                <CurrencyConverter 
                  amount={Number(financialMetrics?.ownerPayouts || 0)} 
                  fromCurrency="SAR" 
                  toCurrency="USD" 
                />
              </div>
            }
          />
          <DataCard
            title="Net Profit"
            value={`${(Number(financialMetrics?.netProfit || 0)/1000).toFixed(0)}K SAR`}
            icon={<DollarSign className="h-4 w-4" />}
            trend={{ value: 10.2, isPositive: true }}
            footer={
              <div className="text-xs text-muted-foreground">
                <CurrencyConverter 
                  amount={Number(financialMetrics?.netProfit || 0)} 
                  fromCurrency="SAR" 
                  toCurrency="USD" 
                />
              </div>
            }
          />
        </div>
        
        {/* Charts Section */}
        <div className="space-y-6">
          <Tabs defaultValue="overview" className="w-full">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium">Revenue Analysis</h2>
              <div className="flex space-x-2">
                <TabsList>
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="channels">Channels</TabsTrigger>
                  <TabsTrigger value="properties">Properties</TabsTrigger>
                </TabsList>
                <Button variant="outline" size="sm" className="h-9">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>
            
            <TabsContent value="overview" className="mt-0 space-y-6">
              <div className="bg-card rounded-lg border shadow-sm p-6">
                <h3 className="text-base font-medium mb-4">Monthly Revenue Trend</h3>
                <FinancialOverview />
              </div>
            </TabsContent>
            
            <TabsContent value="channels" className="mt-0 space-y-6">
              <div className="bg-card rounded-lg border shadow-sm p-6">
                <h3 className="text-base font-medium mb-4">Revenue by Channel</h3>
                <ChannelBreakdown />
              </div>
            </TabsContent>
            
            <TabsContent value="properties" className="mt-0 space-y-6">
              <div className="bg-card rounded-lg border shadow-sm p-6">
                <h3 className="text-base font-medium mb-4">Revenue by Property</h3>
                <FinancialOverview />
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        {/* Additional financial metrics could go here */}
      </div>
    </DashboardLayout>
  );
};

export default FinancialPage;
