
import React, { useState } from "react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, MapPin, Star, Users } from "lucide-react";
import { CurrencyConverter } from "@/components/CurrencyConverter";
import { useNavigate } from "react-router-dom";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { PropertyBookingModal } from "./PropertyBookingModal";

// Featured properties data
const properties = [
  {
    id: "p1",
    name: "Al Rajhi Villa",
    location: "Al Olaya, Riyadh",
    description: "Luxurious 5-bedroom villa with private pool and garden, perfect for families.",
    price: 1200,
    perNight: true,
    image: "https://images.unsplash.com/photo-1449157291145-7efd050a4d0e?auto=format&fit=crop&q=80&w=800&h=500",
    rating: 4.9,
    reviews: 127,
    guests: 8,
    bedrooms: 5,
    bathrooms: 4,
    amenities: ["Pool", "Garden", "WiFi", "AC", "Parking"]
  },
  {
    id: "p2",
    name: "Downtown Apartment",
    location: "King Fahd Road, Riyadh",
    description: "Modern 2-bedroom apartment in the heart of Riyadh with stunning city views.",
    price: 700,
    perNight: true,
    image: "https://images.unsplash.com/photo-1460574283810-2aab119d8511?auto=format&fit=crop&q=80&w=800&h=500",
    rating: 4.7,
    reviews: 93,
    guests: 4,
    bedrooms: 2,
    bathrooms: 2,
    amenities: ["City View", "Gym", "WiFi", "AC", "Parking"]
  },
  {
    id: "p3",
    name: "Al Olaya Studio",
    location: "Al Olaya, Riyadh",
    description: "Cozy studio apartment near business district, ideal for business travelers.",
    price: 450,
    perNight: true,
    image: "https://images.unsplash.com/photo-1496307653780-42ee777d4833?auto=format&fit=crop&q=80&w=800&h=500",
    rating: 4.5,
    reviews: 68,
    guests: 2,
    bedrooms: 1,
    bathrooms: 1,
    amenities: ["Business Center", "WiFi", "AC", "Workspace"]
  }
];

const PropertyCard = ({ property, onBook }: { property: typeof properties[0], onBook: () => void }) => {
  return (
    <Card className="overflow-hidden hover-lift h-full flex flex-col">
      <div className="relative h-48 overflow-hidden">
        <img 
          src={property.image} 
          alt={property.name}
          className="object-cover w-full h-full transition-transform duration-500 ease-in-out hover:scale-105"
        />
        <div className="absolute top-2 right-2">
          <Badge className="bg-white text-black">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
            {property.rating}
          </Badge>
        </div>
      </div>
      
      <CardContent className="p-4 flex-grow">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg">{property.name}</h3>
          <div className="text-right">
            <div className="font-semibold">{property.price} SAR</div>
            <div className="text-xs text-muted-foreground">
              <CurrencyConverter 
                amount={property.price} 
                fromCurrency="SAR" 
                toCurrency="USD" 
                inline 
              />
            </div>
          </div>
        </div>
        
        <div className="flex items-center text-sm text-muted-foreground mb-3">
          <MapPin className="h-3 w-3 mr-1" />
          {property.location}
        </div>
        
        <p className="text-sm mb-3">{property.description}</p>
        
        <div className="flex gap-3 text-sm mb-3">
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-1 text-muted-foreground" />
            {property.guests} guests
          </div>
          <div className="flex items-center">
            <CalendarDays className="h-4 w-4 mr-1 text-muted-foreground" />
            {property.bedrooms} {property.bedrooms > 1 ? 'bedrooms' : 'bedroom'}
          </div>
        </div>
        
        <div className="flex flex-wrap gap-1 mt-2">
          {property.amenities.map((amenity, index) => (
            <Badge key={index} variant="outline" className="bg-[#2957c3]/5 text-[#2957c3] border-[#2957c3]/20">
              {amenity}
            </Badge>
          ))}
        </div>
      </CardContent>
      
      <CardFooter className="p-4 pt-2 border-t">
        <Button onClick={onBook} className="w-full bg-[#2957c3] hover:bg-[#2957c3]/90">
          Book Now
        </Button>
      </CardFooter>
    </Card>
  );
};

const FeaturedProperties = () => {
  const navigate = useNavigate();
  const [selectedProperty, setSelectedProperty] = useState<(typeof properties)[0] | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);

  const handleBook = (property: typeof properties[0]) => {
    setSelectedProperty(property);
    setBookingOpen(true);
  };

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {properties.map((property) => (
          <PropertyCard 
            key={property.id} 
            property={property} 
            onBook={() => handleBook(property)}
          />
        ))}
      </div>
      
      {selectedProperty && (
        <PropertyBookingModal
          property={selectedProperty}
          open={bookingOpen}
          onClose={() => setBookingOpen(false)}
        />
      )}
    </>
  );
};

export default FeaturedProperties;
