
import React from "react";
import { cn } from "@/lib/utils";

interface PageSectionProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  background?: "white" | "gray" | "primary" | "dark";
  containerClass?: string;
  titleClass?: string;
  subtitleClass?: string;
}

const PageSection: React.FC<PageSectionProps> = ({
  title,
  subtitle,
  children,
  className,
  background = "white",
  containerClass,
  titleClass,
  subtitleClass,
}) => {
  const bgClass = {
    white: "bg-white",
    gray: "bg-gray-50",
    primary: "bg-primary/10",
    dark: "bg-gray-900 text-white",
  }[background];

  return (
    <section className={cn("py-16 md:py-24", bgClass, className)}>
      <div className={cn("container mx-auto px-6", containerClass)}>
        {(title || subtitle) && (
          <div className="text-center mb-12">
            {title && (
              <h2 className={cn("text-3xl md:text-4xl font-bold mb-4", titleClass)}>
                {title}
              </h2>
            )}
            {subtitle && (
              <p className={cn("text-xl text-muted-foreground max-w-3xl mx-auto", subtitleClass)}>
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
};

export default PageSection;
