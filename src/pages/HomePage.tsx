
import React from "react";
import { Navbar } from "@/components/Navbar";
import Sara from "@/components/Sara";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Search, CalendarDays, DollarSign } from "lucide-react";
import BookingForm from "@/components/booking/BookingForm";
import FeaturedProperties from "@/components/booking/FeaturedProperties";

const HomePage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section with Riyadh skyline */}
      <section className="relative h-[90vh] min-h-[600px]">
        <div className="absolute inset-0 bg-black/40 z-10"></div>
        <img 
          src="/lovable-uploads/3a8b0ffd-83af-452b-88e9-2f501ea9f46c.png" 
          alt="Riyadh skyline view"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-20 container mx-auto px-6 h-full flex flex-col justify-center">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">
              Turn Your Riyadh Property into a Profit Powerhouse
            </h1>
            <p className="text-xl text-white mb-8 drop-shadow-md">
              Transforming Riyadh's property management landscape with innovative solutions
              for owners, investors, and guests.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="bg-[#2957c3] hover:bg-[#2957c3]/90">
                List My Property
              </Button>
              <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 border-white/50">
                Invest Now
              </Button>
              <Button size="lg" variant="outline" className="bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 border-white/50">
                Book a Stay
              </Button>
            </div>
          </div>
        </div>
        
        {/* Booking Form */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-1/2 z-30 px-6">
          <div className="container mx-auto">
            <BookingForm />
          </div>
        </div>
      </section>
      
      {/* White space to accommodate the booking form */}
      <div className="h-48 bg-white"></div>
      
      {/* Featured Properties Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Featured Properties in Riyadh</h2>
          <FeaturedProperties />
        </div>
      </section>
      
      {/* Benefits Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose HabibiStay?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mb-4">
                <DollarSign className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Higher Income</h3>
              <p className="text-gray-600">Increase your rental income by an average of 35% with our optimized pricing strategy.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mb-4">
                <Search className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Increased Visibility</h3>
              <p className="text-gray-600">Get listed on all major booking platforms and reach a wider audience of potential guests.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mb-4">
                <CalendarDays className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Hands-Off Management</h3>
              <p className="text-gray-600">We handle everything from guest communications to cleaning and maintenance.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mb-4">
                <CalendarDays className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Local Expertise</h3>
              <p className="text-gray-600">Our team of Riyadh property experts ensures your investment thrives in the local market.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Sara AI Assistant */}
      <Sara />
      
      <Footer />
    </div>
  );
};

export default HomePage;
