
import React from "react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { Building, Users, CreditCard, CheckCircle, BookOpen, ArrowRight } from "lucide-react";

const HowItWorksPage = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-gradient-to-b from-[#2957c3]/10 to-white">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              How HabibiStay Works
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Our seamless process makes property management and investment simple in Riyadh's 
              dynamic market.
            </p>
          </div>
        </div>
      </section>
      
      {/* For Property Owners */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row items-center mb-16">
              <div className="md:w-1/2 mb-8 md:mb-0 md:pr-12">
                <h2 className="text-3xl font-bold text-[#2957c3] mb-4">For Property Owners</h2>
                <p className="text-lg text-gray-600 mb-6">
                  Turn your Riyadh property into a profit-generating asset with 
                  our comprehensive management solutions.
                </p>
                <div className="space-y-8">
                  <div className="flex">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] text-white flex items-center justify-center flex-shrink-0 mr-4">
                      <span className="font-bold">1</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">List Your Property</h3>
                      <p className="text-gray-600">
                        Submit your property details through our simple form. Our team will review and contact you within 24 hours.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] text-white flex items-center justify-center flex-shrink-0 mr-4">
                      <span className="font-bold">2</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Professional Onboarding</h3>
                      <p className="text-gray-600">
                        We'll professionally photograph your property, create optimized listings, and prepare it for guest stays.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] text-white flex items-center justify-center flex-shrink-0 mr-4">
                      <span className="font-bold">3</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Hands-Off Management</h3>
                      <p className="text-gray-600">
                        We handle everything from guest communication to cleaning and maintenance while you track performance.
                      </p>
                    </div>
                  </div>
                  
                  <Button className="bg-[#2957c3]">
                    Become a Host <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="md:w-1/2">
                <div className="bg-gray-100 rounded-xl overflow-hidden shadow-md">
                  <img 
                    src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2575&auto=format&fit=crop" 
                    alt="Riyadh property" 
                    className="w-full h-80 object-cover"
                  />
                  <div className="p-6 bg-white">
                    <div className="flex items-center mb-4">
                      <Building className="h-6 w-6 text-[#2957c3] mr-2" />
                      <h3 className="text-xl font-semibold">Property Management Dashboard</h3>
                    </div>
                    <p className="text-gray-600 mb-4">
                      Track your property's performance, occupancy rates, and earnings in real-time through our intuitive dashboard.
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-center text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span>Real-time booking updates</span>
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span>Financial reporting and analytics</span>
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span>Maintenance request tracking</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* For Investors */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col-reverse md:flex-row items-center">
              <div className="md:w-1/2 mt-8 md:mt-0 md:pr-12">
                <div className="bg-white rounded-xl overflow-hidden shadow-md">
                  <img 
                    src="https://images.unsplash.com/photo-1444653614773-995cb1ef9efa?q=80&w=2544&auto=format&fit=crop" 
                    alt="Investment opportunity" 
                    className="w-full h-80 object-cover"
                  />
                  <div className="p-6">
                    <div className="flex items-center mb-4">
                      <CreditCard className="h-6 w-6 text-[#2957c3] mr-2" />
                      <h3 className="text-xl font-semibold">Investment Portal</h3>
                    </div>
                    <p className="text-gray-600 mb-4">
                      Our investment platform provides complete transparency and real-time tracking of your property investments.
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-center text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span>Detailed ROI projections</span>
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span>Quarterly performance reports</span>
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span>Secure investment management</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
              <div className="md:w-1/2">
                <h2 className="text-3xl font-bold text-[#2957c3] mb-4">For Investors</h2>
                <p className="text-lg text-gray-600 mb-6">
                  Invest in Riyadh's thriving property market without the hassle of full ownership.
                </p>
                <div className="space-y-8">
                  <div className="flex">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] text-white flex items-center justify-center flex-shrink-0 mr-4">
                      <span className="font-bold">1</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Browse Opportunities</h3>
                      <p className="text-gray-600">
                        Explore our curated selection of vetted Riyadh properties with detailed ROI projections.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] text-white flex items-center justify-center flex-shrink-0 mr-4">
                      <span className="font-bold">2</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Invest Securely</h3>
                      <p className="text-gray-600">
                        Use our secure platform to invest in fractional property shares with minimal capital required.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] text-white flex items-center justify-center flex-shrink-0 mr-4">
                      <span className="font-bold">3</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Receive Returns</h3>
                      <p className="text-gray-600">
                        Earn passive income with quarterly distributions and benefit from property appreciation.
                      </p>
                    </div>
                  </div>
                  
                  <Button className="bg-[#2957c3]">
                    Start Investing <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* For Guests */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row items-center">
              <div className="md:w-1/2 mb-8 md:mb-0 md:pr-12">
                <h2 className="text-3xl font-bold text-[#2957c3] mb-4">For Guests</h2>
                <p className="text-lg text-gray-600 mb-6">
                  Experience premium accommodations in Riyadh with exceptional service and local insights.
                </p>
                <div className="space-y-8">
                  <div className="flex">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] text-white flex items-center justify-center flex-shrink-0 mr-4">
                      <span className="font-bold">1</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Find Your Perfect Stay</h3>
                      <p className="text-gray-600">
                        Browse our collection of premium properties in Riyadh's most desirable locations.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] text-white flex items-center justify-center flex-shrink-0 mr-4">
                      <span className="font-bold">2</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Book with Ease</h3>
                      <p className="text-gray-600">
                        Use our simple booking system with transparent pricing in both SAR and USD.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex">
                    <div className="w-12 h-12 rounded-full bg-[#2957c3] text-white flex items-center justify-center flex-shrink-0 mr-4">
                      <span className="font-bold">3</span>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800 mb-2">Enjoy Premium Experience</h3>
                      <p className="text-gray-600">
                        Relax with our 5-star hospitality, 24/7 concierge support, and local recommendations.
                      </p>
                    </div>
                  </div>
                  
                  <Button className="bg-[#2957c3]">
                    Book a Stay <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="md:w-1/2">
                <div className="bg-gray-100 rounded-xl overflow-hidden shadow-md">
                  <img 
                    src="https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2570&auto=format&fit=crop" 
                    alt="Guest experience" 
                    className="w-full h-80 object-cover"
                  />
                  <div className="p-6 bg-white">
                    <div className="flex items-center mb-4">
                      <Users className="h-6 w-6 text-[#2957c3] mr-2" />
                      <h3 className="text-xl font-semibold">Guest Experience</h3>
                    </div>
                    <p className="text-gray-600 mb-4">
                      Our guest app provides everything you need for a seamless stay in Riyadh.
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-center text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span>Digital check-in and property access</span>
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span>Local recommendations and guides</span>
                      </li>
                      <li className="flex items-center text-gray-600">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                        <span>24/7 support through Sara, our AI concierge</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* FAQ Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Frequently Asked Questions</h2>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">How does HabibiStay increase my property's income?</h3>
                <p className="text-gray-600">
                  Our AI-driven pricing algorithm optimizes your rates based on market demand, local events, and seasonal trends. Combined with professional photography, optimized listings across multiple platforms, and exceptional guest experiences, we typically increase property incomes by 30-40% compared to traditional management.
                </p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">What are the minimum requirements for listing my property?</h3>
                <p className="text-gray-600">
                  Properties should be in good condition, fully furnished, and located in desirable Riyadh neighborhoods. We typically work with properties that can generate at least 5,000 SAR monthly in rental income, but we evaluate each property individually.
                </p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">How does the investment process work?</h3>
                <p className="text-gray-600">
                  After creating an account, you can browse available investment opportunities, review detailed projections, and invest starting from 10,000 SAR. Investments are secured through legal agreements, and returns are distributed quarterly with complete transparency through your investor dashboard.
                </p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">How does payment work for international travelers?</h3>
                <p className="text-gray-600">
                  We display prices in SAR but process payments in USD through PayPal for international travelers. Our real-time currency converter ensures transparency in the conversion process, and guests can see both currencies before booking.
                </p>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Is there a minimum stay requirement?</h3>
                <p className="text-gray-600">
                  Minimum stays vary by property and season, typically ranging from 2-5 nights. For longer stays of 30+ nights, we offer special monthly rates with additional amenities and services.
                </p>
              </div>
            </div>
            
            <div className="mt-12 text-center">
              <p className="text-gray-600 mb-4">
                Have more questions? Contact our team for personalized assistance.
              </p>
              <Button className="bg-[#2957c3]">
                Contact Us <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer would go here, but we'll create a reusable Footer component later */}
    </div>
  );
};

export default HowItWorksPage;
