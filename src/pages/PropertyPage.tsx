
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
import { PropertyBookingModal } from "@/components/booking/PropertyBookingModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CurrencyConverter } from "@/components/CurrencyConverter";
import { BedDouble, Bath, Users, Wifi, Home, Car, MapPin, Star, Calendar } from "lucide-react";
import Sara from "@/components/Sara";

// Same properties data as in FeaturedProperties
const properties = [
  {
    id: "p1",
    name: "Al Rajhi Villa",
    location: "Al Olaya, Riyadh",
    description: "Luxurious 5-bedroom villa with private pool and garden, perfect for families. This stunning property offers spacious living areas, modern amenities, and is conveniently located near shopping centers and restaurants.",
    price: 1200,
    perNight: true,
    image: "https://images.unsplash.com/photo-1449157291145-7efd050a4d0e?auto=format&fit=crop&q=80&w=800&h=500",
    rating: 4.9,
    reviews: 127,
    guests: 8,
    bedrooms: 5,
    bathrooms: 4,
    amenities: ["Pool", "Garden", "WiFi", "AC", "Parking", "Kitchen", "Washer", "Dryer", "TV", "BBQ Grill"],
    images: [
      "https://images.unsplash.com/photo-1449157291145-7efd050a4d0e?auto=format&fit=crop&q=80&w=800&h=500",
      "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&q=80&w=800&h=500",
      "https://images.unsplash.com/photo-1460574283810-2aab119d8511?auto=format&fit=crop&q=80&w=800&h=500"
    ]
  },
  {
    id: "p2",
    name: "Downtown Apartment",
    location: "King Fahd Road, Riyadh",
    description: "Modern 2-bedroom apartment in the heart of Riyadh with stunning city views. Featuring contemporary design, floor-to-ceiling windows, and access to building amenities.",
    price: 700,
    perNight: true,
    image: "https://images.unsplash.com/photo-1460574283810-2aab119d8511?auto=format&fit=crop&q=80&w=800&h=500",
    rating: 4.7,
    reviews: 93,
    guests: 4,
    bedrooms: 2,
    bathrooms: 2,
    amenities: ["City View", "Gym", "WiFi", "AC", "Parking", "Kitchen", "TV", "Elevator"],
    images: [
      "https://images.unsplash.com/photo-1460574283810-2aab119d8511?auto=format&fit=crop&q=80&w=800&h=500",
      "https://images.unsplash.com/photo-1496307653780-42ee777d4833?auto=format&fit=crop&q=80&w=800&h=500",
      "https://images.unsplash.com/photo-1431576901776-e539bd916ba2?auto=format&fit=crop&q=80&w=800&h=500"
    ]
  },
  {
    id: "p3",
    name: "Al Olaya Studio",
    location: "Al Olaya, Riyadh",
    description: "Cozy studio apartment near business district, ideal for business travelers. Compact and efficient space with all essentials for a comfortable stay.",
    price: 450,
    perNight: true,
    image: "https://images.unsplash.com/photo-1496307653780-42ee777d4833?auto=format&fit=crop&q=80&w=800&h=500",
    rating: 4.5,
    reviews: 68,
    guests: 2,
    bedrooms: 1,
    bathrooms: 1,
    amenities: ["Business Center", "WiFi", "AC", "Workspace", "Kitchen", "Washer"],
    images: [
      "https://images.unsplash.com/photo-1496307653780-42ee777d4833?auto=format&fit=crop&q=80&w=800&h=500",
      "https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&q=80&w=800&h=500",
      "https://images.unsplash.com/photo-1431576901776-e539bd916ba2?auto=format&fit=crop&q=80&w=800&h=500"
    ]
  }
];

const PropertyPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bookingOpen, setBookingOpen] = useState(false);
  
  // Find the property based on the ID from URL params
  const property = properties.find(p => p.id === id);
  
  if (!property) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Property Not Found</h1>
            <p className="text-muted-foreground mb-6">The property you're looking for doesn't exist or has been removed.</p>
            <Button onClick={() => navigate("/")} className="bg-[#2957c3] hover:bg-[#2957c3]/90">
              Back to Home
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-6">
          {/* Property Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">{property.name}</h1>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <div className="flex items-center">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                <span className="font-medium">{property.rating}</span>
                <span className="mx-1">·</span>
                <span className="text-muted-foreground">{property.reviews} reviews</span>
              </div>
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-1 text-muted-foreground" />
                <span>{property.location}</span>
              </div>
            </div>
          </div>
          
          {/* Property Images */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {property.images.map((image, index) => (
              <div key={index} className={index === 0 ? "col-span-2" : ""}>
                <img 
                  src={image} 
                  alt={`${property.name} - Image ${index + 1}`}
                  className="rounded-lg w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
          
          {/* Property Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Details */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-semibold mb-4">About this place</h2>
              <p className="text-gray-700 mb-6">{property.description}</p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="flex flex-col items-center p-4 border rounded-lg">
                  <Users className="h-6 w-6 mb-2 text-[#2957c3]" />
                  <span className="text-sm text-center">{property.guests} guests</span>
                </div>
                <div className="flex flex-col items-center p-4 border rounded-lg">
                  <BedDouble className="h-6 w-6 mb-2 text-[#2957c3]" />
                  <span className="text-sm text-center">{property.bedrooms} bedrooms</span>
                </div>
                <div className="flex flex-col items-center p-4 border rounded-lg">
                  <Bath className="h-6 w-6 mb-2 text-[#2957c3]" />
                  <span className="text-sm text-center">{property.bathrooms} bathrooms</span>
                </div>
                <div className="flex flex-col items-center p-4 border rounded-lg">
                  <Home className="h-6 w-6 mb-2 text-[#2957c3]" />
                  <span className="text-sm text-center">Entire home</span>
                </div>
              </div>
              
              <h3 className="text-xl font-semibold mb-4">Amenities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                {property.amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center">
                    {amenity === "WiFi" && <Wifi className="h-5 w-5 mr-2 text-[#2957c3]" />}
                    {amenity === "Parking" && <Car className="h-5 w-5 mr-2 text-[#2957c3]" />}
                    {amenity !== "WiFi" && amenity !== "Parking" && (
                      <div className="w-5 h-5 mr-2 rounded-full bg-[#2957c3]/10 flex items-center justify-center">
                        <span className="text-[#2957c3] text-xs">✓</span>
                      </div>
                    )}
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Right Column - Booking Card */}
            <div>
              <div className="sticky top-24 border rounded-lg p-6 shadow-md">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-2xl font-bold">{property.price} SAR</span>
                    <span className="text-gray-500"> / night</span>
                  </div>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                    <span className="font-medium">{property.rating}</span>
                  </div>
                </div>
                
                <div className="text-sm text-muted-foreground mb-4">
                  <CurrencyConverter 
                    amount={property.price} 
                    fromCurrency="SAR" 
                    toCurrency="USD" 
                  />
                </div>
                
                <div className="flex border rounded-md overflow-hidden mb-4">
                  <div className="flex-1 p-3 text-center border-r">
                    <div className="text-xs text-muted-foreground">Check-in</div>
                    <div>Add date</div>
                  </div>
                  <div className="flex-1 p-3 text-center">
                    <div className="text-xs text-muted-foreground">Check-out</div>
                    <div>Add date</div>
                  </div>
                </div>
                
                <div className="border rounded-md p-3 mb-4">
                  <div className="text-xs text-muted-foreground">Guests</div>
                  <div className="flex justify-between items-center">
                    <div>1 guest</div>
                    <Button variant="ghost" size="sm" className="h-8">
                      <Users className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <Button 
                  className="w-full mb-3 bg-[#2957c3] hover:bg-[#2957c3]/90"
                  onClick={() => setBookingOpen(true)}
                >
                  Reserve
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full mb-4"
                  onClick={() => setBookingOpen(true)}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  Check Availability
                </Button>
                
                <div className="text-center text-sm text-muted-foreground">
                  You won't be charged yet
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      {/* Booking Modal */}
      <PropertyBookingModal
        property={property}
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
      />
      
      <Sara />
      <Footer />
    </div>
  );
};

export default PropertyPage;
