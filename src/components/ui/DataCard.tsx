
import { ReactNode } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { cn } from "@/lib/utils";

interface DataCardProps {
  title: string;
  value?: string | number;
  icon?: ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  children?: ReactNode;
  footer?: ReactNode;
}

export function DataCard({
  title,
  value,
  icon,
  trend,
  className,
  children,
  footer
}: DataCardProps) {
  return (
    <Card className={cn("hover-lift overflow-hidden h-full", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon && <div className="h-4 w-4 text-muted-foreground">{icon}</div>}
      </CardHeader>
      <CardContent>
        {value && (
          <div className="flex items-baseline space-x-3">
            <div className="text-2xl font-semibold">{value}</div>
            {trend && (
              <div className={cn(
                "text-xs font-medium",
                trend.isPositive ? "text-green-500" : "text-red-500"
              )}>
                {trend.isPositive ? "+" : "-"}{Math.abs(trend.value)}%
              </div>
            )}
          </div>
        )}
        {children}
      </CardContent>
      {footer && (
        <CardFooter className="border-t bg-muted/10 py-2">
          {footer}
        </CardFooter>
      )}
    </Card>
  );
}
