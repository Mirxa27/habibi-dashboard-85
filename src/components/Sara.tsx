
import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { MessageCircle, X, Send, Calendar, Home, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Define proper types for message properties
type ActionButton = {
  icon: React.ReactNode;
  text: string;
  onClick: () => void;
};

type Message = {
  text: string;
  sender: "user" | "sara";
  options?: string[];
  actions?: ActionButton[];
};

const Sara = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { text: "Hi there! I'm Sara, your AI assistant. How can I help you today?", sender: "sara" }
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    // Add user message
    setMessages([...messages, { text: input, sender: "user" }]);
    
    // Process user message and respond
    setTimeout(() => {
      let response: Message;
      const lowercaseInput = input.toLowerCase();
      
      if (lowercaseInput.includes("book") || lowercaseInput.includes("reservation") || lowercaseInput.includes("stay")) {
        response = {
          text: "I'd be happy to help you book a stay! Would you like to book a property in Riyadh? I can show you our available properties or help you with specific dates.",
          sender: "sara",
          options: ["Show available properties", "Check dates", "Ask about pricing"]
        };
      } else if (lowercaseInput.includes("property") || lowercaseInput.includes("list") || lowercaseInput.includes("owner")) {
        response = {
          text: "Interested in listing your property with us? Great choice! We handle everything from photography to guest management. Would you like to learn more about our services or schedule a consultation?",
          sender: "sara",
          options: ["Learn about owner services", "Schedule a consultation", "Ask about pricing"]
        };
      } else if (lowercaseInput.includes("invest") || lowercaseInput.includes("return") || lowercaseInput.includes("roi")) {
        response = {
          text: "Our investment opportunities offer great returns in Riyadh's booming property market. The minimum investment is 10,000 SAR with average annual returns of 15-20%. Would you like more information?",
          sender: "sara",
          options: ["Investment details", "Current opportunities", "ROI examples"]
        };
      } else {
        response = {
          text: "I'm here to help with bookings, property listings, or investment opportunities. What are you interested in?",
          sender: "sara",
          options: ["Book a stay", "List my property", "Investment options"]
        };
      }
      
      setMessages(prev => [...prev, response]);
    }, 1000);
    
    setInput("");
  };

  const handleOptionClick = (option: string) => {
    // Handle predefined option clicks
    setMessages([...messages, { text: option, sender: "user" }]);
    
    setTimeout(() => {
      let response: Message;
      
      if (option === "Show available properties" || option === "Book a stay") {
        response = {
          text: "We have several luxury properties available in Riyadh. Would you like to see our villas, apartments, or all available properties?",
          sender: "sara",
          actions: [
            { icon: <Home size={16} />, text: "Browse properties", onClick: () => handlePropertyBrowse() },
            { icon: <Calendar size={16} />, text: "Check availability", onClick: () => handleCheckAvailability() }
          ]
        };
      } else if (option === "Learn about owner services" || option === "List my property") {
        response = {
          text: "Our property management service increases your rental income by an average of 35%. We handle everything from photography to guest management, maintenance, and cleaning.",
          sender: "sara",
          actions: [
            { icon: <Home size={16} />, text: "List property now", onClick: () => handlePropertyListing() },
            { icon: <Calendar size={16} />, text: "Schedule consultation", onClick: () => handleScheduleConsultation() }
          ]
        };
      } else if (option === "Investment details" || option === "Investment options") {
        response = {
          text: "Invest in Riyadh's property market with as little as 10,000 SAR. Our properties deliver 15-20% annual returns, fully managed by our expert team.",
          sender: "sara",
          actions: [
            { icon: <Wallet size={16} />, text: "View opportunities", onClick: () => handleViewInvestments() },
            { icon: <Calendar size={16} />, text: "Speak to advisor", onClick: () => handleSpeakToAdvisor() }
          ]
        };
      } else {
        response = {
          text: "I'm processing your request for " + option.toLowerCase() + ". Can you provide more details about what you're looking for?",
          sender: "sara"
        };
      }
      
      setMessages(prev => [...prev, response]);
    }, 1000);
  };

  // Handlers for action buttons
  const handlePropertyBrowse = () => {
    toast({
      title: "Property Listings",
      description: "Opening property listings page...",
    });
  };

  const handleCheckAvailability = () => {
    toast({
      title: "Check Availability",
      description: "Opening booking calendar...",
    });
  };

  const handlePropertyListing = () => {
    toast({
      title: "List Your Property",
      description: "Opening property listing form...",
    });
  };

  const handleScheduleConsultation = () => {
    toast({
      title: "Consultation",
      description: "Opening consultation scheduler...",
    });
  };

  const handleViewInvestments = () => {
    toast({
      title: "Investment Opportunities",
      description: "Opening investment opportunities page...",
    });
  };

  const handleSpeakToAdvisor = () => {
    toast({
      title: "Investment Advisor",
      description: "Connecting you with an investment advisor...",
    });
  };

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat bubble button */}
      <Button
        onClick={toggleChat}
        className={`rounded-full w-16 h-16 shadow-lg ${
          isOpen ? "bg-red-500 hover:bg-red-600" : "bg-[#2957c3] hover:bg-[#2957c3]/90"
        }`}
        aria-label={isOpen ? "Close chat" : "Open chat with Sara"}
      >
        {isOpen ? <X size={24} /> : <MessageCircle size={24} />}
      </Button>
      
      {/* Chat window */}
      {isOpen && (
        <Card className="absolute bottom-20 right-0 w-[350px] max-h-[500px] shadow-xl flex flex-col overflow-hidden">
          {/* Chat header */}
          <div className="bg-[#2957c3] text-white p-4 flex items-center">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mr-3">
              <span className="text-lg font-semibold">S</span>
            </div>
            <div>
              <h3 className="font-bold">Sara</h3>
              <p className="text-xs text-white/80">AI Assistant</p>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="ml-auto text-white hover:bg-white/20"
              onClick={toggleChat}
            >
              <X size={20} />
            </Button>
          </div>
          
          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[300px]">
            {messages.map((message, index) => (
              <div 
                key={index} 
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.sender === 'user' 
                      ? 'bg-[#2957c3] text-white rounded-tr-none' 
                      : 'bg-gray-100 text-gray-800 rounded-tl-none'
                  }`}
                >
                  <p>{message.text}</p>
                  
                  {/* Quick reply options */}
                  {message.options && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {message.options.map((option, i) => (
                        <button 
                          key={i}
                          onClick={() => handleOptionClick(option)}
                          className={`text-xs py-1 px-3 rounded-full ${
                            message.sender === 'sara' 
                              ? 'bg-[#2957c3] text-white hover:bg-[#2957c3]/80' 
                              : 'bg-white text-[#2957c3] hover:bg-gray-100'
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {/* Action buttons */}
                  {message.actions && (
                    <div className="mt-3 space-y-2">
                      {message.actions.map((action, i) => (
                        <Button 
                          key={i}
                          onClick={action.onClick}
                          variant="outline"
                          className="w-full flex items-center justify-center bg-white text-[#2957c3] border-[#2957c3] hover:bg-[#2957c3]/10"
                          size="sm"
                        >
                          <span className="mr-2">{action.icon}</span>
                          {action.text}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          {/* Chat input */}
          <form onSubmit={handleSendMessage} className="p-3 border-t">
            <div className="flex items-center">
              <Input
                type="text"
                placeholder="Type your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1"
              />
              <Button 
                type="submit" 
                size="icon" 
                className="ml-2 bg-[#2957c3] hover:bg-[#2957c3]/90"
              >
                <Send size={18} />
              </Button>
            </div>
          </form>
        </Card>
      )}
    </div>
  );
};

export default Sara;
