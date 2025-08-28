
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Bell, Search, Plus, RefreshCw, Menu } from "lucide-react";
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
    <header className={`py-3 px-4 md:px-6 backdrop-blur-md transition-all duration-300 sticky top-0 z-30 ${
      isScrolled ? 'bg-background/80 shadow-sm' : 'bg-transparent'
    }`}>
      <div className="flex items-center justify-between">
        {/* Mobile sidebar trigger */}
        <div className="flex items-center gap-3">
          <SidebarTrigger className="md:hidden">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Menu className="h-4 w-4" />
            </Button>
          </SidebarTrigger>
          
          {/* Search - Hidden on mobile, shown on tablet+ */}
          <div className="hidden sm:block flex-1 max-w-sm">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search properties, owners..."
                className="pl-8 h-9 bg-muted/50 border-none w-full"
              />
            </div>
          </div>
        </div>
        
        {/* Mobile search button */}
        <div className="sm:hidden flex-1 flex justify-center">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Search className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex items-center space-x-2 md:space-x-4">
          {/* Desktop buttons */}
          <div className="hidden lg:flex items-center space-x-2">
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
          </div>
          
          {/* Mobile/tablet action buttons */}
          <div className="lg:hidden flex items-center space-x-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8"
              onClick={onRefreshData}
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8"
              onClick={onConnectOta}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="relative">
            <Button variant="ghost" size="icon" className="relative h-8 w-8">
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary flex items-center justify-center text-[8px] text-white">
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
