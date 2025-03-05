
import { Message } from "./types";
import { Home, Calendar, Wallet, Phone, Building, CreditCard } from "lucide-react";
import React from "react";

export const generateSaraResponse = (userInput: string): Message => {
  const lowercaseInput = userInput.toLowerCase();
  
  if (lowercaseInput.includes("book") || lowercaseInput.includes("reservation") || lowercaseInput.includes("stay")) {
    return {
      text: "I'd be happy to help you book a stay! Would you like to book a property in Riyadh? I can show you our available properties or help you with specific dates.",
      sender: "sara",
      options: ["Show available properties", "Check dates", "Ask about pricing"]
    };
  } else if (lowercaseInput.includes("property") || lowercaseInput.includes("list") || lowercaseInput.includes("owner")) {
    return {
      text: "Interested in listing your property with us? Great choice! We handle everything from photography to guest management. Would you like to learn more about our services or schedule a consultation?",
      sender: "sara",
      options: ["Learn about owner services", "Schedule a consultation", "Ask about pricing"]
    };
  } else if (lowercaseInput.includes("invest") || lowercaseInput.includes("return") || lowercaseInput.includes("roi")) {
    return {
      text: "Our investment opportunities offer great returns in Riyadh's booming property market. The minimum investment is 10,000 SAR with average annual returns of 15-20%. Would you like more information?",
      sender: "sara",
      options: ["Investment details", "Current opportunities", "ROI examples"]
    };
  } else if (lowercaseInput.includes("hello") || lowercaseInput.includes("hi") || lowercaseInput.includes("hey")) {
    return {
      text: "Hello! It's great to meet you. I'm Sara, your personal assistant for all things related to our property services. How may I help you today?",
      sender: "sara",
      options: ["Book a stay", "List my property", "Investment options", "Contact support"]
    };
  } else if (lowercaseInput.includes("help") || lowercaseInput.includes("support") || lowercaseInput.includes("assistance")) {
    return {
      text: "I'm here to assist you! Would you like help with booking a property, listing your own property, or learning about investment opportunities?",
      sender: "sara",
      options: ["Booking help", "Listing help", "Investment help", "Contact human support"]
    };
  } else if (lowercaseInput.includes("price") || lowercaseInput.includes("cost") || lowercaseInput.includes("fee")) {
    return {
      text: "Our pricing varies based on location, property type, and season. For listings, we charge a small commission on successful bookings. For investments, the minimum is 10,000 SAR. What specific pricing would you like to know?",
      sender: "sara",
      options: ["Booking prices", "Listing fees", "Investment minimums"]
    };
  } else {
    return {
      text: "I'm here to help with bookings, property listings, or investment opportunities. What are you interested in learning more about?",
      sender: "sara",
      options: ["Book a stay", "List my property", "Investment options", "Ask something else"]
    };
  }
};

export const generateOptionResponse = (
  selectedOption: string, 
  handlePropertyBrowse: () => void,
  handleCheckAvailability: () => void,
  handlePropertyListing: () => void,
  handleScheduleConsultation: () => void,
  handleViewInvestments: () => void,
  handleSpeakToAdvisor: () => void
): Message => {
  if (selectedOption === "Show available properties" || selectedOption === "Book a stay" || selectedOption === "Booking prices") {
    return {
      text: "We have several luxury properties available in Riyadh. Our prices start from 500 SAR per night for apartments and 1,200 SAR for villas, depending on location and amenities.",
      sender: "sara",
      actions: [
        { 
          icon: React.createElement(Building, { size: 16 }), 
          text: "Browse properties", 
          onClick: handlePropertyBrowse 
        },
        { 
          icon: React.createElement(Calendar, { size: 16 }), 
          text: "Check availability", 
          onClick: handleCheckAvailability 
        }
      ]
    };
  } else if (selectedOption === "Learn about owner services" || selectedOption === "List my property" || selectedOption === "Listing fees") {
    return {
      text: "Our property management service increases your rental income by an average of 35%. We handle everything from photography to guest management, maintenance, and cleaning. Our commission is just 10% of booking revenue.",
      sender: "sara",
      actions: [
        { 
          icon: React.createElement(Home, { size: 16 }), 
          text: "List property now", 
          onClick: handlePropertyListing 
        },
        { 
          icon: React.createElement(Calendar, { size: 16 }), 
          text: "Schedule consultation", 
          onClick: handleScheduleConsultation 
        }
      ]
    };
  } else if (selectedOption === "Investment details" || selectedOption === "Investment options" || selectedOption === "Investment minimums") {
    return {
      text: "Invest in Riyadh's property market with as little as 10,000 SAR. Our properties deliver 15-20% annual returns, fully managed by our expert team with quarterly distributions.",
      sender: "sara",
      actions: [
        { 
          icon: React.createElement(CreditCard, { size: 16 }), 
          text: "View opportunities", 
          onClick: handleViewInvestments 
        },
        { 
          icon: React.createElement(Phone, { size: 16 }), 
          text: "Speak to advisor", 
          onClick: handleSpeakToAdvisor 
        }
      ]
    };
  } else if (selectedOption === "Contact support" || selectedOption === "Contact human support") {
    return {
      text: "Our customer support team is available 24/7 to assist you with any questions or concerns. Would you like me to connect you with a support agent?",
      sender: "sara",
      actions: [
        { 
          icon: React.createElement(Phone, { size: 16 }), 
          text: "Call support", 
          onClick: handleSpeakToAdvisor 
        },
        { 
          icon: React.createElement(Calendar, { size: 16 }), 
          text: "Schedule callback", 
          onClick: handleScheduleConsultation 
        }
      ]
    };
  } else if (selectedOption === "Ask something else") {
    return {
      text: "Feel free to ask me anything about our services! I'm here to assist with bookings, property listings, investments, or to connect you with our team.",
      sender: "sara",
      options: ["Tell me about locations", "How does booking work?", "Property management", "Investment process"]
    };
  } else {
    return {
      text: "I'm processing your request for " + selectedOption.toLowerCase() + ". Can you provide more details about what you're looking for?",
      sender: "sara",
      options: ["Talk to human agent", "See FAQ", "Go back to main menu"]
    };
  }
};
