import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Star, Leaf, Flame } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { MenuItem } from "@shared/schema";

interface MenuItemCardProps {
  item: MenuItem;
}

export function MenuItemCard({ item }: MenuItemCardProps) {
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);

  const handleAddToCart = async () => {
    setIsAdding(true);
    try {
      // In a real app, this would dispatch to cart state management
      toast({
        title: "Added to cart",
        description: `${item.name} has been added to your cart`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive",
      });
    } finally {
      setTimeout(() => setIsAdding(false), 500);
    }
  };

  return (
    <Card className="food-card bg-card rounded-xl shadow-lg overflow-hidden" data-testid={`menu-item-card-${item.id}`}>
      <div className="flex">
        <img 
          src={item.imageUrl || "https://images.unsplash.com/photo-1546793665-c74683f339c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"}
          alt={item.name}
          className="w-24 h-24 object-cover rounded-l-xl"
          data-testid={`menu-item-image-${item.id}`}
        />
        <div className="flex-1 p-4">
          <div className="flex justify-between items-start mb-2">
            <div className="flex-1">
              <h3 className="font-bold text-foreground" data-testid={`menu-item-name-${item.id}`}>
                {item.name}
              </h3>
              <p className="text-sm text-muted-foreground" data-testid={`menu-item-description-${item.id}`}>
                {item.description}
              </p>
            </div>
            <div className="flex items-center space-x-2 ml-4">
              <span className="text-lg font-bold text-primary" data-testid={`menu-item-price-${item.id}`}>
                ₹{item.price}
              </span>
              <Button
                size="sm"
                className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white hover:bg-primary/90"
                onClick={handleAddToCart}
                disabled={isAdding || !item.isAvailable}
                data-testid={`button-add-to-cart-${item.id}`}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="flex items-center gap-3 text-sm">
            {item.rating && (
              <div className="flex items-center" data-testid={`menu-item-rating-${item.id}`}>
                <Star className="w-3 h-3 text-yellow-400 fill-current mr-1" />
                <span>{item.rating}</span>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              {item.isBestseller && (
                <Badge variant="secondary" className="bg-green-100 text-green-600 text-xs" data-testid={`menu-item-bestseller-${item.id}`}>
                  <span className="w-2 h-2 bg-green-500 rounded-full mr-1"></span>
                  Bestseller
                </Badge>
              )}
              
              {item.isVegetarian && (
                <div className="flex items-center text-green-600" data-testid={`menu-item-veg-${item.id}`}>
                  <Leaf className="w-3 h-3 mr-1" />
                  <span className="text-xs">Veg</span>
                </div>
              )}
              
              {item.isSpicy && (
                <div className="flex items-center text-red-600" data-testid={`menu-item-spicy-${item.id}`}>
                  <Flame className="w-3 h-3 mr-1" />
                  <span className="text-xs">Spicy</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
