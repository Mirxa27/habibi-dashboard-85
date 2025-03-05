
import React from "react";
import { MainLayout } from "@/layouts/MainLayout";
import Hero from "@/components/Hero";
import PageSection from "@/components/PageSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building, DollarSign, Users, Home } from "lucide-react";

const HowItWorksPage = () => {
  return (
    <MainLayout>
      <Hero
        title="How HabibiStay Works"
        subtitle="Our seamless process for property owners, investors, and guests"
        imageUrl="/lovable-uploads/3a8b0ffd-83af-452b-88e9-2f501ea9f46c.png"
        height="medium"
      />
      
      {/* Process Overview */}
      <PageSection background="white">
        <Tabs defaultValue="owners" className="max-w-4xl mx-auto">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="owners">For Property Owners</TabsTrigger>
            <TabsTrigger value="investors">For Investors</TabsTrigger>
            <TabsTrigger value="guests">For Guests</TabsTrigger>
          </TabsList>
          
          <TabsContent value="owners" className="mt-8">
            <div className="bg-gray-50 p-8 rounded-lg">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mr-4">
                  <Building className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-bold">For Property Owners</h3>
              </div>
              
              <div className="space-y-8">
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    1
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Submit Your Property</h4>
                    <p className="text-gray-600">Fill out a quick online form or schedule a call with our team. We'll assess your property's potential and create a personalized plan.</p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    2
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Listing Optimization</h4>
                    <p className="text-gray-600">We create high-converting listings with professional photography and compelling descriptions, optimized for maximum visibility.</p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    3
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Revenue & Occupancy Growth</h4>
                    <p className="text-gray-600">Our AI-powered dynamic pricing maximizes your nightly rates based on demand, seasonality, and local events.</p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    4
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Stress-Free Management</h4>
                    <p className="text-gray-600">We handle everything - bookings, guest relations, cleaning, maintenance - so you don't have to worry about a thing.</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 text-center">
                <a href="/" className="inline-block px-6 py-3 bg-[#2957c3] text-white rounded-md hover:bg-[#2957c3]/90 transition-colors">
                  Start Earning with HabibiStay
                </a>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="investors" className="mt-8">
            <div className="bg-gray-50 p-8 rounded-lg">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mr-4">
                  <DollarSign className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-bold">For Investors</h3>
              </div>
              
              <div className="space-y-8">
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    1
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Explore Investment Listings</h4>
                    <p className="text-gray-600">Browse our curated selection of short-term rental properties with high yield potential and proven track records.</p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    2
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Secure Your Stake</h4>
                    <p className="text-gray-600">Invest with confidence through our vetted real estate opportunities, with transparent terms and clear expectations.</p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    3
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Hands-Off Asset Management</h4>
                    <p className="text-gray-600">We manage properties entirely, ensuring maximum returns while you focus on other priorities.</p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    4
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Real-Time ROI Tracking</h4>
                    <p className="text-gray-600">Access your personalized dashboard to view earnings and future projections with complete transparency.</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 text-center">
                <a href="/" className="inline-block px-6 py-3 bg-[#2957c3] text-white rounded-md hover:bg-[#2957c3]/90 transition-colors">
                  Invest Now
                </a>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="guests" className="mt-8">
            <div className="bg-gray-50 p-8 rounded-lg">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mr-4">
                  <Home className="h-6 w-6" />
                </div>
                <h3 className="text-2xl font-bold">For Guests</h3>
              </div>
              
              <div className="space-y-8">
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    1
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Search & Filter</h4>
                    <p className="text-gray-600">Find premium vacation rentals that match your preferences and budget through our intuitive search platform.</p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    2
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Secure Booking</h4>
                    <p className="text-gray-600">Book with confidence using our fast and flexible payment options, backed by 24/7 support.</p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    3
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Live the Experience</h4>
                    <p className="text-gray-600">Enjoy a clean, professionally managed property with hotel-level service and amenities.</p>
                  </div>
                </div>
                
                <div className="flex">
                  <div className="flex-shrink-0 w-8 h-8 bg-[#2957c3] text-white rounded-full flex items-center justify-center mr-4 mt-1">
                    4
                  </div>
                  <div>
                    <h4 className="text-xl font-semibold mb-2">Leave a Review</h4>
                    <p className="text-gray-600">Share your experience to help others discover the HabibiStay difference and quality guarantee.</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 text-center">
                <a href="/" className="inline-block px-6 py-3 bg-[#2957c3] text-white rounded-md hover:bg-[#2957c3]/90 transition-colors">
                  Book Your Next Stay
                </a>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </PageSection>
      
      {/* Call to Action */}
      <PageSection background="primary">
        <div className="text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">Ready to Get Started?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Whether you're a property owner, investor, or guest, we're here to help you achieve your goals.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="/contact" className="inline-block px-6 py-3 bg-[#2957c3] text-white rounded-md hover:bg-[#2957c3]/90 transition-colors">
              Contact Us Today
            </a>
          </div>
        </div>
      </PageSection>
    </MainLayout>
  );
};

export default HowItWorksPage;
