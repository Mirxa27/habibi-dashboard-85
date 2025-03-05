
import React from "react";
import { MainLayout } from "@/layouts/MainLayout";
import Hero from "@/components/Hero";
import PageSection from "@/components/PageSection";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Mail, Phone, MapPin, Clock } from "lucide-react";

const ContactPage = () => {
  return (
    <MainLayout>
      <Hero
        title="Contact Us"
        subtitle="Our 24/7 support team is here to address your inquiries and concerns"
        imageUrl="/lovable-uploads/3a8b0ffd-83af-452b-88e9-2f501ea9f46c.png"
        height="small"
      />
      
      <PageSection background="white">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Get in Touch</h2>
            <p className="text-gray-600 mb-8">
              Whether you're a property owner looking to maximize your rental income, an investor interested in our opportunities, or a guest planning your next stay, we're here to help.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Visit Us</h3>
                  <p className="text-gray-600">123 Business Avenue, Al Olaya District</p>
                  <p className="text-gray-600">Riyadh, Saudi Arabia</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Call Us</h3>
                  <p className="text-gray-600">+966-55-0800-669</p>
                  <p className="text-gray-600">Mon-Fri, 9am-6pm GMT+3</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Email Us</h3>
                  <p className="text-gray-600">info@habibistay.com</p>
                  <p className="text-gray-600">support@habibistay.com</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="w-12 h-12 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center mr-4 flex-shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Our Hours</h3>
                  <p className="text-gray-600">Office: Monday-Friday, 9am-6pm</p>
                  <p className="text-gray-600">Support: 24/7, 365 days</p>
                </div>
              </div>
            </div>
            
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Connect With Us</h3>
              <div className="flex space-x-4">
                <a href="#" className="w-10 h-10 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center hover:bg-[#2957c3] hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-facebook">
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center hover:bg-[#2957c3] hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-twitter">
                    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center hover:bg-[#2957c3] hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-instagram">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"></rect>
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"></line>
                  </svg>
                </a>
                <a href="#" className="w-10 h-10 bg-[#2957c3]/10 text-[#2957c3] rounded-full flex items-center justify-center hover:bg-[#2957c3] hover:text-white transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-linkedin">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                    <rect width="4" height="12" x="2" y="9"></rect>
                    <circle cx="4" cy="4" r="2"></circle>
                  </svg>
                </a>
              </div>
            </div>
          </div>
          
          {/* Contact Form */}
          <div className="bg-gray-50 p-8 rounded-lg">
            <h2 className="text-2xl font-bold mb-6">Send Us a Message</h2>
            <form className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" placeholder="John Doe" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" placeholder="john@example.com" />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" placeholder="+966 5X XXX XXXX" />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input id="subject" placeholder="How can we help you?" />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" placeholder="Please provide details about your inquiry..." rows={5} />
              </div>
              
              <Button type="submit" className="w-full bg-[#2957c3] hover:bg-[#2957c3]/90">
                Send Message
              </Button>
            </form>
          </div>
        </div>
      </PageSection>
      
      {/* Map Section */}
      <div className="h-[400px] bg-gray-200 w-full relative">
        <div className="absolute inset-0 flex items-center justify-center">
          <p className="text-lg text-gray-600">Interactive Map Will Be Displayed Here</p>
        </div>
      </div>
      
      {/* FAQ Section */}
      <PageSection title="Frequently Asked Questions" background="gray">
        <div className="max-w-3xl mx-auto">
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold mb-2">How do I submit my property?</h3>
              <p className="text-gray-600">Use our Submit Your Property Form; we'll guide you through setup and listing.</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold mb-2">How are nightly rates determined?</h3>
              <p className="text-gray-600">Our AI algorithm checks local demand, seasonality, and competitor pricing daily to ensure optimal rates.</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold mb-2">Is my investment safe?</h3>
              <p className="text-gray-600">Yes. We offer secure investment tracking, plus diverse property options to mitigate risk.</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <h3 className="text-lg font-semibold mb-2">How do I cancel my booking?</h3>
              <p className="text-gray-600">Visit My Bookings or contact support. Refund policies vary by booking type.</p>
            </div>
          </div>
          
          <div className="text-center mt-8">
            <a href="#" className="text-[#2957c3] font-medium hover:underline">
              View All Frequently Asked Questions
            </a>
          </div>
        </div>
      </PageSection>
    </MainLayout>
  );
};

export default ContactPage;
