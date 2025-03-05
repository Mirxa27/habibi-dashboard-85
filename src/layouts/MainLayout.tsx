
import React from "react";
import { Navbar } from "@/components/Navbar";
import Footer from "@/components/Footer";
import Sara from "@/components/Sara";

interface MainLayoutProps {
  children: React.ReactNode;
  showSara?: boolean;
  className?: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ 
  children, 
  showSara = true,
  className = "" 
}) => {
  return (
    <div className={`flex flex-col min-h-screen bg-gray-50 ${className}`}>
      <Navbar />
      <main className="flex-grow">
        {children}
      </main>
      {showSara && <Sara />}
      <Footer />
    </div>
  );
};
