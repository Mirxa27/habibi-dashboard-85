
import { ReactNode, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { DashboardSidebar } from "@/components/dashboard/Sidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { ConnectOtaModal } from "@/components/dashboard/ConnectOtaModal";
import { toast } from "@/components/ui/use-toast";
import { useToast } from "@/components/ui/use-toast";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { toast } = useToast();
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  
  const handleRefreshData = () => {
    toast({
      title: "Data Refresh Initiated",
      description: "Your property data is being updated in the background.",
      duration: 3000,
    });
  };
  
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <DashboardSidebar />
        
        <div className="flex-1 flex flex-col min-h-screen">
          <DashboardHeader 
            onConnectOta={() => setConnectModalOpen(true)}
            onRefreshData={handleRefreshData}
          />
          
          <main className="flex-1 px-6 pb-6">
            {children}
          </main>
        </div>
        
        <ConnectOtaModal 
          open={connectModalOpen} 
          onOpenChange={setConnectModalOpen} 
        />
      </div>
    </SidebarProvider>
  );
}
