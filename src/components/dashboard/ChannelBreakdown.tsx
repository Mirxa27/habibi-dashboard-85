
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataCard } from "../ui/DataCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ChevronRight, RefreshCw, Globe, DollarSign, BedDouble, ChevronDown } from "lucide-react";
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

const channels = [
  { 
    id: "airbnb", 
    name: "Airbnb", 
    icon: <Globe className="h-4 w-4 text-airbnb" />,
    color: "#FF5A5F",
    income: 38350,
    bookings: 42,
    avgPrice: 186,
    trend: 12.4,
    connected: true,
    lastUpdated: "2 hours ago",
    monthlyData: [
      { name: "Jan", income: 2800 },
      { name: "Feb", income: 2400 },
      { name: "Mar", income: 3100 },
      { name: "Apr", income: 3500 },
      { name: "May", income: 3800 },
      { name: "Jun", income: 4200 },
      { name: "Jul", income: 4800 },
      { name: "Aug", income: 4400 },
      { name: "Sep", income: 3700 },
      { name: "Oct", income: 3350 },
      { name: "Nov", income: 3100 },
      { name: "Dec", income: 3200 },
    ]
  },
  { 
    id: "booking", 
    name: "Booking.com", 
    icon: <Globe className="h-4 w-4 text-booking" />,
    color: "#003580",
    income: 21270,
    bookings: 23,
    avgPrice: 207,
    trend: 8.2,
    connected: true,
    lastUpdated: "1 day ago",
    monthlyData: [
      { name: "Jan", income: 1500 },
      { name: "Feb", income: 1300 },
      { name: "Mar", income: 1600 },
      { name: "Apr", income: 1700 },
      { name: "May", income: 1900 },
      { name: "Jun", income: 2100 },
      { name: "Jul", income: 2500 },
      { name: "Aug", income: 2300 },
      { name: "Sep", income: 2000 },
      { name: "Oct", income: 1800 },
      { name: "Nov", income: 1500 },
      { name: "Dec", income: 1600 },
    ]
  },
  { 
    id: "expedia", 
    name: "Expedia", 
    icon: <Globe className="h-4 w-4 text-expedia" />,
    color: "#00355F",
    income: 10200,
    bookings: 11,
    avgPrice: 198,
    trend: -2.6,
    connected: true,
    lastUpdated: "3 days ago",
    monthlyData: [
      { name: "Jan", income: 700 },
      { name: "Feb", income: 600 },
      { name: "Mar", income: 800 },
      { name: "Apr", income: 900 },
      { name: "May", income: 1000 },
      { name: "Jun", income: 1100 },
      { name: "Jul", income: 1200 },
      { name: "Aug", income: 1100 },
      { name: "Sep", income: 900 },
      { name: "Oct", income: 800 },
      { name: "Nov", income: 700 },
      { name: "Dec", income: 800 },
    ]
  },
  { 
    id: "vrbo", 
    name: "VRBO", 
    icon: <Globe className="h-4 w-4 text-vrbo" />,
    color: "#3D9B35",
    income: 8500,
    bookings: 8,
    avgPrice: 212,
    trend: 5.4,
    connected: true,
    lastUpdated: "2 days ago",
    monthlyData: [
      { name: "Jan", income: 600 },
      { name: "Feb", income: 500 },
      { name: "Mar", income: 700 },
      { name: "Apr", income: 750 },
      { name: "May", income: 800 },
      { name: "Jun", income: 900 },
      { name: "Jul", income: 1000 },
      { name: "Aug", income: 950 },
      { name: "Sep", income: 850 },
      { name: "Oct", income: 750 },
      { name: "Nov", income: 650 },
      { name: "Dec", income: 700 },
    ]
  },
  { 
    id: "direct", 
    name: "Direct Bookings", 
    icon: <DollarSign className="h-4 w-4 text-direct" />,
    color: "#6E41E2",
    income: 6800,
    bookings: 6,
    avgPrice: 227,
    trend: 18.9,
    connected: true,
    lastUpdated: "5 hours ago",
    monthlyData: [
      { name: "Jan", income: 400 },
      { name: "Feb", income: 300 },
      { name: "Mar", income: 450 },
      { name: "Apr", income: 500 },
      { name: "May", income: 550 },
      { name: "Jun", income: 600 },
      { name: "Jul", income: 700 },
      { name: "Aug", income: 650 },
      { name: "Sep", income: 600 },
      { name: "Oct", income: 550 },
      { name: "Nov", income: 500 },
      { name: "Dec", income: 550 },
    ]
  },
];

export function ChannelBreakdown() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {channels.map((channel) => (
          <DataCard
            key={channel.id}
            title={channel.name}
            icon={channel.icon}
            className="hover:border-[#e9e9e9] dark:hover:border-[#333]"
            footer={
              <div className="w-full flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Badge variant="outline" className="h-5 text-[10px] font-normal bg-secondary text-secondary-foreground border-none">
                    {channel.connected ? (
                      <span className="flex items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1"></span>
                        Connected
                      </span>
                    ) : (
                      <span className="flex items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-1"></span>
                        Connect
                      </span>
                    )}
                  </Badge>
                </div>
                <span>Updated {channel.lastUpdated}</span>
              </div>
            }
          >
            <div className="space-y-3 py-2">
              <div className="grid grid-cols-3 gap-2 text-sm">
                <div>
                  <div className="text-muted-foreground text-xs">Income</div>
                  <div className="font-semibold">${channel.income.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">Bookings</div>
                  <div className="font-semibold">{channel.bookings}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs">Avg. Price</div>
                  <div className="font-semibold">${channel.avgPrice}</div>
                </div>
              </div>
              
              <div className="pt-1 h-[60px] overflow-hidden">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={channel.monthlyData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id={`color${channel.id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={channel.color} stopOpacity={0.2} />
                        <stop offset="95%" stopColor={channel.color} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area 
                      type="monotone" 
                      dataKey="income" 
                      stroke={channel.color} 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill={`url(#color${channel.id})`} 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              
              <div className="flex items-center">
                <div className={`text-xs font-medium ${
                  channel.trend >= 0 ? "text-green-500" : "text-red-500"
                }`}>
                  {channel.trend >= 0 ? "+" : ""}{channel.trend}% from last month
                </div>
              </div>
            </div>
          </DataCard>
        ))}
      </div>
      
      <div className="grid grid-cols-1 gap-6">
        <DataCard title="Channel Comparison" className="h-full">
          <div className="pt-3">
            <Tabs defaultValue="income" className="w-full">
              <TabsList className="mb-4">
                <TabsTrigger value="income">Income</TabsTrigger>
                <TabsTrigger value="bookings">Bookings</TabsTrigger>
                <TabsTrigger value="rates">Rates</TabsTrigger>
              </TabsList>
              
              <TabsContent value="income" className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={channels.map(c => ({ name: c.name, value: c.income, color: c.color }))}
                    margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                    <YAxis 
                      tickFormatter={(value) => `$${(value / 1000).toLocaleString()}k`} 
                      tick={{ fontSize: 12 }} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <Tooltip 
                      formatter={(value: number) => [`$${value.toLocaleString()}`, "Income"]} 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--background))", 
                        borderColor: "hsl(var(--border))",
                        borderRadius: "var(--radius)",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                      }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {channels.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </TabsContent>
              
              <TabsContent value="bookings" className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={channels.map(c => ({ name: c.name, value: c.bookings, color: c.color }))}
                    margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                    <Tooltip 
                      formatter={(value: number) => [value, "Bookings"]} 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--background))", 
                        borderColor: "hsl(var(--border))",
                        borderRadius: "var(--radius)",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                      }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {channels.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </TabsContent>
              
              <TabsContent value="rates" className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart 
                    data={channels.map(c => ({ name: c.name, value: c.avgPrice, color: c.color }))}
                    margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                    <YAxis 
                      tickFormatter={(value) => `$${value}`} 
                      tick={{ fontSize: 12 }} 
                      tickLine={false} 
                      axisLine={false} 
                    />
                    <Tooltip 
                      formatter={(value: number) => [`$${value}`, "Average Rate"]} 
                      contentStyle={{ 
                        backgroundColor: "hsl(var(--background))", 
                        borderColor: "hsl(var(--border))",
                        borderRadius: "var(--radius)",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
                      }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {channels.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </TabsContent>
            </Tabs>
          </div>
        </DataCard>
      </div>
    </div>
  );
}
