import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RestaurantCard } from "@/components/restaurant-card";
import { BottomNavigation } from "@/components/bottom-navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { Bell, MapPin, Search, User } from "lucide-react";
import type { Restaurant } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: restaurants, isLoading } = useQuery<Restaurant[]>({
    queryKey: ["/api/restaurants"],
  });

  const categories = [
    { icon: "🍕", name: "Pizza", id: "pizza" },
    { icon: "🍔", name: "Burgers", id: "burgers" },
    { icon: "🍰", name: "Desserts", id: "desserts" },
    { icon: "☕", name: "Coffee", id: "coffee" },
    { icon: "🍛", name: "Indian", id: "indian" },
  ];

  const userInitials = user?.firstName && user?.lastName 
    ? `${user.firstName[0]}${user.lastName[0]}` 
    : "U";

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-background pb-20">
        {/* Header */}
        <div className="gradient-bg p-6 pb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <MapPin className="w-5 h-5 text-white mr-2" data-testid="icon-location" />
              <div>
                <p className="text-white font-medium" data-testid="text-location-primary">
                  {user?.address || "Home"}
                </p>
                <p className="text-white/80 text-sm" data-testid="text-location-secondary">
                  {user?.address || "Please set your location"}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="icon"
                className="relative p-2 text-white hover:bg-white/10"
                data-testid="button-notifications"
              >
                <Bell className="w-6 h-6" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive rounded-full text-xs text-white flex items-center justify-center">
                  3
                </span>
              </Button>
              <Link href="/profile">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center cursor-pointer" data-testid="button-profile">
                  <span className="text-primary font-semibold" data-testid="text-user-initials">
                    {userInitials}
                  </span>
                </div>
              </Link>
            </div>
          </div>
          
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              type="text"
              className="w-full pl-12 p-4 border border-border rounded-xl bg-card focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Search for food, restaurants..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>
        </div>
        
        {/* Categories */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground" data-testid="heading-categories">
              Categories
            </h2>
            <Button variant="link" className="text-primary font-medium p-0" data-testid="link-see-all-categories">
              See all
            </Button>
          </div>
          
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {categories.map((category) => (
              <div key={category.id} className="flex-shrink-0 text-center" data-testid={`category-${category.id}`}>
                <div className="w-16 h-16 bg-accent/20 rounded-full flex items-center justify-center mb-2">
                  <span className="text-2xl" data-testid={`category-icon-${category.id}`}>
                    {category.icon}
                  </span>
                </div>
                <p className="text-xs font-medium text-foreground" data-testid={`category-name-${category.id}`}>
                  {category.name}
                </p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Featured Restaurants */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground" data-testid="heading-popular-restaurants">
              Popular Near You
            </h2>
            <Button variant="link" className="text-primary font-medium p-0" data-testid="link-see-all-restaurants">
              See all
            </Button>
          </div>
          
          <div className="space-y-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-card rounded-xl shadow-lg overflow-hidden" data-testid={`skeleton-restaurant-${i}`}>
                  <Skeleton className="w-full h-40" />
                  <div className="p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <div className="flex justify-between">
                      <Skeleton className="h-3 w-1/4" />
                      <Skeleton className="h-3 w-1/4" />
                    </div>
                  </div>
                </div>
              ))
            ) : restaurants && restaurants.length > 0 ? (
              restaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  data-testid={`restaurant-card-${restaurant.id}`}
                />
              ))
            ) : (
              <div className="text-center py-8" data-testid="empty-state-restaurants">
                <p className="text-muted-foreground">No restaurants available in your area</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => window.location.reload()}
                  data-testid="button-retry"
                >
                  Try Again
                </Button>
              </div>
            )}
          </div>
        </div>
        
        <BottomNavigation activeTab="home" />
      </div>
    </div>
  );
}
