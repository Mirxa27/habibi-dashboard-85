
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Search, Users } from "lucide-react";
import { CurrencyConverter } from "@/components/CurrencyConverter";
import { toast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const BookingForm = () => {
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [guests, setGuests] = useState("2");
  const [location, setLocation] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) {
      toast({
        title: "Missing information",
        description: "Please enter a location",
        variant: "destructive",
      });
      return;
    }
    
    if (!date || !endDate) {
      toast({
        title: "Missing information",
        description: "Please select check-in and check-out dates",
        variant: "destructive",
      });
      return;
    }
    
    toast({
      title: "Searching for properties",
      description: `${location} · ${format(date, "MMM dd")} - ${format(endDate, "MMM dd")} · ${guests} guests`,
    });
  };

  return (
    <Card className="shadow-lg">
      <CardContent className="p-0">
        <Tabs defaultValue="stay" className="w-full">
          <div className="px-6 pt-6">
            <TabsList className="w-full grid grid-cols-3 mb-4">
              <TabsTrigger value="stay">Book a Stay</TabsTrigger>
              <TabsTrigger value="invest">Invest</TabsTrigger>
              <TabsTrigger value="list">List Property</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="stay" className="m-0">
            <form onSubmit={handleSearch} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-1">
                  <label className="text-sm font-medium block mb-1.5">Location</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Riyadh, Saudi Arabia" 
                      className="pl-9" 
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="md:col-span-1">
                  <label className="text-sm font-medium block mb-1.5">Check in</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, "MMM dd, yyyy") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="md:col-span-1">
                  <label className="text-sm font-medium block mb-1.5">Check out</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "MMM dd, yyyy") : "Select date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        initialFocus
                        disabled={(dateToCheck) => {
                          // Disable dates before the check-in date or current date
                          const today = new Date();
                          return dateToCheck < (date || today);
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                
                <div className="md:col-span-1">
                  <label className="text-sm font-medium block mb-1.5">Guests</label>
                  <div className="flex items-center gap-4">
                    <div className="relative flex-1">
                      <Users className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Select value={guests} onValueChange={setGuests}>
                        <SelectTrigger className="pl-9">
                          <SelectValue placeholder="Select guests" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Guest</SelectItem>
                          <SelectItem value="2">2 Guests</SelectItem>
                          <SelectItem value="3">3 Guests</SelectItem>
                          <SelectItem value="4">4 Guests</SelectItem>
                          <SelectItem value="5">5+ Guests</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <Button type="submit" className="bg-[#2957c3] hover:bg-[#2957c3]/90">
                      Search
                    </Button>
                  </div>
                </div>
              </div>
              
              <div className="text-xs text-muted-foreground pt-2">
                <p>* All prices are in Saudi Riyal (SAR)</p>
                <p>* International payments are processed in USD <CurrencyConverter amount={1000} fromCurrency="SAR" toCurrency="USD" inline /></p>
              </div>
            </form>
          </TabsContent>
          
          <TabsContent value="invest" className="m-0">
            <div className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground mb-2">Invest in Riyadh's property market with returns of 15-20% annually</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1.5">Investment Amount (SAR)</label>
                  <Input placeholder="Min. 10,000 SAR" />
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1.5">Investment Period</label>
                  <Select defaultValue="1">
                    <SelectTrigger>
                      <SelectValue placeholder="Select period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Year</SelectItem>
                      <SelectItem value="2">2 Years</SelectItem>
                      <SelectItem value="3">3 Years</SelectItem>
                      <SelectItem value="5">5 Years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button className="w-full bg-[#2957c3] hover:bg-[#2957c3]/90">View Opportunities</Button>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="list" className="m-0">
            <div className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground mb-2">List your property and increase your rental income by 35%</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium block mb-1.5">Property Type</label>
                  <Select defaultValue="apartment">
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="villa">Villa</SelectItem>
                      <SelectItem value="house">House</SelectItem>
                      <SelectItem value="studio">Studio</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium block mb-1.5">Location</label>
                  <Input placeholder="Riyadh, Saudi Arabia" />
                </div>
                <div className="flex items-end">
                  <Button className="w-full bg-[#2957c3] hover:bg-[#2957c3]/90">Get Started</Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default BookingForm;
