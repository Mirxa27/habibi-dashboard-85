
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Building,
  Users,
  HandCoins,
  Star,
  ArrowRight,
  ChevronRight,
  MapPin,
  Mail,
  Phone,
  Send,
  DollarSign,
} from "lucide-react";
import { CurrencyConverter } from "@/components/CurrencyConverter";
import { Navbar } from "@/components/Navbar";
import { useToast } from "@/components/ui/use-toast";

const HomePage = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      toast({
        title: "Newsletter Subscription",
        description: "You have successfully subscribed to our newsletter!",
        duration: 3000,
      });
      setEmail("");
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      {/* Hero Banner */}
      <section className="relative h-[600px] md:h-[700px] overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1629371997433-d11e6171827d?q=80&w=2574&auto=format&fit=crop')", }}>
          <div className="absolute inset-0 bg-[#2957c3]/60"></div>
        </div>
        <div className="container mx-auto px-6 relative z-10 h-full flex flex-col justify-center items-start text-white">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 max-w-3xl">
            Turn Your Riyadh Property into a Profit Powerhouse
          </h1>
          <p className="text-lg md:text-xl mb-8 max-w-2xl opacity-90">
            HabibiStay lets you maximize your Riyadh property profits with AI-powered management and hassle-free hosting.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button size="lg" onClick={() => navigate("/dashboard")} className="bg-white text-[#2957c3] hover:bg-white/90">
              List My Property <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/20">
              Invest Now
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/20">
              Book a Stay
            </Button>
          </div>
        </div>
      </section>
      
      {/* Key Benefits */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">Our Key Benefits</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Benefit 1 */}
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                <HandCoins className="text-[#2957c3] h-7 w-7" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">Higher Income</h3>
              <p className="text-gray-600">Our AI optimization increases your property's income by up to 40% compared to traditional management.</p>
            </div>
            
            {/* Benefit 2 */}
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                <Building className="text-[#2957c3] h-7 w-7" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">Hands-Off Management</h3>
              <p className="text-gray-600">We handle everything from guest communication to maintenance, allowing you to earn passively.</p>
            </div>
            
            {/* Benefit 3 */}
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                <Users className="text-[#2957c3] h-7 w-7" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">Local Expertise</h3>
              <p className="text-gray-600">Our Riyadh-based team brings deep local knowledge to maximize your property's appeal to travelers.</p>
            </div>
            
            {/* Benefit 4 */}
            <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-[#2957c3]/10 rounded-full flex items-center justify-center mb-4">
                <Star className="text-[#2957c3] h-7 w-7" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-gray-800">5-Star Service</h3>
              <p className="text-gray-600">Our attention to detail and guest experience creates consistently high ratings for your property.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Featured Properties */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4 text-gray-800">Featured Properties</h2>
          <p className="text-center text-gray-600 mb-12 max-w-2xl mx-auto">Discover some of our exceptional properties in Riyadh's most desirable locations</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Property 1 */}
            <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all">
              <div className="h-56 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2575&auto=format&fit=crop" 
                  alt="Al Rajhi Villa" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform" 
                />
              </div>
              <div className="p-6">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-semibold text-gray-800">Al Rajhi Villa</h3>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-current text-yellow-500 text-yellow-500" />
                    <span className="ml-1 text-sm text-gray-600">4.9</span>
                  </div>
                </div>
                <div className="flex items-center mb-4 text-gray-600 text-sm">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span>Al Olaya, Riyadh</span>
                </div>
                <div className="flex justify-between items-center mt-6">
                  <div>
                    <span className="text-[#2957c3] font-semibold text-xl">1,200 SAR</span>
                    <span className="text-gray-500 text-sm ml-1">/ night</span>
                  </div>
                  <CurrencyConverter amount={1200} fromCurrency="SAR" toCurrency="USD" />
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">92%</span> occupancy
                  </div>
                  <Button variant="ghost" size="sm" className="text-[#2957c3]">
                    View Details <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Property 2 */}
            <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all">
              <div className="h-56 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2670&auto=format&fit=crop" 
                  alt="Kingdom Heights Apartment" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform" 
                />
              </div>
              <div className="p-6">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-semibold text-gray-800">Kingdom Heights Apartment</h3>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-current text-yellow-500 text-yellow-500" />
                    <span className="ml-1 text-sm text-gray-600">4.8</span>
                  </div>
                </div>
                <div className="flex items-center mb-4 text-gray-600 text-sm">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span>King Fahd Road, Riyadh</span>
                </div>
                <div className="flex justify-between items-center mt-6">
                  <div>
                    <span className="text-[#2957c3] font-semibold text-xl">850 SAR</span>
                    <span className="text-gray-500 text-sm ml-1">/ night</span>
                  </div>
                  <CurrencyConverter amount={850} fromCurrency="SAR" toCurrency="USD" />
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">85%</span> occupancy
                  </div>
                  <Button variant="ghost" size="sm" className="text-[#2957c3]">
                    View Details <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Property 3 */}
            <div className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all">
              <div className="h-56 overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?q=80&w=2553&auto=format&fit=crop" 
                  alt="Diplomatic Quarter Studio" 
                  className="w-full h-full object-cover hover:scale-105 transition-transform" 
                />
              </div>
              <div className="p-6">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-semibold text-gray-800">Diplomatic Quarter Studio</h3>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 fill-current text-yellow-500 text-yellow-500" />
                    <span className="ml-1 text-sm text-gray-600">4.7</span>
                  </div>
                </div>
                <div className="flex items-center mb-4 text-gray-600 text-sm">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span>Diplomatic Quarter, Riyadh</span>
                </div>
                <div className="flex justify-between items-center mt-6">
                  <div>
                    <span className="text-[#2957c3] font-semibold text-xl">750 SAR</span>
                    <span className="text-gray-500 text-sm ml-1">/ night</span>
                  </div>
                  <CurrencyConverter amount={750} fromCurrency="SAR" toCurrency="USD" />
                </div>
                <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">78%</span> occupancy
                  </div>
                  <Button variant="ghost" size="sm" className="text-[#2957c3]">
                    View Details <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="text-center mt-12">
            <Button className="bg-[#2957c3]">
              View All Properties <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
      
      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-4 text-gray-800">How It Works</h2>
          <p className="text-center text-gray-600 mb-16 max-w-2xl mx-auto">
            Our seamless process makes property management and investment simple
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {/* For Property Owners */}
            <div className="bg-[#2957c3]/5 p-8 rounded-xl">
              <h3 className="text-2xl font-semibold mb-6 text-[#2957c3]">For Property Owners</h3>
              <ul className="space-y-6">
                <li className="flex">
                  <div className="w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 flex-shrink-0">1</div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">List Your Property</h4>
                    <p className="text-sm text-gray-600">Submit your property details and photos through our simple form</p>
                  </div>
                </li>
                <li className="flex">
                  <div className="w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 flex-shrink-0">2</div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">Property Onboarding</h4>
                    <p className="text-sm text-gray-600">Our team prepares your property for optimal guest experiences</p>
                  </div>
                </li>
                <li className="flex">
                  <div className="w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 flex-shrink-0">3</div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">Hands-Off Management</h4>
                    <p className="text-sm text-gray-600">We handle everything while you track performance in your dashboard</p>
                  </div>
                </li>
              </ul>
              <Button className="mt-8 w-full bg-[#2957c3]">Become a Host</Button>
            </div>
            
            {/* For Investors */}
            <div className="bg-[#2957c3]/5 p-8 rounded-xl">
              <h3 className="text-2xl font-semibold mb-6 text-[#2957c3]">For Investors</h3>
              <ul className="space-y-6">
                <li className="flex">
                  <div className="w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 flex-shrink-0">1</div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">Browse Opportunities</h4>
                    <p className="text-sm text-gray-600">Explore vetted Riyadh properties with projected ROI figures</p>
                  </div>
                </li>
                <li className="flex">
                  <div className="w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 flex-shrink-0">2</div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">Invest Securely</h4>
                    <p className="text-sm text-gray-600">Use our secure platform to invest in fractional property shares</p>
                  </div>
                </li>
                <li className="flex">
                  <div className="w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 flex-shrink-0">3</div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">Receive Returns</h4>
                    <p className="text-sm text-gray-600">Earn passive income with quarterly distributions and property appreciation</p>
                  </div>
                </li>
              </ul>
              <Button className="mt-8 w-full bg-[#2957c3]">Start Investing</Button>
            </div>
            
            {/* For Guests */}
            <div className="bg-[#2957c3]/5 p-8 rounded-xl">
              <h3 className="text-2xl font-semibold mb-6 text-[#2957c3]">For Guests</h3>
              <ul className="space-y-6">
                <li className="flex">
                  <div className="w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 flex-shrink-0">1</div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">Find Your Stay</h4>
                    <p className="text-sm text-gray-600">Browse our curated selection of premium Riyadh properties</p>
                  </div>
                </li>
                <li className="flex">
                  <div className="w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 flex-shrink-0">2</div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">Book Easily</h4>
                    <p className="text-sm text-gray-600">Secure your reservation with our simple booking system</p>
                  </div>
                </li>
                <li className="flex">
                  <div className="w-8 h-8 rounded-full bg-[#2957c3] text-white flex items-center justify-center mr-4 flex-shrink-0">3</div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-1">Enjoy Your Experience</h4>
                    <p className="text-sm text-gray-600">Experience 5-star hospitality with 24/7 concierge support</p>
                  </div>
                </li>
              </ul>
              <Button className="mt-8 w-full bg-[#2957c3]">Book a Stay</Button>
            </div>
          </div>
        </div>
      </section>
      
      {/* Testimonials */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">What Our Clients Say</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Testimonial 1 */}
            <div className="bg-white p-8 rounded-xl shadow-md">
              <div className="flex items-center mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-5 w-5 text-yellow-500 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 mb-6 italic">
                "HabibiStay has transformed my Riyadh property investment. My income has increased by 45% compared to traditional long-term rentals, and I don't have to lift a finger."
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-gray-200 mr-4"></div>
                <div>
                  <h4 className="font-semibold text-gray-800">Mohammed Al-Qahtani</h4>
                  <p className="text-sm text-gray-500">Property Owner</p>
                </div>
              </div>
            </div>
            
            {/* Testimonial 2 */}
            <div className="bg-white p-8 rounded-xl shadow-md">
              <div className="flex items-center mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-5 w-5 text-yellow-500 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 mb-6 italic">
                "As a property investor based abroad, HabibiStay gives me peace of mind knowing my Riyadh investments are well-managed. The dashboard provides complete transparency."
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-gray-200 mr-4"></div>
                <div>
                  <h4 className="font-semibold text-gray-800">Sarah Johnson</h4>
                  <p className="text-sm text-gray-500">International Investor</p>
                </div>
              </div>
            </div>
            
            {/* Testimonial 3 */}
            <div className="bg-white p-8 rounded-xl shadow-md">
              <div className="flex items-center mb-4">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-5 w-5 text-yellow-500 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-gray-600 mb-6 italic">
                "My stay at a HabibiStay property exceeded all expectations. The location was perfect and the 24/7 concierge service made my Riyadh business trip smooth and enjoyable."
              </p>
              <div className="flex items-center">
                <div className="w-12 h-12 rounded-full bg-gray-200 mr-4"></div>
                <div>
                  <h4 className="font-semibold text-gray-800">Ahmed Saleh</h4>
                  <p className="text-sm text-gray-500">Business Traveler</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-gray-900 text-white pt-16 pb-8">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            {/* Company Info */}
            <div>
              <h3 className="text-xl font-bold mb-6">HabibiStay</h3>
              <p className="text-gray-400 mb-6">
                Transforming Riyadh's property management landscape with innovative solutions for owners, investors, and guests.
              </p>
              <div className="flex space-x-4">
                {/* Social media icons would go here */}
                <span className="w-10 h-10 rounded-full bg-[#2957c3]/20 flex items-center justify-center"></span>
                <span className="w-10 h-10 rounded-full bg-[#2957c3]/20 flex items-center justify-center"></span>
                <span className="w-10 h-10 rounded-full bg-[#2957c3]/20 flex items-center justify-center"></span>
              </div>
            </div>
            
            {/* Quick Links */}
            <div>
              <h3 className="text-xl font-bold mb-6">Quick Links</h3>
              <ul className="space-y-3">
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Home</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Blog & Insights</a></li>
                <li><a href="#" className="text-gray-400 hover:text-white transition-colors">Contact Us</a></li>
              </ul>
            </div>
            
            {/* Contact Info */}
            <div>
              <h3 className="text-xl font-bold mb-6">Contact Us</h3>
              <ul className="space-y-4">
                <li className="flex items-center">
                  <MapPin className="h-5 w-5 mr-3 text-[#2957c3]" />
                  <span className="text-gray-400">Al Olaya District, Riyadh, Saudi Arabia</span>
                </li>
                <li className="flex items-center">
                  <Mail className="h-5 w-5 mr-3 text-[#2957c3]" />
                  <a href="mailto:info@habibistay.com" className="text-gray-400 hover:text-white transition-colors">info@habibistay.com</a>
                </li>
                <li className="flex items-center">
                  <Phone className="h-5 w-5 mr-3 text-[#2957c3]" />
                  <a href="tel:+966123456789" className="text-gray-400 hover:text-white transition-colors">+966 12 345 6789</a>
                </li>
              </ul>
            </div>
            
            {/* Newsletter */}
            <div>
              <h3 className="text-xl font-bold mb-6">Newsletter</h3>
              <p className="text-gray-400 mb-4">Subscribe to our newsletter for the latest updates and insights.</p>
              <form onSubmit={handleSubscribe} className="flex">
                <Input
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-gray-800 border-gray-700 text-white"
                  required
                />
                <Button type="submit" className="ml-2 bg-[#2957c3]">
                  <Send className="h-5 w-5" />
                </Button>
              </form>
            </div>
          </div>
          
          {/* Bottom bar */}
          <div className="pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
            <p>&copy; {new Date().getFullYear()} HabibiStay. All rights reserved.</p>
          </div>
        </div>
      </footer>
      
      {/* AI Assistant */}
      <div className="fixed bottom-6 right-6 z-50">
        <Button className="h-14 w-14 rounded-full shadow-lg flex items-center justify-center bg-[#2957c3]">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-message-circle">
            <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>
          </svg>
        </Button>
      </div>
    </div>
  );
};

export default HomePage;
