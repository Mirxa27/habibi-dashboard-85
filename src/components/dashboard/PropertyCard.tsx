
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Globe, DollarSign, Codepen } from "lucide-react";

interface Channel {
  name: string;
  color: string;
  icon: React.ReactNode;
}

interface PropertyCardProps {
  property: {
    id: string;
    name: string;
    location: string;
    image: string;
    owner: string;
    monthly_income: number;
    occupancy: number;
    channels: string[];
  };
  onClick: (id: string) => void;
}

const CHANNELS: Record<string, Channel> = {
  airbnb: {
    name: "Airbnb",
    color: "bg-airbnb",
    icon: <Globe className="h-3 w-3" />,
  },
  booking: {
    name: "Booking.com",
    color: "bg-booking",
    icon: <Globe className="h-3 w-3" />,
  },
  expedia: {
    name: "Expedia",
    color: "bg-expedia",
    icon: <Globe className="h-3 w-3" />,
  },
  vrbo: {
    name: "VRBO",
    color: "bg-vrbo",
    icon: <Globe className="h-3 w-3" />,
  },
  direct: {
    name: "Direct",
    color: "bg-direct",
    icon: <DollarSign className="h-3 w-3" />,
  },
  other: {
    name: "Other",
    color: "bg-gray-500",
    icon: <Codepen className="h-3 w-3" />,
  }
};

export function PropertyCard({ property, onClick }: PropertyCardProps) {
  return (
    <Card 
      className="overflow-hidden hover-lift cursor-pointer h-full flex flex-col"
      onClick={() => onClick(property.id)}
    >
      <div className="relative h-36 overflow-hidden">
        <img 
          src={property.image} 
          alt={property.name}
          className="object-cover w-full h-full transition-transform duration-500 ease-in-out hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent h-16 pointer-events-none" />
      </div>
      
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <CardTitle className="text-base font-medium leading-tight">
            {property.name}
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {property.owner}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground mt-1">{property.location}</p>
      </CardHeader>
      
      <CardContent className="pb-2 flex-grow">
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm font-medium">Occupancy</span>
              <span className="text-sm">{property.occupancy}%</span>
            </div>
            <Progress value={property.occupancy} className="h-2" />
          </div>
          
          <div>
            <div className="text-sm font-medium mb-1">Monthly Income</div>
            <div className="text-lg font-semibold">
              ${property.monthly_income.toLocaleString()}
            </div>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="pt-2 pb-3 border-t flex flex-wrap gap-1.5">
        {property.channels.map((channelId) => {
          const channel = CHANNELS[channelId] || CHANNELS.other;
          return (
            <div 
              key={channelId}
              className="flex items-center space-x-1 text-xs px-2 py-1 rounded-full bg-secondary"
            >
              <span className={`${channel.color} rounded-full w-2 h-2`}></span>
              <span>{channel.name}</span>
            </div>
          );
        })}
      </CardFooter>
    </Card>
  );
}
