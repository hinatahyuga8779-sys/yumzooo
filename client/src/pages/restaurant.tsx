import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MenuItemCard } from "@/components/menu-item-card";
import { ArrowLeft, Star, Clock, Phone } from "lucide-react";
import type { Restaurant, MenuItem } from "@shared/schema";

export default function RestaurantPage() {
  const { id } = useParams();
  const [activeCategory, setActiveCategory] = useState("appetizers");
  
  const { data: restaurant, isLoading: restaurantLoading } = useQuery<Restaurant>({
    queryKey: ["/api/restaurants", id],
  });

  const { data: menuItems, isLoading: menuLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/restaurants", id, "menu-items"],
  });

  const categories = [
    { id: "appetizers", name: "Appetizers" },
    { id: "main-course", name: "Main Course" },
    { id: "desserts", name: "Desserts" },
    { id: "beverages", name: "Beverages" },
  ];

  if (restaurantLoading) {
    return (
      <div className="mobile-container">
        <div className="min-h-screen bg-background pb-20">
          <div className="gradient-bg p-6">
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="mobile-container">
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center" data-testid="error-state-restaurant">
            <p className="text-muted-foreground mb-4">Restaurant not found</p>
            <Link href="/">
              <Button variant="outline" data-testid="button-go-home">
                Go Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-background pb-20">
        {/* Header */}
        <div className="gradient-bg p-6">
          <div className="flex items-center mb-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="mr-4 text-white" data-testid="button-back">
                <ArrowLeft className="w-6 h-6" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white" data-testid="text-restaurant-name">
                {restaurant.name}
              </h1>
              <p className="text-white/80 text-sm" data-testid="text-restaurant-cuisine">
                {restaurant.cuisine}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 text-white/90 text-sm">
            <div className="flex items-center" data-testid="restaurant-rating">
              <Star className="w-4 h-4 text-yellow-400 mr-1 fill-current" />
              <span>{restaurant.rating} (2.1k reviews)</span>
            </div>
            <div className="flex items-center" data-testid="restaurant-delivery-time">
              <Clock className="w-4 h-4 mr-1" />
              <span>{restaurant.deliveryTime}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-white/90 hover:bg-white/10 p-1"
              data-testid="button-call-restaurant"
            >
              <Phone className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {/* Category Tabs */}
        <div className="bg-card border-b border-border p-4">
          <div className="flex space-x-4 overflow-x-auto">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant="ghost"
                className={`px-6 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
                  activeCategory === category.id
                    ? "tab-active"
                    : "text-muted-foreground hover:bg-muted"
                }`}
                onClick={() => setActiveCategory(category.id)}
                data-testid={`tab-${category.id}`}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>
        
        {/* Menu Items */}
        <div className="p-6 space-y-4">
          {menuLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-card rounded-xl shadow-lg overflow-hidden" data-testid={`skeleton-menu-item-${i}`}>
                <div className="flex">
                  <Skeleton className="w-24 h-24 rounded-l-xl" />
                  <div className="flex-1 p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <div className="flex justify-between">
                      <Skeleton className="h-4 w-1/4" />
                      <Skeleton className="h-8 w-8 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : menuItems && menuItems.length > 0 ? (
            menuItems.map((item) => (
              <MenuItemCard
                key={item.id}
                item={item}
                data-testid={`menu-item-${item.id}`}
              />
            ))
          ) : (
            <div className="text-center py-8" data-testid="empty-state-menu">
              <p className="text-muted-foreground">No menu items available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
