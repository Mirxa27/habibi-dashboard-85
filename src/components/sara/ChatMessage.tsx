
import React from "react";
import { Button } from "@/components/ui/button";
import { Message } from "./types";

interface ChatMessageProps {
  message: Message;
  onOptionClick: (option: string) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message, onOptionClick }) => {
  return (
    <div className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
      <div 
        className={`max-w-[80%] rounded-lg p-3 ${
          message.sender === 'user' 
            ? 'bg-[#2957c3] text-white rounded-tr-none shadow-sm' 
            : 'bg-gray-100 text-gray-800 rounded-tl-none shadow-sm'
        }`}
      >
        <p className="text-sm">{message.text}</p>
        
        {/* Quick reply options */}
        {message.options && (
          <div className="mt-3 flex flex-wrap gap-2">
            {message.options.map((option, i) => (
              <button 
                key={i}
                onClick={() => onOptionClick(option)}
                className={`text-xs py-1 px-3 rounded-full transition-colors ${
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
                className="w-full flex items-center justify-center bg-white text-[#2957c3] border-[#2957c3] hover:bg-[#2957c3]/10 transition-colors"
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
  );
};

export default ChatMessage;
