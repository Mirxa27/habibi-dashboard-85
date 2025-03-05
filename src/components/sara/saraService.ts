
import { Message } from "./types";
import { Home, Calendar, Wallet } from "lucide-react";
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
  } else {
    return {
      text: "I'm here to help with bookings, property listings, or investment opportunities. What are you interested in?",
      sender: "sara",
      options: ["Book a stay", "List my property", "Investment options"]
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
  if (selectedOption === "Show available properties" || selectedOption === "Book a stay") {
    return {
      text: "We have several luxury properties available in Riyadh. Would you like to see our villas, apartments, or all available properties?",
      sender: "sara",
      actions: [
        { 
          icon: React.createElement(Home, { size: 16 }), 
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
  } else if (selectedOption === "Learn about owner services" || selectedOption === "List my property") {
    return {
      text: "Our property management service increases your rental income by an average of 35%. We handle everything from photography to guest management, maintenance, and cleaning.",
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
  } else if (selectedOption === "Investment details" || selectedOption === "Investment options") {
    return {
      text: "Invest in Riyadh's property market with as little as 10,000 SAR. Our properties deliver 15-20% annual returns, fully managed by our expert team.",
      sender: "sara",
      actions: [
        { 
          icon: React.createElement(Wallet, { size: 16 }), 
          text: "View opportunities", 
          onClick: handleViewInvestments 
        },
        { 
          icon: React.createElement(Calendar, { size: 16 }), 
          text: "Speak to advisor", 
          onClick: handleSpeakToAdvisor 
        }
      ]
    };
  } else {
    return {
      text: "I'm processing your request for " + selectedOption.toLowerCase() + ". Can you provide more details about what you're looking for?",
      sender: "sara"
    };
  }
};
