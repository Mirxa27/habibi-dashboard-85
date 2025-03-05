
import React from "react";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Home, Users, Wallet, Key, Settings, Search, Calendar, Shield, DollarSign, LineChart, Activity, Star } from "lucide-react";
import { Link } from "react-router-dom";
import Footer from "@/components/Footer";

const HowItWorksPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-[#2957c3]/10 to-white">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              How HabibiStay Works
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              A seamless platform for property owners, investors, and guests to connect and thrive in Riyadh's dynamic property market.
            </p>
          </div>
        </div>
      </section>
      
      {/* Three Columns Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {/* Property Owners */}
              <div className="text-center">
                <div className="w-20 h-20 bg-[#2957c3]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Home className="text-[#2957c3] h-10 w-10" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">For Property Owners</h2>
                <p className="text-gray-600 mb-6">
                  Turn your Riyadh property into a profit-generating asset with our comprehensive management solution.
                </p>
                <Link to="/contact">
                  <Button variant="outline" className="border-[#2957c3] text-[#2957c3] hover:bg-[#2957c3] hover:text-white">
                    List Your Property
                  </Button>
                </Link>
              </div>
              
              {/* Investors */}
              <div className="text-center">
                <div className="w-20 h-20 bg-[#2957c3]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Wallet className="text-[#2957c3] h-10 w-10" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">For Investors</h2>
                <p className="text-gray-600 mb-6">
                  Invest in Riyadh's thriving property market with minimal capital and maximize your returns.
                </p>
                <Link to="/contact">
                  <Button variant="outline" className="border-[#2957c3] text-[#2957c3] hover:bg-[#2957c3] hover:text-white">
                    Start Investing
                  </Button>
                </Link>
              </div>
              
              {/* Guests */}
              <div className="text-center">
                <div className="w-20 h-20 bg-[#2957c3]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Users className="text-[#2957c3] h-10 w-10" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">For Guests</h2>
                <p className="text-gray-600 mb-6">
                  Discover exceptional accommodations in Riyadh with personalized service and seamless booking.
                </p>
                <Link to="/contact">
                  <Button variant="outline" className="border-[#2957c3] text-[#2957c3] hover:bg-[#2957c3] hover:text-white">
                    Book a Stay
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Property Owners Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">For Property Owners</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <img 
                  src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=2673&auto=format&fit=crop" 
                  alt="Property listing process" 
                  className="rounded-xl shadow-lg"
                />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#2957c3] mb-6">List Your Property</h3>
                <ol className="space-y-6">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 mt-1">1</div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-800 mb-2">Contact Us</h4>
                      <p className="text-gray-600">Fill out our form or call us to schedule a property evaluation. We'll assess your property's potential on our platform.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 mt-1">2</div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-800 mb-2">Property Setup</h4>
                      <p className="text-gray-600">Our team will photograph your property, create professional listings, and prepare it for guests with premium amenities.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 mt-1">3</div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-800 mb-2">Go Live</h4>
                      <p className="text-gray-600">Your property is listed on our platform and major booking sites. Our AI-powered pricing ensures maximum occupancy and revenue.</p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                  <Settings className="text-[#2957c3] h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Hands-Off Management</h3>
                <p className="text-gray-600">
                  We handle everything from guest communications to maintenance, cleaning, and restocking supplies.
                </p>
              </Card>
              
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                  <DollarSign className="text-[#2957c3] h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Maximized Revenue</h3>
                <p className="text-gray-600">
                  Our AI pricing algorithm adjusts rates based on demand, seasonality, and local events to maximize your income.
                </p>
              </Card>
              
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                  <LineChart className="text-[#2957c3] h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Real-Time Reporting</h3>
                <p className="text-gray-600">
                  Access detailed reports on occupancy, revenue, and guest feedback through our owner dashboard.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>
      
      {/* Investors Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">For Investors</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
              <div className="order-2 md:order-1">
                <h3 className="text-2xl font-bold text-[#2957c3] mb-6">Invest in Properties</h3>
                <ol className="space-y-6">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 mt-1">1</div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-800 mb-2">Create an Account</h4>
                      <p className="text-gray-600">Sign up on our platform and complete the investor verification process with our team.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 mt-1">2</div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-800 mb-2">Browse Opportunities</h4>
                      <p className="text-gray-600">Explore pre-vetted properties in Riyadh with detailed financial projections and historical performance data.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 mt-1">3</div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-800 mb-2">Invest</h4>
                      <p className="text-gray-600">Choose your investment amount, starting from just 10,000 SAR. Complete the secure transaction process.</p>
                    </div>
                  </li>
                </ol>
              </div>
              <div className="order-1 md:order-2">
                <img 
                  src="https://images.unsplash.com/photo-1526948531399-320e7e40f0ca?q=80&w=2670&auto=format&fit=crop" 
                  alt="Investment process" 
                  className="rounded-xl shadow-lg"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                  <Shield className="text-[#2957c3] h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Security</h3>
                <p className="text-gray-600">
                  All properties are legally verified, with investments secured by ownership shares and comprehensive insurance.
                </p>
              </Card>
              
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                  <Activity className="text-[#2957c3] h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">High Returns</h3>
                <p className="text-gray-600">
                  Our properties consistently outperform traditional investments, with average annual returns of 15-20%.
                </p>
              </Card>
              
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                  <Wallet className="text-[#2957c3] h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Liquidity</h3>
                <p className="text-gray-600">
                  Sell your investment shares anytime through our platform's secondary market when you need to cash out.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>
      
      {/* Guests Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">For Guests</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
              <div>
                <img 
                  src="https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=2670&auto=format&fit=crop" 
                  alt="Booking process" 
                  className="rounded-xl shadow-lg"
                />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-[#2957c3] mb-6">Book Your Stay</h3>
                <ol className="space-y-6">
                  <li className="flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 mt-1">1</div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-800 mb-2">Search Properties</h4>
                      <p className="text-gray-600">Browse our curated collection of premium Riyadh properties, filtered by location, amenities, and dates.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 mt-1">2</div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-800 mb-2">Book Online</h4>
                      <p className="text-gray-600">Secure your booking with our transparent pricing and flexible cancellation policies.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 mt-1">3</div>
                    <div>
                      <h4 className="text-xl font-semibold text-gray-800 mb-2">Enjoy Your Stay</h4>
                      <p className="text-gray-600">Access your accommodation with digital keys, and enjoy 24/7 support from our virtual assistant, Sara.</p>
                    </div>
                  </li>
                </ol>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                  <Star className="text-[#2957c3] h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Premium Properties</h3>
                <p className="text-gray-600">
                  All our properties meet strict quality standards, with modern amenities and tasteful decor.
                </p>
              </Card>
              
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                  <Key className="text-[#2957c3] h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Seamless Access</h3>
                <p className="text-gray-600">
                  Self-check-in with digital keys and detailed guides to make your arrival stress-free.
                </p>
              </Card>
              
              <Card className="p-6 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                  <Calendar className="text-[#2957c3] h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Flexible Bookings</h3>
                <p className="text-gray-600">
                  We offer flexible cancellation policies and the ability to extend your stay if needed.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="py-16 bg-[#2957c3]">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-white mb-6">Ready to Get Started?</h2>
            <p className="text-xl text-white/80 mb-8 max-w-3xl mx-auto">
              Whether you're a property owner, investor, or guest, HabibiStay offers a seamless experience tailored to your needs.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Link to="/contact">
                <Button size="lg" className="bg-white text-[#2957c3] hover:bg-white/90">
                  Contact Us Today
                </Button>
              </Link>
              <Link to="/about-us">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/20">
                  Learn More About Us
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default HowItWorksPage;
