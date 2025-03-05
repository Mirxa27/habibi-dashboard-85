
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Check, DollarSign, Lock, Copy } from "lucide-react";

interface ConnectOtaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const availableChannels = [
  {
    id: "airbnb",
    name: "Airbnb",
    icon: <Globe className="h-4 w-4 text-airbnb" />,
    color: "bg-airbnb",
    textColor: "text-airbnb",
    desc: "Connect to your Airbnb account to import property data, bookings, and financial information."
  },
  {
    id: "booking",
    name: "Booking.com",
    icon: <Globe className="h-4 w-4 text-booking" />,
    color: "bg-booking",
    textColor: "text-booking",
    desc: "Connect to your Booking.com account to import property data, bookings, and financial information."
  },
  {
    id: "expedia",
    name: "Expedia",
    icon: <Globe className="h-4 w-4 text-expedia" />,
    color: "bg-expedia",
    textColor: "text-expedia",
    desc: "Connect to your Expedia account to import property data, bookings, and financial information."
  },
  {
    id: "vrbo",
    name: "VRBO",
    icon: <Globe className="h-4 w-4 text-vrbo" />,
    color: "bg-vrbo",
    textColor: "text-vrbo",
    desc: "Connect to your VRBO account to import property data, bookings, and financial information."
  },
  {
    id: "direct",
    name: "Direct Bookings",
    icon: <DollarSign className="h-4 w-4 text-direct" />,
    color: "bg-direct",
    textColor: "text-direct",
    desc: "Set up direct booking imports to track bookings received directly from guests."
  },
];

export function ConnectOtaModal({ open, onOpenChange }: ConnectOtaModalProps) {
  const [selectedChannel, setSelectedChannel] = useState(availableChannels[0]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  const handleConnect = () => {
    setConnecting(true);
    
    // Simulate connection process
    setTimeout(() => {
      setConnecting(false);
      setShowSuccessMessage(true);
      
      // Reset the form after success
      setTimeout(() => {
        setShowSuccessMessage(false);
        setEmail("");
        setPassword("");
        onOpenChange(false);
      }, 2000);
    }, 1500);
  };
  
  // Generate the auth link URL using the selected channel's ID
  const authLinkUrl = `https://auth.habibistay.com/${selectedChannel.id}`;
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md overflow-hidden">
        <DialogHeader className="text-center">
          <DialogTitle className="text-xl">Connect OTA Channel</DialogTitle>
          <DialogDescription>
            Connect your OTA accounts to import property data
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="auth" className="w-full">
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger value="auth">Credentials</TabsTrigger>
            <TabsTrigger value="link">Auth Link</TabsTrigger>
          </TabsList>
          
          <TabsContent value="auth" className="space-y-4">
            <div className="grid grid-cols-2 gap-2 mb-4">
              {availableChannels.map((channel) => (
                <Button
                  key={channel.id}
                  variant="outline"
                  className={`justify-start h-auto py-2 px-3 border ${selectedChannel.id === channel.id ? 'ring-1 ring-primary' : ''}`}
                  onClick={() => setSelectedChannel(channel)}
                >
                  <div className="flex items-center space-x-2">
                    <div className={`${channel.color} p-1 rounded-full flex items-center justify-center`}>
                      {channel.icon}
                    </div>
                    <div className="text-sm font-medium">{channel.name}</div>
                  </div>
                </Button>
              ))}
            </div>
            
            <div className="mb-6">
              <Badge variant="outline" className={`${selectedChannel.textColor}`}>
                <div className="flex items-center space-x-1">
                  <div className={`${selectedChannel.color} w-2 h-2 rounded-full`}></div>
                  <span>{selectedChannel.name}</span>
                </div>
              </Badge>
              <p className="mt-2 text-sm text-muted-foreground">
                {selectedChannel.desc}
              </p>
            </div>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="email">Email or Username</Label>
                <Input
                  id="email"
                  placeholder={`Your ${selectedChannel.name} account email`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              <div className="space-y-1">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Lock className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                </div>
              </div>
            </div>
            
            <div className="text-xs text-muted-foreground mt-2">
              <p>Your credentials are securely stored and only used to synchronize data from your account.</p>
            </div>
          </TabsContent>
          
          <TabsContent value="link" className="space-y-4">
            <div className="text-center py-4">
              <div className="mb-6">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 mb-4">
                  <Lock className="h-6 w-6 text-primary" />
                </div>
                <h3 className="font-medium">Secure Authentication Link</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Use a secure link to authenticate with {selectedChannel.name} without sharing credentials
                </p>
              </div>
              
              <div className="max-w-xs mx-auto bg-muted/50 rounded-md py-2 px-3 flex items-center justify-between">
                <code className="text-xs">{authLinkUrl}</code>
                <Button size="icon" variant="ghost" className="h-8 w-8">
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
              
              <p className="text-xs text-muted-foreground mt-4">
                Copy this link and open it in your browser while logged into your {selectedChannel.name} account to authorize access.
              </p>
            </div>
          </TabsContent>
        </Tabs>
        
        <DialogFooter>
          {showSuccessMessage ? (
            <div className="w-full flex justify-center py-2">
              <Badge variant="outline" className="bg-green-500/10 border-green-500/20 text-green-600 flex items-center space-x-1 px-3 py-1">
                <Check className="h-3.5 w-3.5" />
                <span>Connected Successfully</span>
              </Badge>
            </div>
          ) : (
            <Button 
              onClick={handleConnect} 
              className="w-full" 
              disabled={connecting || (!email && !password)}
            >
              {connecting ? "Connecting..." : "Connect Account"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
