
import React from "react";
import { MainLayout } from "@/layouts/MainLayout";
import Hero from "@/components/Hero";
import PageSection from "@/components/PageSection";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const founderData = [
  {
    name: "Abdullah Mirza",
    role: "Co-Founder, Tech Innovator & Visionary",
    description: "Oversees product development, AI algorithms, and platform scalability.",
    avatar: null,
  },
  {
    name: "Vladimir Radchenko",
    role: "Co-Founder, Finance Guru",
    description: "Leads strategic investment, ROI analysis, and global financial operations.",
    avatar: null,
  },
  {
    name: "Anna Miroshenchinko",
    role: "Co-Founder, Idea Architect",
    description: "Drives the overall business concept and property management strategy.",
    avatar: null,
  },
];

const AboutUsPage = () => {
  return (
    <MainLayout>
      <Hero
        title="About HabibiStay"
        subtitle="We're revolutionizing property management by offering stress-free hosting for owners, profitable opportunities for investors, and unforgettable experiences for guests."
        imageUrl="/lovable-uploads/3a8b0ffd-83af-452b-88e9-2f501ea9f46c.png"
        height="medium"
      />
      
      {/* Mission Section */}
      <PageSection 
        title="Our Mission" 
        background="white"
      >
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xl italic">
            "To revolutionize property management by offering stress-free hosting for owners, profitable opportunities for investors, and unforgettable experiences for guests."
          </p>
        </div>
      </PageSection>
      
      {/* Founders Section */}
      <PageSection 
        title="Our Story" 
        subtitle="HabibiStay was born out of the vision of three dedicated co-founders"
        background="gray"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {founderData.map((founder, index) => (
            <div key={index} className="bg-white p-8 rounded-lg shadow-sm text-center">
              <Avatar className="h-24 w-24 mx-auto mb-4">
                {founder.avatar && <AvatarImage src={founder.avatar} alt={founder.name} />}
                <AvatarFallback className="text-xl">
                  {founder.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <h3 className="text-xl font-bold mb-2">{founder.name}</h3>
              <p className="text-[#2957c3] mb-4">{founder.role}</p>
              <p className="text-gray-600">{founder.description}</p>
            </div>
          ))}
        </div>
      </PageSection>
      
      {/* Why We Stand Out */}
      <PageSection 
        title="Why We Stand Out" 
        background="white"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">Comprehensive Property Solutions</h3>
            <p>We manage everything from initial listing to final checkout, ensuring a seamless experience for both owners and guests.</p>
          </div>
          
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">AI-Driven Revenue Growth</h3>
            <p>Our sophisticated dynamic pricing models analyze market trends to maximize your property's profits.</p>
          </div>
          
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">Global Reach</h3>
            <p>Your property gets exposure on major platforms like Airbnb, Booking.com, Expedia, and more.</p>
          </div>
          
          <div className="bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-semibold mb-3">Transparent & Secure</h3>
            <p>Real-time dashboards for owners and investors to track earnings and property performance.</p>
          </div>
        </div>
      </PageSection>
      
      {/* Call to Action */}
      <PageSection background="primary">
        <div className="text-center">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">Join HabibiStay</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Be part of our growing community of successful hosts and investors.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="/how-it-works" className="inline-block px-6 py-3 bg-[#2957c3] text-white rounded-md hover:bg-[#2957c3]/90 transition-colors">
              Learn How It Works
            </a>
            <a href="/contact" className="inline-block px-6 py-3 bg-white text-[#2957c3] rounded-md hover:bg-gray-100 transition-colors">
              Contact Us
            </a>
          </div>
        </div>
      </PageSection>
    </MainLayout>
  );
};

export default AboutUsPage;
