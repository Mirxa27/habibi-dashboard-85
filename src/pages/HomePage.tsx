import React from "react";
import { Navbar } from "@/components/Navbar";
import Sara from "@/components/Sara";
import Footer from "@/components/Footer";

const HomePage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Main content sections of HomePage */}
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-[#2957c3]/10 to-white">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Welcome to HabibiStay
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Transforming Riyadh's property management landscape with innovative solutions
              for owners, investors, and guests.
            </p>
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
