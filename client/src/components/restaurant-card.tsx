import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Star, Clock, MapPin } from "lucide-react";
import type { Restaurant } from "@shared/schema";

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export function RestaurantCard({ restaurant }: RestaurantCardProps) {
  const deliveryFeeText = restaurant.deliveryFee && parseFloat(restaurant.deliveryFee.toString()) > 0 
    ? `₹${restaurant.deliveryFee} delivery`
    : 'Free delivery';

  const deliveryFeeColor = restaurant.deliveryFee && parseFloat(restaurant.deliveryFee.toString()) > 0 
    ? 'text-destructive' 
    : 'text-primary';

  return (
    <Link href={`/restaurant/${restaurant.id}`}>
      <Card className="food-card bg-card rounded-xl shadow-lg overflow-hidden cursor-pointer" data-testid={`restaurant-card-${restaurant.id}`}>
        <img 
          src={restaurant.imageUrl || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"}
          alt={restaurant.name}
          className="w-full h-40 object-cover"
          data-testid={`restaurant-image-${restaurant.id}`}
        />
        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold text-foreground" data-testid={`restaurant-name-${restaurant.id}`}>
              {restaurant.name}
            </h3>
            {restaurant.rating && (
              <div className="flex items-center" data-testid={`restaurant-rating-${restaurant.id}`}>
                <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                <span className="text-sm font-medium">{restaurant.rating}</span>
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-2" data-testid={`restaurant-cuisine-${restaurant.id}`}>
            {restaurant.cuisine}
          </p>
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center text-muted-foreground" data-testid={`restaurant-delivery-time-${restaurant.id}`}>
              <Clock className="w-4 h-4 mr-1" />
              <span>{restaurant.deliveryTime}</span>
            </div>
            <span className={`font-medium ${deliveryFeeColor}`} data-testid={`restaurant-delivery-fee-${restaurant.id}`}>
              {deliveryFeeText}
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
