
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { CurrencyConverter } from "@/components/CurrencyConverter";
import { format, addDays, differenceInDays } from "date-fns";
import { CalendarDays, Users, Check } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Property = {
  id: string;
  name: string;
  location: string;
  description: string;
  price: number;
  perNight: boolean;
  image: string;
  rating: number;
  reviews: number;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: string[];
};

interface PropertyBookingModalProps {
  property: Property;
  open: boolean;
  onClose: () => void;
}

export function PropertyBookingModal({ property, open, onClose }: PropertyBookingModalProps) {
  const [checkInDate, setCheckInDate] = useState<Date | undefined>(new Date());
  const [checkOutDate, setCheckOutDate] = useState<Date | undefined>(addDays(new Date(), 5));
  const [guests, setGuests] = useState("2");
  const [isConfirming, setIsConfirming] = useState(false);
  const [isBooked, setIsBooked] = useState(false);

  const nights = checkInDate && checkOutDate ? 
    Math.max(differenceInDays(checkOutDate, checkInDate), 1) : 1;
  
  const totalPrice = property.price * nights;
  const cleaningFee = 150;
  const serviceFee = Math.round(totalPrice * 0.12);
  const finalTotal = totalPrice + cleaningFee + serviceFee;

  const handleConfirmBooking = () => {
    setIsConfirming(true);
    
    // Simulate booking process
    setTimeout(() => {
      setIsConfirming(false);
      setIsBooked(true);
      
      // Show success message
      toast({
        title: "Booking Confirmed!",
        description: `Your stay at ${property.name} is confirmed for ${format(checkInDate!, "MMM dd")} - ${format(checkOutDate!, "MMM dd")}`,
      });
      
      // Reset after a delay
      setTimeout(() => {
        setIsBooked(false);
        onClose();
      }, 3000);
    }, 1500);
  };

  const GuestsOptions = () => {
    const options = [];
    for (let i = 1; i <= property.guests; i++) {
      options.push(
        <SelectItem key={i} value={i.toString()}>
          {i} {i === 1 ? "Guest" : "Guests"}
        </SelectItem>
      );
    }
    return options;
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !isConfirming && !isBooked && onClose()}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Property Image */}
          <div className="h-full">
            <img 
              src={property.image} 
              alt={property.name}
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Booking Form */}
          <div className="p-6">
            <DialogHeader>
              <DialogTitle className="text-xl">{property.name}</DialogTitle>
              <DialogDescription>{property.location}</DialogDescription>
            </DialogHeader>
            
            {isBooked ? (
              <div className="my-8 text-center">
                <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full mx-auto flex items-center justify-center mb-4">
                  <Check className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Booking Confirmed!</h3>
                <p className="text-muted-foreground mb-4">
                  Your reservation at {property.name} is confirmed for {checkInDate && format(checkInDate, "MMM dd, yyyy")} - {checkOutDate && format(checkOutDate, "MMM dd, yyyy")}
                </p>
                <p className="text-sm text-muted-foreground">
                  A confirmation email has been sent to your email address.
                </p>
              </div>
            ) : (
              <>
                <div className="my-4 space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Dates</label>
                    <div className="flex gap-4 items-center">
                      <div className="border rounded-md p-3 flex-1">
                        <span className="text-xs text-muted-foreground block">Check in</span>
                        <span>{checkInDate && format(checkInDate, "MMM dd, yyyy")}</span>
                      </div>
                      <div className="border rounded-md p-3 flex-1">
                        <span className="text-xs text-muted-foreground block">Check out</span>
                        <span>{checkOutDate && format(checkOutDate, "MMM dd, yyyy")}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Calendar</label>
                    <div className="border rounded-md p-3">
                      <Calendar
                        mode="range"
                        onSelect={(range) => {
                          setCheckInDate(range?.from);
                          setCheckOutDate(range?.to);
                        }}
                        selected={{
                          from: checkInDate,
                          to: checkOutDate,
                        }}
                        disabled={(date) => date < new Date()}
                        numberOfMonths={1}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Guests</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Select value={guests} onValueChange={setGuests}>
                        <SelectTrigger className="pl-9">
                          <SelectValue placeholder="Select guests" />
                        </SelectTrigger>
                        <SelectContent>
                          <GuestsOptions />
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4 mt-4">
                    <div className="flex justify-between mb-2">
                      <span>{property.price} SAR x {nights} nights</span>
                      <span>{totalPrice} SAR</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span>Cleaning fee</span>
                      <span>{cleaningFee} SAR</span>
                    </div>
                    <div className="flex justify-between mb-2">
                      <span>Service fee</span>
                      <span>{serviceFee} SAR</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t pt-3 mt-3">
                      <span>Total (SAR)</span>
                      <span>{finalTotal} SAR</span>
                    </div>
                    <div className="text-xs text-muted-foreground text-right mt-1">
                      <CurrencyConverter amount={finalTotal} fromCurrency="SAR" toCurrency="USD" />
                    </div>
                  </div>
                </div>
                
                <DialogFooter>
                  <Button
                    onClick={handleConfirmBooking}
                    className="w-full bg-[#2957c3] hover:bg-[#2957c3]/90"
                    disabled={isConfirming}
                  >
                    {isConfirming ? (
                      <div className="flex items-center">
                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                        Processing...
                      </div>
                    ) : (
                      "Confirm Booking"
                    )}
                  </Button>
                </DialogFooter>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
