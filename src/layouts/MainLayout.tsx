
import React from "react";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
import Sara from "@/components/Sara";

interface MainLayoutProps {
  children: React.ReactNode;
  showSara?: boolean;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ 
  children, 
  showSara = true 
}) => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      {showSara && <Sara />}
      <Footer />
    </div>
  );
};
