
import React from "react";
import { MainLayout } from "@/layouts/MainLayout";
import Hero from "@/components/Hero";
import PageSection from "@/components/PageSection";
import BookingForm from "@/components/booking/BookingForm";
import FeaturedProperties from "@/components/booking/FeaturedProperties";
import { DollarSign, Search, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";

const HomePage = () => {
  return (
    <MainLayout>
      <Hero
        title="Turn Your Riyadh Property into a Profit Powerhouse"
        subtitle="Transforming Riyadh's property management landscape with innovative solutions for owners, investors, and guests."
        imageUrl="/lovable-uploads/3a8b0ffd-83af-452b-88e9-2f501ea9f46c.png"
        primaryButtonText="List My Property"
        primaryButtonLink="/owners"
        secondaryButtonText="Invest Now"
        secondaryButtonLink="/how-it-works"
      >
        <BookingForm />
      </Hero>
      
      {/* White space to accommodate the booking form */}
      <div className="h-48 bg-white"></div>
      
      {/* Featured Properties Section */}
      <PageSection 
        title="Featured Properties in Riyadh" 
        background="white"
      >
        <FeaturedProperties />
      </PageSection>
      
      {/* Benefits Section */}
      <PageSection 
        title="Why Choose HabibiStay?" 
        background="gray"
      >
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
      </PageSection>
      
      {/* Call to Action Section */}
      <PageSection background="primary">
        <div className="text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">Ready to Transform Your Property?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of successful property owners who have increased their rental income with HabibiStay.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" className="bg-[#2957c3] hover:bg-[#2957c3]/90">
              List Your Property
            </Button>
            <Button size="lg" variant="outline" className="bg-white text-[#2957c3] hover:bg-gray-100">
              Learn More
            </Button>
          </div>
        </div>
      </PageSection>
    </MainLayout>
  );
};

export default HomePage;
