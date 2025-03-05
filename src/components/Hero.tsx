
import React from "react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface HeroProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  primaryButtonText?: string;
  primaryButtonLink?: string;
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
  overlay?: boolean;
  height?: "small" | "medium" | "large";
  children?: React.ReactNode;
}

const Hero: React.FC<HeroProps> = ({
  title,
  subtitle,
  imageUrl,
  primaryButtonText,
  primaryButtonLink,
  secondaryButtonText,
  secondaryButtonLink,
  overlay = true,
  height = "large",
  children,
}) => {
  const navigate = useNavigate();

  const heightClass = {
    small: "h-[50vh] min-h-[400px]",
    medium: "h-[70vh] min-h-[500px]",
    large: "h-[90vh] min-h-[600px]",
  }[height];

  const handlePrimaryClick = () => {
    if (primaryButtonLink) {
      navigate(primaryButtonLink);
    }
  };

  const handleSecondaryClick = () => {
    if (secondaryButtonLink) {
      navigate(secondaryButtonLink);
    }
  };

  return (
    <div className={`relative ${heightClass}`}>
      {overlay && <div className="absolute inset-0 bg-black/40 z-10"></div>}
      <img 
        src={imageUrl} 
        alt={title}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="relative z-20 container mx-auto px-6 h-full flex flex-col justify-center">
        <div className="max-w-3xl">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">
            {title}
          </h1>
          <p className="text-xl text-white mb-8 drop-shadow-md">
            {subtitle}
          </p>
          {(primaryButtonText || secondaryButtonText) && (
            <div className="flex flex-wrap gap-4">
              {primaryButtonText && (
                <Button 
                  size="lg" 
                  className="bg-[#2957c3] hover:bg-[#2957c3]/90"
                  onClick={handlePrimaryClick}
                >
                  {primaryButtonText}
                </Button>
              )}
              {secondaryButtonText && (
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 border-white/50"
                  onClick={handleSecondaryClick}
                >
                  {secondaryButtonText}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
      {children && (
        <div className="absolute bottom-0 left-0 right-0 translate-y-1/2 z-30 px-6">
          <div className="container mx-auto">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

export default Hero;
