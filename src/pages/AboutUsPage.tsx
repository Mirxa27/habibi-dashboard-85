import React from "react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { Building, Users, Briefcase, Award, Target, Heart, ArrowRight } from "lucide-react";
import Footer from "@/components/Footer";
import Sara from "@/components/Sara";

const AboutUsPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-[#2957c3]/10 to-white">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              About HabibiStay
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Transforming Riyadh's property management landscape with innovative solutions
              for owners, investors, and guests.
            </p>
          </div>
        </div>
      </section>
      
      {/* Mission Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row items-center">
              <div className="md:w-1/2 mb-8 md:mb-0 md:pr-12">
                <h2 className="text-3xl font-bold text-[#2957c3] mb-6">Our Mission</h2>
                <p className="text-lg text-gray-700 mb-6">
                  At HabibiStay, we are revolutionizing Riyadh's property management industry through cutting-edge technology and exceptional service.
                </p>
                <p className="text-lg text-gray-700 mb-6">
                  Our mission is to create a seamless experience for property owners, investors, and guests while maximizing returns and providing unparalleled hospitality.
                </p>
                <p className="text-lg text-gray-700">
                  We combine local expertise with global standards to elevate Riyadh's property rental market and contribute to Saudi Arabia's Vision 2030 goals for tourism and investment.
                </p>
              </div>
              <div className="md:w-1/2">
                <img
                  src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2670&auto=format&fit=crop"
                  alt="Team working together"
                  className="rounded-xl shadow-lg w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Our Story Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Our Story</h2>
            
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-[#2957c3]/20"></div>
              
              {/* Timeline items */}
              <div className="space-y-12">
                {/* 2020 - Founding */}
                <div className="flex flex-col md:flex-row items-center">
                  <div className="md:w-1/2 md:pr-12 mb-8 md:mb-0 text-right md:text-right">
                    <h3 className="text-2xl font-bold text-[#2957c3] mb-2">2020</h3>
                    <h4 className="text-xl font-semibold text-gray-800 mb-4">The Foundation</h4>
                    <p className="text-gray-600">
                      Abdullah Mirza, a Riyadh property developer, faced challenges with managing his rental properties. He envisioned a tech-driven solution that would optimize income and eliminate management headaches.
                    </p>
                  </div>
                  <div className="z-10 mx-auto md:mx-0">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] flex items-center justify-center">
                      <Building className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="md:w-1/2 md:pl-12 mt-8 md:mt-0">
                    <img
                      src="https://images.unsplash.com/photo-1521791055366-0d553872125f?q=80&w=2669&auto=format&fit=crop"
                      alt="Abdullah Mirza"
                      className="rounded-lg shadow-md w-full h-64 object-cover"
                    />
                  </div>
                </div>
                
                {/* 2021 - Team Formation */}
                <div className="flex flex-col md:flex-row items-center">
                  <div className="md:w-1/2 md:pr-12 mb-8 md:mb-0 md:text-right order-1 md:order-1">
                    <img
                      src="https://images.unsplash.com/photo-1543269865-cbf427effbad?q=80&w=2670&auto=format&fit=crop"
                      alt="HabibiStay Team"
                      className="rounded-lg shadow-md w-full h-64 object-cover"
                    />
                  </div>
                  <div className="z-10 mx-auto md:mx-0 order-0 md:order-2">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] flex items-center justify-center">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="md:w-1/2 md:pl-12 mt-8 md:mt-0 order-2 md:order-3">
                    <h3 className="text-2xl font-bold text-[#2957c3] mb-2">2021</h3>
                    <h4 className="text-xl font-semibold text-gray-800 mb-4">The Team Forms</h4>
                    <p className="text-gray-600">
                      Abdullah partnered with Vladimir Radchenko, a tech entrepreneur, and Anna Miroshenchenko, a hospitality expert. Together, they formed HabibiStay to bridge the gap between technology and property management.
                    </p>
                  </div>
                </div>
                
                {/* 2022 - Growth */}
                <div className="flex flex-col md:flex-row items-center">
                  <div className="md:w-1/2 md:pr-12 mb-8 md:mb-0 md:text-right">
                    <h3 className="text-2xl font-bold text-[#2957c3] mb-2">2022</h3>
                    <h4 className="text-xl font-semibold text-gray-800 mb-4">Rapid Growth</h4>
                    <p className="text-gray-600">
                      The company expanded rapidly, onboarding over 50 premium properties across Riyadh. Our AI-powered pricing and management system was refined, delivering 35% average income increases for property owners.
                    </p>
                  </div>
                  <div className="z-10 mx-auto md:mx-0">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] flex items-center justify-center">
                      <Target className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="md:w-1/2 md:pl-12 mt-8 md:mt-0">
                    <img
                      src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2426&auto=format&fit=crop"
                      alt="Growth Chart"
                      className="rounded-lg shadow-md w-full h-64 object-cover"
                    />
                  </div>
                </div>
                
                {/* 2023 - Present */}
                <div className="flex flex-col md:flex-row items-center">
                  <div className="md:w-1/2 md:pr-12 mb-8 md:mb-0 md:text-right order-1 md:order-1">
                    <img
                      src="https://images.unsplash.com/photo-1551836022-d5d88e9218df?q=80&w=2670&auto=format&fit=crop"
                      alt="Modern Riyadh"
                      className="rounded-lg shadow-md w-full h-64 object-cover"
                    />
                  </div>
                  <div className="z-10 mx-auto md:mx-0 order-0 md:order-2">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] flex items-center justify-center">
                      <Briefcase className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="md:w-1/2 md:pl-12 mt-8 md:mt-0 order-2 md:order-3">
                    <h3 className="text-2xl font-bold text-[#2957c3] mb-2">2023 - Present</h3>
                    <h4 className="text-xl font-semibold text-gray-800 mb-4">Innovation & Expansion</h4>
                    <p className="text-gray-600">
                      Today, HabibiStay manages over 200 properties and has launched an investment platform allowing individuals to invest in Riyadh's thriving property market with minimal capital. Our award-winning AI assistant, Sara, provides 24/7 support to guests and owners.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Leadership Team */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-4">Our Leadership Team</h2>
            <p className="text-center text-gray-600 mb-12 max-w-3xl mx-auto">
              Meet the visionaries behind HabibiStay who combine local expertise, global experience, and technological innovation.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Team Member 1 */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="h-64 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=2670&auto=format&fit=crop"
                    alt="Abdullah Mirza"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800">Abdullah Mirza</h3>
                  <p className="text-[#2957c3] font-medium mb-4">Founder & CEO</p>
                  <p className="text-gray-600 mb-4">
                    A veteran Riyadh property developer with over 15 years of experience in Saudi Arabia's real estate market.
                  </p>
                  <div className="flex space-x-3">
                    <a href="#" className="text-gray-400 hover:text-[#2957c3]">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
                      </svg>
                    </a>
                    <a href="#" className="text-gray-400 hover:text-[#2957c3]">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723 10.1 10.1 0 01-3.127 1.184 4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                      </svg>
                    </a>
                    <a href="#" className="text-gray-400 hover:text-[#2957c3]">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
              
              {/* Team Member 2 */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="h-64 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=2574&auto=format&fit=crop"
                    alt="Vladimir Radchenko"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800">Vladimir Radchenko</h3>
                  <p className="text-[#2957c3] font-medium mb-4">CTO & Co-Founder</p>
                  <p className="text-gray-600 mb-4">
                    Tech entrepreneur with expertise in AI and machine learning, previously founded two successful startups.
                  </p>
                  <div className="flex space-x-3">
                    <a href="#" className="text-gray-400 hover:text-[#2957c3]">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
                      </svg>
                    </a>
                    <a href="#" className="text-gray-400 hover:text-[#2957c3]">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723 10.1 10.1 0 01-3.127 1.184 4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                      </svg>
                    </a>
                    <a href="#" className="text-gray-400 hover:text-[#2957c3]">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
              
              {/* Team Member 3 */}
              <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="h-64 overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=2576&auto=format&fit=crop"
                    alt="Anna Miroshenchenko"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-800">Anna Miroshenchenko</h3>
                  <p className="text-[#2957c3] font-medium mb-4">COO & Co-Founder</p>
                  <p className="text-gray-600 mb-4">
                    Former executive at a luxury hotel chain with 12 years of experience in hospitality and operations management.
                  </p>
                  <div className="flex space-x-3">
                    <a href="#" className="text-gray-400 hover:text-[#2957c3]">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
                      </svg>
                    </a>
                    <a href="#" className="text-gray-400 hover:text-[#2957c3]">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723 10.1 10.1 0 01-3.127 1.184 4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                      </svg>
                    </a>
                    <a href="#" className="text-gray-400 hover:text-[#2957c3]">
                      <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Values */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Our Values</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Value 1 */}
              <div className="bg-white p-8 rounded-xl shadow-md">
                <div className="w-14 h-14 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-6">
                  <Award className="text-[#2957c3] h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-4">Excellence</h3>
                <p className="text-gray-600">
                  We are committed to delivering excellence in every aspect of our service, from property management to guest experiences and investment returns.
                </p>
              </div>
              
              {/* Value 2 */}
              <div className="bg-white p-8 rounded-xl shadow-md">
                <div className="w-14 h-14 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-6">
                  <Target className="text-[#2957c3] h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-4">Innovation</h3>
                <p className="text-gray-600">
                  We constantly innovate with technology to improve property management, enhance guest experiences, and maximize returns for all stakeholders.
                </p>
              </div>
              
              {/* Value 3 */}
              <div className="bg-white p-8 rounded-xl shadow-md">
                <div className="w-14 h-14 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-6">
                  <Heart className="text-[#2957c3] h-7 w-7" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-4">Integrity</h3>
                <p className="text-gray-600">
                  We operate with complete transparency, honesty, and ethical standards in all our dealings with property owners, investors, and guests.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA */}
      <section className="py-16 bg-[#2957c3]">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-6">Join the HabibiStay Family</h2>
            <p className="text-xl text-white/80 mb-8 max-w-3xl mx-auto">
              Whether you're a property owner looking to maximize returns, an investor seeking opportunities, 
              or a guest wanting exceptional accommodations in Riyadh, we're here to serve you.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button size="lg" className="bg-white text-[#2957c3] hover:bg-white/90">
                List Your Property
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/20">
                Explore Investment Opportunities
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/20">
                Book a Stay
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Sara AI Assistant */}
      <Sara />
      
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default AboutUsPage;
