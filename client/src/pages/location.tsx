import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Search, MapPin, Navigation, Home, Briefcase } from "lucide-react";
import { Link } from "wouter";

export default function Location() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  const recentLocations = [
    {
      id: "home",
      icon: Home,
      name: "Home",
      address: "123 Main Street, Downtown, City - 400001",
    },
    {
      id: "office",
      icon: Briefcase,
      name: "Office",
      address: "456 Business Park, Tech Hub - 400002",
    },
  ];

  const handleCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log("Location:", position.coords);
          // Here you would typically reverse geocode the coordinates
          setSelectedLocation("current");
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  };

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-background">
        <div className="max-w-sm mx-auto pt-16">
          <div className="flex items-center mb-8 px-6">
            <Link href="/">
              <Button variant="ghost" size="icon" className="mr-4" data-testid="button-back">
                <ArrowLeft className="w-6 h-6" />
              </Button>
            </Link>
            <div>
              <h2 className="text-2xl font-bold text-foreground" data-testid="heading-choose-location">
                Choose Your Location
              </h2>
            </div>
          </div>

          <div className="px-6">
            <p className="text-muted-foreground mb-8 text-center" data-testid="text-location-description">
              Let us know where to deliver your food
            </p>
            
            <div className="space-y-4 mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  type="text"
                  className="w-full pl-12 p-4 border border-border rounded-xl bg-card focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Search for area, street name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  data-testid="input-location-search"
                />
              </div>
              
              <Button
                variant="outline"
                className="w-full p-4 border border-border rounded-xl bg-card hover:bg-muted transition-colors flex items-center justify-start"
                onClick={handleCurrentLocation}
                data-testid="button-current-location"
              >
                <Navigation className="w-5 h-5 text-primary mr-3" />
                <span className="font-medium text-foreground">Use current location</span>
              </Button>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold text-foreground" data-testid="heading-recent-locations">
                Recent Locations
              </h3>
              <div className="space-y-2">
                {recentLocations.map((location) => (
                  <Card
                    key={location.id}
                    className="p-4 border border-border rounded-xl bg-card hover:bg-muted transition-colors cursor-pointer"
                    onClick={() => setSelectedLocation(location.id)}
                    data-testid={`location-card-${location.id}`}
                  >
                    <div className="flex items-start">
                      <location.icon className="w-5 h-5 text-primary mr-3 mt-1" />
                      <div>
                        <p className="font-medium text-foreground" data-testid={`location-name-${location.id}`}>
                          {location.name}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`location-address-${location.id}`}>
                          {location.address}
                        </p>
                      </div>
                      {selectedLocation === location.id && (
                        <div className="ml-auto">
                          <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
            
            <Link href="/">
              <Button
                className="w-full gradient-bg text-primary-foreground font-semibold py-4 px-6 rounded-xl shadow-lg mt-8"
                disabled={!selectedLocation}
                data-testid="button-confirm-location"
              >
                Confirm Location
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
