import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CartItemProps {
  item: {
    id: string;
    name: string;
    description: string;
    price: number;
    quantity: number;
    imageUrl?: string;
  };
  onUpdateQuantity: (id: string, quantity: number) => void;
}

export function CartItem({ item, onUpdateQuantity }: CartItemProps) {
  const { toast } = useToast();

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity < 0) return;
    
    if (newQuantity === 0) {
      toast({
        title: "Item removed",
        description: `${item.name} has been removed from your cart`,
      });
    }
    
    onUpdateQuantity(item.id, newQuantity);
  };

  return (
    <Card className="p-4" data-testid={`cart-item-${item.id}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-foreground" data-testid={`cart-item-name-${item.id}`}>
          {item.name}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-destructive"
          onClick={() => handleQuantityChange(0)}
          data-testid={`button-remove-item-${item.id}`}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground mb-2" data-testid={`cart-item-description-${item.id}`}>
            {item.description}
          </p>
          <p className="text-lg font-bold text-primary" data-testid={`cart-item-price-${item.id}`}>
            ₹{item.price}
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            className="w-8 h-8 rounded-full"
            onClick={() => handleQuantityChange(item.quantity - 1)}
            disabled={item.quantity <= 1}
            data-testid={`button-decrease-quantity-${item.id}`}
          >
            <Minus className="w-4 h-4" />
          </Button>
          
          <span className="font-bold text-foreground min-w-[2rem] text-center" data-testid={`cart-item-quantity-${item.id}`}>
            {item.quantity}
          </span>
          
          <Button
            variant="outline"
            size="sm"
            className="w-8 h-8 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => handleQuantityChange(item.quantity + 1)}
            data-testid={`button-increase-quantity-${item.id}`}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
