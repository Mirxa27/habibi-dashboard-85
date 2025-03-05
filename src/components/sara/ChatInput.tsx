
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";

interface ChatInputProps {
  onSendMessage: (message: string) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage }) => {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    onSendMessage(input);
    setInput("");
  };

  return (
    <form onSubmit={handleSubmit} className="p-3 border-t bg-white">
      <div className="flex items-center">
        <Input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 border-gray-200 focus:ring-[#2957c3]"
        />
        <Button 
          type="submit" 
          size="icon" 
          className="ml-2 bg-[#2957c3] hover:bg-[#2957c3]/90 transition-colors"
          disabled={!input.trim()}
        >
          <Send size={18} />
        </Button>
      </div>
    </form>
  );
};

export default ChatInput;
