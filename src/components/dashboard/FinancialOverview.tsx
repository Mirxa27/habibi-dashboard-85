
import { useEffect, useState } from "react";
import { DataCard } from "../ui/DataCard";
import { 
  Area, 
  AreaChart, 
  Bar, 
  BarChart, 
  CartesianGrid, 
  Cell, 
  Legend, 
  Line, 
  LineChart, 
  Pie, 
  PieChart, 
  ResponsiveContainer, 
  Tooltip, 
  XAxis, 
  YAxis 
} from "recharts";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DollarSign, TrendingUp, Users, Home } from "lucide-react";

const monthlyData = [
  { name: "Jan", income: 12500 },
  { name: "Feb", income: 10800 },
  { name: "Mar", income: 14200 },
  { name: "Apr", income: 15400 },
  { name: "May", income: 16800 },
  { name: "Jun", income: 18900 },
  { name: "Jul", income: 21500 },
  { name: "Aug", income: 19700 },
  { name: "Sep", income: 17400 },
  { name: "Oct", income: 16200 },
  { name: "Nov", income: 14800 },
  { name: "Dec", income: 15900 },
];

const channelData = [
  { name: "Airbnb", value: 45, color: "#FF5A5F" },
  { name: "Booking.com", value: 25, color: "#003580" },
  { name: "Expedia", value: 12, color: "#00355F" },
  { name: "VRBO", value: 10, color: "#3D9B35" },
  { name: "Direct", value: 8, color: "#6E41E2" },
];

const propertyIncomeData = [
  { name: "Beach Villa", income: 9800 },
  { name: "Downtown Apt", income: 7400 },
  { name: "Mountain Cabin", income: 6900 },
  { name: "Lake House", income: 5100 },
  { name: "City Loft", income: 4800 },
];

export function FinancialOverview() {
  const [chartWidth, setChartWidth] = useState(0);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  
  useEffect(() => {
    const handleResize = () => {
      setChartWidth(window.innerWidth);
    };
    
    window.addEventListener("resize", handleResize);
    handleResize();
    
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DataCard
          title="Total Monthly Income"
          value="$85,423"
          icon={<DollarSign className="h-4 w-4" />}
          trend={{ value: 12.5, isPositive: true }}
        />
        
        <DataCard
          title="Average Daily Rate"
          value="$195"
          icon={<TrendingUp className="h-4 w-4" />}
          trend={{ value: 4.2, isPositive: true }}
        />
        
        <DataCard
          title="Total Properties"
          value="28"
          icon={<Home className="h-4 w-4" />}
          trend={{ value: 0, isPositive: true }}
        />
        
        <DataCard
          title="Total Owners"
          value="16"
          icon={<Users className="h-4 w-4" />}
          trend={{ value: 2, isPositive: true }}
        />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DataCard title="Income Trends" className="h-full">
            <div className="pt-3">
              <Tabs defaultValue="monthly" className="w-full">
                <TabsList className="mb-4">
                  <TabsTrigger value="monthly" onClick={() => setActiveTabIndex(0)}>Monthly</TabsTrigger>
                  <TabsTrigger value="quarterly" onClick={() => setActiveTabIndex(1)}>Quarterly</TabsTrigger>
                  <TabsTrigger value="yearly" onClick={() => setActiveTabIndex(2)}>Yearly</TabsTrigger>
                </TabsList>
                
                <TabsContent value="monthly" className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                      <YAxis 
                        tickFormatter={(value) => `$${value.toLocaleString()}`} 
                        tick={{ fontSize: 12 }} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <Tooltip 
                        formatter={(value: number) => [`$${value.toLocaleString()}`, "Income"]} 
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--background))", 
                          borderColor: "hsl(var(--border))",
                          borderRadius: "var(--radius)",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                        }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="income" 
                        stroke="hsl(var(--primary))" 
                        fillOpacity={1} 
                        fill="url(#colorIncome)" 
                        strokeWidth={2} 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </TabsContent>
                
                <TabsContent value="quarterly" className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={[
                      { name: "Q1", income: 37500 },
                      { name: "Q2", income: 51100 },
                      { name: "Q3", income: 58600 },
                      { name: "Q4", income: 46900 },
                    ]}>
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                      <YAxis 
                        tickFormatter={(value) => `$${value.toLocaleString()}`} 
                        tick={{ fontSize: 12 }} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <Tooltip
                        formatter={(value: number) => [`$${value.toLocaleString()}`, "Income"]}
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--background))", 
                          borderColor: "hsl(var(--border))",
                          borderRadius: "var(--radius)",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="income" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        dot={{ stroke: 'hsl(var(--primary))', strokeWidth: 2, fill: 'white', r: 4 }}
                        activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </TabsContent>
                
                <TabsContent value="yearly" className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: "2020", income: 320000 },
                      { name: "2021", income: 380000 },
                      { name: "2022", income: 470000 },
                      { name: "2023", income: 560000 },
                      { name: "2024", income: 630000, estimated: true },
                    ]}>
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                      <YAxis 
                        tickFormatter={(value) => `$${(value / 1000).toLocaleString()}k`} 
                        tick={{ fontSize: 12 }} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <Tooltip
                        formatter={(value: number) => [`$${value.toLocaleString()}`, "Income"]}
                        contentStyle={{ 
                          backgroundColor: "hsl(var(--background))", 
                          borderColor: "hsl(var(--border))",
                          borderRadius: "var(--radius)",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                        }}
                      />
                      <Bar dataKey="income" radius={[4, 4, 0, 0]}>
                        {[
                          { name: "2020", income: 320000 },
                          { name: "2021", income: 380000 },
                          { name: "2022", income: 470000 },
                          { name: "2023", income: 560000 },
                          { name: "2024", income: 630000, estimated: true },
                        ].map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.estimated ? "hsl(var(--muted))" : "hsl(var(--primary))"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </TabsContent>
              </Tabs>
            </div>
          </DataCard>
        </div>
        
        <div>
          <DataCard title="Channel Distribution" className="h-full">
            <div className="pt-2">
              <div className="h-[300px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={channelData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={90}
                      innerRadius={60}
                      dataKey="value"
                    >
                      {channelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => [`${value}%`, "Distribution"]}
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--background))", 
                        borderColor: "hsl(var(--border))",
                        borderRadius: "var(--radius)",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                      }}
                    />
                    <Legend 
                      verticalAlign="bottom" 
                      height={36} 
                      iconType="circle" 
                      iconSize={8}
                      formatter={(value) => <span className="text-xs">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </DataCard>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        <DataCard title="Top Performing Properties" className="h-full">
          <div className="pt-3 h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={propertyIncomeData} layout="vertical" margin={{ left: 20 }}>
                <XAxis 
                  type="number"
                  tickFormatter={(value) => `$${value.toLocaleString()}`}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  tick={{ fontSize: 12 }} 
                  tickLine={false} 
                  axisLine={false} 
                  width={100}
                />
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                <Tooltip
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Monthly Income"]}
                  contentStyle={{ 
                    backgroundColor: "hsl(var(--background))", 
                    borderColor: "hsl(var(--border))",
                    borderRadius: "var(--radius)",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                  }}
                />
                <Bar dataKey="income" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </DataCard>
      </div>
    </div>
  );
}
