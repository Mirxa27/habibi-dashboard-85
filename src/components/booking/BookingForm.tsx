
import React, { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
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

// Form validation schemas
const staySearchSchema = z.object({
  location: z.string().min(1, "Location is required"),
  checkIn: z.date({ required_error: "Check-in date is required" }),
  checkOut: z.date({ required_error: "Check-out date is required" }),
  guests: z.string().min(1, "Number of guests is required"),
}).refine((data) => data.checkOut > data.checkIn, {
  message: "Check-out date must be after check-in date",
  path: ["checkOut"],
});

const investmentSchema = z.object({
  amount: z.string().refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num >= 10000;
  }, "Minimum investment is 10,000 SAR"),
  period: z.string().min(1, "Investment period is required"),
});

const listingSchema = z.object({
  propertyType: z.string().min(1, "Property type is required"),
  location: z.string().min(1, "Location is required"),
});

type StaySearchFormValues = z.infer<typeof staySearchSchema>;
type InvestmentFormValues = z.infer<typeof investmentSchema>;
type ListingFormValues = z.infer<typeof listingSchema>;

const BookingForm = () => {
  const [activeTab, setActiveTab] = useState("stay");
  
  // Stay search form
  const stayForm = useForm<StaySearchFormValues>({
    resolver: zodResolver(staySearchSchema),
    defaultValues: {
      location: "",
      guests: "2",
    },
  });
  
  // Investment form
  const investmentForm = useForm<InvestmentFormValues>({
    resolver: zodResolver(investmentSchema),
    defaultValues: {
      amount: "",
      period: "1",
    },
  });
  
  // Listing form
  const listingForm = useForm<ListingFormValues>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      propertyType: "apartment",
      location: "",
    },
  });

  const handleStaySearch = async (values: StaySearchFormValues) => {
    try {
      toast({
        title: "Searching for properties",
        description: `${values.location} · ${format(values.checkIn, "MMM dd")} - ${format(values.checkOut, "MMM dd")} · ${values.guests} guests`,
      });
      // TODO: Implement actual search API call
    } catch (error) {
      toast({
        title: "Search failed",
        description: "Please try again later",
        variant: "destructive",
      });
    }
  };
  
  const handleInvestment = async (values: InvestmentFormValues) => {
    try {
      toast({
        title: "Investment inquiry submitted",
        description: `Investment amount: ${values.amount} SAR for ${values.period} year(s)`,
      });
      // TODO: Implement actual investment API call
    } catch (error) {
      toast({
        title: "Submission failed",
        description: "Please try again later",
        variant: "destructive",
      });
    }
  };
  
  const handleListing = async (values: ListingFormValues) => {
    try {
      toast({
        title: "Listing inquiry submitted",
        description: `${values.propertyType} in ${values.location}`,
      });
      // TODO: Implement actual listing API call
    } catch (error) {
      toast({
        title: "Submission failed",
        description: "Please try again later",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="shadow-lg">
      <CardContent className="p-0">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="px-6 pt-6">
            <TabsList className="w-full grid grid-cols-3 mb-4">
              <TabsTrigger value="stay">Book a Stay</TabsTrigger>
              <TabsTrigger value="invest">Invest</TabsTrigger>
              <TabsTrigger value="list">List Property</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="stay" className="m-0">
            <div className="p-6">
              <Form {...stayForm}>
                <form onSubmit={stayForm.handleSubmit(handleStaySearch)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <FormField
                      control={stayForm.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem className="md:col-span-1">
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                              <Input 
                                placeholder="Riyadh, Saudi Arabia" 
                                className="pl-9" 
                                {...field}
                              />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={stayForm.control}
                      name="checkIn"
                      render={({ field }) => (
                        <FormItem className="md:col-span-1">
                          <FormLabel>Check in</FormLabel>
                          <FormControl>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className="w-full justify-start text-left font-normal"
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {field.value ? format(field.value, "MMM dd, yyyy") : "Select date"}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(date) => date < new Date()}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={stayForm.control}
                      name="checkOut"
                      render={({ field }) => (
                        <FormItem className="md:col-span-1">
                          <FormLabel>Check out</FormLabel>
                          <FormControl>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className="w-full justify-start text-left font-normal"
                                >
                                  <CalendarIcon className="mr-2 h-4 w-4" />
                                  {field.value ? format(field.value, "MMM dd, yyyy") : "Select date"}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0">
                                <Calendar
                                  mode="single"
                                  selected={field.value}
                                  onSelect={field.onChange}
                                  disabled={(dateToCheck) => {
                                    const checkIn = stayForm.getValues("checkIn");
                                    const today = new Date();
                                    return dateToCheck < (checkIn || today);
                                  }}
                                  initialFocus
                                />
                              </PopoverContent>
                            </Popover>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={stayForm.control}
                      name="guests"
                      render={({ field }) => (
                        <FormItem className="md:col-span-1">
                          <FormLabel>Guests</FormLabel>
                          <div className="flex items-center gap-4">
                            <FormControl>
                              <div className="relative flex-1">
                                <Users className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Select value={field.value} onValueChange={field.onChange}>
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
                            </FormControl>
                            
                            <Button type="submit" className="bg-[#2957c3] hover:bg-[#2957c3]/90">
                              Search
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="text-xs text-muted-foreground pt-2">
                    <p>* All prices are in Saudi Riyal (SAR)</p>
                    <p>* International payments are processed in USD <CurrencyConverter amount={1000} fromCurrency="SAR" toCurrency="USD" inline /></p>
                  </div>
                </form>
              </Form>
            </div>
          </TabsContent>
          
          <TabsContent value="invest" className="m-0">
            <div className="p-6">
              <p className="text-sm text-muted-foreground mb-4">Invest in Riyadh's property market with returns of 15-20% annually</p>
              <Form {...investmentForm}>
                <form onSubmit={investmentForm.handleSubmit(handleInvestment)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={investmentForm.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Investment Amount (SAR)</FormLabel>
                          <FormControl>
                            <Input placeholder="Min. 10,000 SAR" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={investmentForm.control}
                      name="period"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Investment Period</FormLabel>
                          <FormControl>
                            <Select value={field.value} onValueChange={field.onChange}>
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
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex items-end">
                      <Button type="submit" className="w-full bg-[#2957c3] hover:bg-[#2957c3]/90">
                        View Opportunities
                      </Button>
                    </div>
                  </div>
                </form>
              </Form>
            </div>
          </TabsContent>
          
          <TabsContent value="list" className="m-0">
            <div className="p-6">
              <p className="text-sm text-muted-foreground mb-4">List your property and increase your rental income by 35%</p>
              <Form {...listingForm}>
                <form onSubmit={listingForm.handleSubmit(handleListing)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={listingForm.control}
                      name="propertyType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Property Type</FormLabel>
                          <FormControl>
                            <Select value={field.value} onValueChange={field.onChange}>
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
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={listingForm.control}
                      name="location"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Location</FormLabel>
                          <FormControl>
                            <Input placeholder="Riyadh, Saudi Arabia" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex items-end">
                      <Button type="submit" className="w-full bg-[#2957c3] hover:bg-[#2957c3]/90">
                        Get Started
                      </Button>
                    </div>
                  </div>
                </form>
              </Form>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default BookingForm;
