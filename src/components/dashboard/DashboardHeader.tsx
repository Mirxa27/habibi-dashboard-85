
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Bell, Search, Plus, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

interface DashboardHeaderProps {
  onConnectOta: () => void;
  onRefreshData: () => void;
}

export function DashboardHeader({ onConnectOta, onRefreshData }: DashboardHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  return (
    <header className={`py-3 px-6 backdrop-blur-md transition-all duration-300 sticky top-0 z-30 ${
      isScrolled ? 'bg-background/80 shadow-sm' : 'bg-transparent'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="relative w-72">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search properties, owners..."
              className="pl-8 h-9 bg-muted/50 border-none"
            />
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <Button 
            variant="outline" 
            size="sm" 
            className="space-x-2"
            onClick={onRefreshData}
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh Data</span>
          </Button>
          
          <Button 
            variant="default" 
            size="sm" 
            className="space-x-2"
            onClick={onConnectOta}
          >
            <Plus className="h-4 w-4" />
            <span>Connect OTA</span>
          </Button>
          
          <div className="relative">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-primary flex items-center justify-center text-[10px] text-white">
                3
              </span>
            </Button>
          </div>
          
          <Avatar className="h-8 w-8 border">
            <AvatarImage src="" />
            <AvatarFallback>PM</AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
