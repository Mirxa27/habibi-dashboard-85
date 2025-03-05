
import { useState } from "react";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { 
  BellRing, 
  Globe, 
  Lock, 
  Save, 
  User,
  CreditCard,
  Percent
} from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

const SettingsPage = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  
  // Profile settings
  const [profileSettings, setProfileSettings] = useState({
    name: "HabibiStay Management",
    email: "admin@habibistay.com",
    phone: "+966 55 123 4567",
    address: "Al Olaya, Riyadh, Saudi Arabia",
    companyName: "HabibiStay Property Management",
    taxNumber: "300555577700003",
    bio: "Premier property management service in Riyadh, specializing in short-term rentals and investment properties."
  });
  
  // Notification settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    smsNotifications: true,
    bookingAlerts: true,
    paymentAlerts: true,
    marketingEmails: false,
    maintenanceAlerts: true
  });
  
  // Commission settings
  const [commissionSettings, setCommissionSettings] = useState({
    standardRate: 15,
    premiumRate: 12,
    longTermRate: 10,
    minFee: 500
  });
  
  const handleProfileUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Profile Updated",
        description: "Your profile information has been saved.",
        duration: 3000,
      });
    }, 1500);
  };
  
  const handleNotificationUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Notification Settings Updated",
        description: "Your notification preferences have been saved.",
        duration: 3000,
      });
    }, 1500);
  };
  
  const handleCommissionUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Commission Settings Updated",
        description: "Your commission rates have been saved.",
        duration: 3000,
      });
    }, 1500);
  };
  
  return (
    <DashboardLayout>
      <div className="fade-in">
        <div className="mb-6 pt-2">
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your account settings and preferences
          </p>
        </div>
        
        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-4">
            <TabsTrigger value="profile">
              <User className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Profile</span>
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <BellRing className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
            <TabsTrigger value="commission">
              <Percent className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Commission</span>
            </TabsTrigger>
            <TabsTrigger value="security">
              <Lock className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Security</span>
            </TabsTrigger>
          </TabsList>
          
          {/* Profile Settings */}
          <TabsContent value="profile" className="mt-6">
            <div className="bg-card rounded-lg border shadow-sm p-6">
              <form onSubmit={handleProfileUpdate}>
                <h2 className="text-lg font-medium mb-4">Profile Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="space-y-2">
                    <Label htmlFor="name">Company Name</Label>
                    <Input 
                      id="name" 
                      value={profileSettings.name}
                      onChange={(e) => setProfileSettings({...profileSettings, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input 
                      id="email" 
                      type="email"
                      value={profileSettings.email}
                      onChange={(e) => setProfileSettings({...profileSettings, email: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input 
                      id="phone" 
                      value={profileSettings.phone}
                      onChange={(e) => setProfileSettings({...profileSettings, phone: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="taxNumber">Tax Registration Number</Label>
                    <Input 
                      id="taxNumber" 
                      value={profileSettings.taxNumber}
                      onChange={(e) => setProfileSettings({...profileSettings, taxNumber: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="space-y-2 mb-6">
                  <Label htmlFor="address">Address</Label>
                  <Input 
                    id="address" 
                    value={profileSettings.address}
                    onChange={(e) => setProfileSettings({...profileSettings, address: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2 mb-6">
                  <Label htmlFor="bio">Company Description</Label>
                  <Textarea 
                    id="bio" 
                    rows={4}
                    value={profileSettings.bio}
                    onChange={(e) => setProfileSettings({...profileSettings, bio: e.target.value})}
                  />
                </div>
                
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </form>
            </div>
          </TabsContent>
          
          {/* Notification Settings */}
          <TabsContent value="notifications" className="mt-6">
            <div className="bg-card rounded-lg border shadow-sm p-6">
              <form onSubmit={handleNotificationUpdate}>
                <h2 className="text-lg font-medium mb-4">Notification Preferences</h2>
                
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="emailNotifications" className="font-medium">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive email notifications for important updates
                      </p>
                    </div>
                    <Switch 
                      id="emailNotifications" 
                      checked={notificationSettings.emailNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, emailNotifications: checked})}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="smsNotifications" className="font-medium">SMS Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive text messages for time-sensitive alerts
                      </p>
                    </div>
                    <Switch 
                      id="smsNotifications" 
                      checked={notificationSettings.smsNotifications}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, smsNotifications: checked})}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="bookingAlerts" className="font-medium">Booking Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when a new booking is made
                      </p>
                    </div>
                    <Switch 
                      id="bookingAlerts" 
                      checked={notificationSettings.bookingAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, bookingAlerts: checked})}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="paymentAlerts" className="font-medium">Payment Alerts</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications for payments and disbursements
                      </p>
                    </div>
                    <Switch 
                      id="paymentAlerts" 
                      checked={notificationSettings.paymentAlerts}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, paymentAlerts: checked})}
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="marketingEmails" className="font-medium">Marketing Emails</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive newsletters and promotional content
                      </p>
                    </div>
                    <Switch 
                      id="marketingEmails" 
                      checked={notificationSettings.marketingEmails}
                      onCheckedChange={(checked) => setNotificationSettings({...notificationSettings, marketingEmails: checked})}
                    />
                  </div>
                </div>
                
                <div className="mt-6">
                  <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Preferences
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </TabsContent>
          
          {/* Commission Settings */}
          <TabsContent value="commission" className="mt-6">
            <div className="bg-card rounded-lg border shadow-sm p-6">
              <form onSubmit={handleCommissionUpdate}>
                <h2 className="text-lg font-medium mb-4">Commission Rates</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="space-y-2">
                    <Label htmlFor="standardRate">Standard Rate (%)</Label>
                    <Input 
                      id="standardRate" 
                      type="number"
                      min="0"
                      max="100"
                      value={commissionSettings.standardRate}
                      onChange={(e) => setCommissionSettings({...commissionSettings, standardRate: Number(e.target.value)})}
                    />
                    <p className="text-xs text-muted-foreground">Default commission for most properties</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="premiumRate">Premium Rate (%)</Label>
                    <Input 
                      id="premiumRate" 
                      type="number"
                      min="0"
                      max="100"
                      value={commissionSettings.premiumRate}
                      onChange={(e) => setCommissionSettings({...commissionSettings, premiumRate: Number(e.target.value)})}
                    />
                    <p className="text-xs text-muted-foreground">For high-volume or exclusive properties</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="longTermRate">Long-term Rate (%)</Label>
                    <Input 
                      id="longTermRate" 
                      type="number"
                      min="0"
                      max="100"
                      value={commissionSettings.longTermRate}
                      onChange={(e) => setCommissionSettings({...commissionSettings, longTermRate: Number(e.target.value)})}
                    />
                    <p className="text-xs text-muted-foreground">For bookings longer than 30 days</p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="minFee">Minimum Fee (SAR)</Label>
                    <Input 
                      id="minFee" 
                      type="number"
                      min="0"
                      value={commissionSettings.minFee}
                      onChange={(e) => setCommissionSettings({...commissionSettings, minFee: Number(e.target.value)})}
                    />
                    <p className="text-xs text-muted-foreground">Minimum charge regardless of booking value</p>
                  </div>
                </div>
                
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Rates
                    </>
                  )}
                </Button>
              </form>
            </div>
          </TabsContent>
          
          {/* Security Settings */}
          <TabsContent value="security" className="mt-6">
            <div className="bg-card rounded-lg border shadow-sm p-6">
              <h2 className="text-lg font-medium mb-4">Security Settings</h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-medium mb-2">Change Password</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input id="currentPassword" type="password" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input id="newPassword" type="password" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input id="confirmPassword" type="password" />
                    </div>
                    <Button>
                      <Lock className="h-4 w-4 mr-2" />
                      Update Password
                    </Button>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-base font-medium mb-2">Two-Factor Authentication</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Add an extra layer of security to your account by enabling two-factor authentication.
                  </p>
                  <Button variant="outline">
                    <div className="h-4 w-4 mr-2 rounded-full bg-green-500"></div>
                    Two-Factor Authentication is Enabled
                  </Button>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-base font-medium mb-2">Connected Accounts</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Manage the OTA accounts connected to your HabibiStay dashboard.
                  </p>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-airbnb flex items-center justify-center text-white">
                          <Globe className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Airbnb</p>
                          <p className="text-xs text-muted-foreground">Connected on Jan 15, 2023</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">Reconnect</Button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full bg-booking flex items-center justify-center text-white">
                          <Globe className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-medium">Booking.com</p>
                          <p className="text-xs text-muted-foreground">Connected on Feb 3, 2023</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">Reconnect</Button>
                    </div>
                  </div>
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-base font-medium mb-2">Payment Methods</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Manage your payment methods and preferences.
                  </p>
                  <Button variant="outline">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Manage Payment Methods
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
