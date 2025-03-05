
import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MessageCircle, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ChatMessage from "./sara/ChatMessage";
import ChatInput from "./sara/ChatInput";
import { Message } from "./sara/types";
import { generateSaraResponse, generateOptionResponse } from "./sara/saraService";

const Sara = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { text: "Hi there! I'm Sara, your AI assistant. How can I help you today?", sender: "sara" }
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleSendMessage = (text: string) => {
    // Add user message
    setMessages([...messages, { text, sender: "user" }]);
    
    // Process user message and respond with delay for natural feel
    setTimeout(() => {
      const response = generateSaraResponse(text);
      setMessages(prev => [...prev, response]);
    }, 1000);
  };

  const handleOptionClick = (option: string) => {
    // Handle predefined option clicks
    setMessages([...messages, { text: option, sender: "user" }]);
    
    setTimeout(() => {
      const response = generateOptionResponse(
        option,
        handlePropertyBrowse,
        handleCheckAvailability,
        handlePropertyListing,
        handleScheduleConsultation,
        handleViewInvestments,
        handleSpeakToAdvisor
      );
      
      setMessages(prev => [...prev, response]);
    }, 1000);
  };

  // Action button handlers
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
              <ChatMessage 
                key={index} 
                message={message} 
                onOptionClick={handleOptionClick} 
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
          
          {/* Chat input */}
          <ChatInput onSendMessage={handleSendMessage} />
        </Card>
      )}
    </div>
  );
};

export default Sara;
