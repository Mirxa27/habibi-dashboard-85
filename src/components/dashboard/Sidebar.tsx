
import { Link } from 'react-router-dom';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Home, PieChart, Building, Calendar, Users, Settings, LogOut, HelpCircle } from "lucide-react";

const mainMenuItems = [
  { 
    title: "Dashboard", 
    url: "/", 
    icon: Home 
  },
  { 
    title: "Properties", 
    url: "/properties", 
    icon: Building 
  },
  { 
    title: "Financial", 
    url: "/financial", 
    icon: PieChart 
  },
  { 
    title: "Bookings", 
    url: "/bookings", 
    icon: Calendar 
  },
  { 
    title: "Owners", 
    url: "/owners", 
    icon: Users 
  },
];

const subsidiaryMenuItems = [
  { 
    title: "Settings", 
    url: "/settings", 
    icon: Settings 
  },
  { 
    title: "Help", 
    url: "/help", 
    icon: HelpCircle 
  },
];

export function DashboardSidebar() {
  return (
    <Sidebar>
      <SidebarHeader className="px-6 py-5">
        <Link to="/" className="flex items-center space-x-2">
          <div className="bg-primary rounded-md w-8 h-8 flex items-center justify-center">
            <span className="text-primary-foreground font-bold">HS</span>
          </div>
          <span className="font-semibold text-lg">Habibi Stay</span>
        </Link>
      </SidebarHeader>
      
      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium px-4 py-2">
            Main
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url} className="flex items-center space-x-3">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium px-4 py-2">
            Secondary
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {subsidiaryMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url} className="flex items-center space-x-3">
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-6 py-4 border-t">
        <Button variant="ghost" className="w-full justify-start text-muted-foreground" size="sm">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
