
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
  Calendar, 
  CalendarCheck, 
  ChevronRight, 
  Clock, 
  DollarSign, 
  Filter, 
  Search, 
  User 
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { CurrencyConverter } from "@/components/CurrencyConverter";

// Mock booking data
const bookings = [
  {
    id: "b1",
    guest: "Ahmed Al-Mansour",
    property: "Al Rajhi Villa",
    checkIn: "2023-11-15",
    checkOut: "2023-11-20",
    status: "confirmed",
    channel: "airbnb",
    amount: 12000,
  },
  {
    id: "b2",
    guest: "Sarah Johnson",
    property: "Downtown Apartment",
    checkIn: "2023-11-18",
    checkOut: "2023-11-25",
    status: "upcoming",
    channel: "booking",
    amount: 9300,
  },
  {
    id: "b3",
    guest: "Mohammed Al-Farsi",
    property: "Al Olaya Studio",
    checkIn: "2023-11-10",
    checkOut: "2023-11-13",
    status: "completed",
    channel: "direct",
    amount: 4500,
  },
  {
    id: "b4",
    guest: "Fatima Zahra",
    property: "King Abdullah Villa",
    checkIn: "2023-11-22",
    checkOut: "2023-11-30",
    status: "pending",
    channel: "expedia",
    amount: 16000,
  },
  {
    id: "b5",
    guest: "John Smith",
    property: "Al Rajhi Villa",
    checkIn: "2023-10-28",
    checkOut: "2023-11-05",
    status: "completed",
    channel: "airbnb",
    amount: 18000,
  },
  {
    id: "b6",
    guest: "Leila Hakim",
    property: "Downtown Apartment",
    checkIn: "2023-11-25",
    checkOut: "2023-12-01",
    status: "upcoming",
    channel: "booking",
    amount: 8700,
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

// Helper to get status badge variant
const getStatusBadge = (status: string) => {
  switch (status) {
    case "confirmed":
      return <Badge className="bg-green-500">Confirmed</Badge>;
    case "upcoming":
      return <Badge className="bg-blue-500">Upcoming</Badge>;
    case "completed":
      return <Badge variant="outline">Completed</Badge>;
    case "pending":
      return <Badge className="bg-yellow-500">Pending</Badge>;
    case "cancelled":
      return <Badge variant="destructive">Cancelled</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
};

// Helper to get channel badge
const getChannelBadge = (channel: string) => {
  switch (channel) {
    case "airbnb":
      return <Badge variant="outline" className="bg-airbnb/10 text-black border-airbnb">Airbnb</Badge>;
    case "booking":
      return <Badge variant="outline" className="bg-booking/10 text-black border-booking">Booking.com</Badge>;
    case "expedia":
      return <Badge variant="outline" className="bg-expedia/10 text-black border-expedia">Expedia</Badge>;
    case "direct":
      return <Badge variant="outline" className="bg-direct/10 text-black border-direct">Direct</Badge>;
    default:
      return <Badge variant="outline">{channel}</Badge>;
  }
};

const BookingsPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredBookings, setFilteredBookings] = useState(bookings);

  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Filter bookings based on search term
    if (searchTerm) {
      setFilteredBookings(bookings.filter(booking => 
        booking.guest.toLowerCase().includes(searchTerm.toLowerCase()) || 
        booking.property.toLowerCase().includes(searchTerm.toLowerCase())
      ));
    } else {
      setFilteredBookings(bookings);
    }
  }, [searchTerm]);

  const bookingMetrics = {
    total: bookings.length,
    upcoming: bookings.filter(b => b.status === "upcoming" || b.status === "confirmed").length,
    completed: bookings.filter(b => b.status === "completed").length,
    totalRevenue: bookings.reduce((sum, booking) => sum + booking.amount, 0),
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[calc(100vh-150px)]">
          <div className="space-y-4 text-center">
            <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="text-muted-foreground animate-pulse">Loading bookings data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="flex items-center justify-between mb-6 pt-2">
          <h1 className="text-2xl font-semibold tracking-tight">Bookings</h1>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" className="h-9">
              <Calendar className="h-4 w-4 mr-2" />
              Calendar View
            </Button>
            <Button size="sm" className="h-9">
              <Clock className="h-4 w-4 mr-2" />
              Check-ins Today
            </Button>
          </div>
        </div>

        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <DataCard
            title="Total Bookings"
            value={bookingMetrics.total}
            icon={<Calendar className="h-4 w-4" />}
          />
          <DataCard
            title="Upcoming Check-ins"
            value={bookingMetrics.upcoming}
            icon={<CalendarCheck className="h-4 w-4" />}
            trend={{ value: 12, isPositive: true }}
          />
          <DataCard
            title="Completed Stays"
            value={bookingMetrics.completed}
            icon={<User className="h-4 w-4" />}
          />
          <DataCard
            title="Total Revenue (SAR)"
            value={`${bookingMetrics.totalRevenue.toLocaleString()}`}
            icon={<DollarSign className="h-4 w-4" />}
            footer={
              <div className="text-xs text-muted-foreground">
                <CurrencyConverter 
                  amount={bookingMetrics.totalRevenue} 
                  fromCurrency="SAR" 
                  toCurrency="USD" 
                />
              </div>
            }
          />
        </div>

        {/* Bookings Table */}
        <div className="bg-card rounded-lg border shadow-sm">
          <div className="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
            <Tabs defaultValue="all" className="w-full max-w-[400px]">
              <TabsList>
                <TabsTrigger value="all">All Bookings</TabsTrigger>
                <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="flex space-x-2 w-full sm:w-auto">
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search bookings..."
                  className="pl-8 w-full sm:w-[200px] h-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="sm" className="h-9">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Guest</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Check-in</TableHead>
                  <TableHead>Check-out</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Channel</TableHead>
                  <TableHead>Amount (SAR)</TableHead>
                  <TableHead className="w-[80px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((booking) => (
                  <TableRow key={booking.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{booking.guest}</TableCell>
                    <TableCell>{booking.property}</TableCell>
                    <TableCell>{formatDate(booking.checkIn)}</TableCell>
                    <TableCell>{formatDate(booking.checkOut)}</TableCell>
                    <TableCell>{getStatusBadge(booking.status)}</TableCell>
                    <TableCell>{getChannelBadge(booking.channel)}</TableCell>
                    <TableCell>
                      <div>
                        {booking.amount.toLocaleString()} SAR
                        <div className="text-xs text-muted-foreground">
                          <CurrencyConverter 
                            amount={booking.amount} 
                            fromCurrency="SAR" 
                            toCurrency="USD" 
                          />
                        </div>
                      </div>
                    </TableCell>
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

export default BookingsPage;
