import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { CartItem } from "@/components/cart-item";
import { ArrowLeft, Plus } from "lucide-react";

// Mock cart data - in real app this would come from state management
const mockCartItems = [
  {
    id: "1",
    name: "Crispy Chicken Wings",
    description: "Spicy chicken wings with ranch dip",
    price: 299,
    quantity: 1,
    imageUrl: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
  },
  {
    id: "2",
    name: "Margherita Pizza",
    description: "Fresh mozzarella, tomato, basil",
    price: 449,
    quantity: 1,
    imageUrl: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300",
  },
];

export default function Cart() {
  const [cartItems, setCartItems] = useState(mockCartItems);

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity === 0) {
      setCartItems(items => items.filter(item => item.id !== id));
    } else {
      setCartItems(items =>
        items.map(item =>
          item.id === id ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = 49;
  const tax = Math.round(subtotal * 0.09);
  const discount = 75;
  const total = subtotal + deliveryFee + tax - discount;

  if (cartItems.length === 0) {
    return (
      <div className="mobile-container">
        <div className="min-h-screen bg-background">
          <div className="gradient-bg p-6">
            <div className="flex items-center">
              <Link href="/">
                <Button variant="ghost" size="icon" className="mr-4 text-white" data-testid="button-back">
                  <ArrowLeft className="w-6 h-6" />
                </Button>
              </Link>
              <h1 className="text-xl font-bold text-white" data-testid="heading-cart">
                My Cart
              </h1>
            </div>
          </div>
          
          <div className="flex items-center justify-center h-96" data-testid="empty-state-cart">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
                <svg className="w-12 h-12 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 5.5M7 13l2.5-2.5m0 0l8-8" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">Your cart is empty</h3>
              <p className="text-muted-foreground mb-4">Add some delicious items to get started</p>
              <Link href="/">
                <Button className="gradient-bg text-primary-foreground" data-testid="button-start-shopping">
                  Start Shopping
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-background pb-32">
        {/* Header */}
        <div className="gradient-bg p-6">
          <div className="flex items-center">
            <Link href="/">
              <Button variant="ghost" size="icon" className="mr-4 text-white" data-testid="button-back">
                <ArrowLeft className="w-6 h-6" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-white" data-testid="heading-cart">
              My Cart
            </h1>
            <div className="ml-auto text-white">
              <span className="text-sm" data-testid="text-item-count">
                {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>
        </div>
        
        {/* Cart Items */}
        <div className="p-6 space-y-4">
          {cartItems.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              data-testid={`cart-item-${item.id}`}
            />
          ))}
          
          {/* Add More Items */}
          <Button
            variant="outline"
            className="w-full p-4 border-2 border-dashed border-border rounded-xl text-center hover:bg-muted transition-colors"
            asChild
            data-testid="button-add-more-items"
          >
            <Link href="/">
              <Plus className="w-5 h-5 text-primary mr-2" />
              <span className="font-medium text-foreground">Add more items</span>
            </Link>
          </Button>
        </div>
        
        {/* Order Summary */}
        <div className="mx-6 mb-6">
          <Card className="p-4">
            <h3 className="font-bold text-foreground mb-4" data-testid="heading-bill-details">
              Bill Details
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between" data-testid="row-subtotal">
                <span className="text-muted-foreground">Item total</span>
                <span className="text-foreground">₹{subtotal}</span>
              </div>
              <div className="flex justify-between" data-testid="row-delivery-fee">
                <span className="text-muted-foreground">Delivery fee</span>
                <span className="text-foreground">₹{deliveryFee}</span>
              </div>
              <div className="flex justify-between" data-testid="row-tax">
                <span className="text-muted-foreground">Taxes & charges</span>
                <span className="text-foreground">₹{tax}</span>
              </div>
              <div className="flex justify-between text-red-600" data-testid="row-discount">
                <span>Discount</span>
                <span>-₹{discount}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg" data-testid="row-total">
                <span className="text-foreground">Total</span>
                <span className="text-primary">₹{total}</span>
              </div>
            </div>
          </Card>
        </div>
        
        {/* Checkout Button */}
        <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4">
          <div className="max-w-sm mx-auto">
            <Link href="/checkout">
              <Button
                className="w-full gradient-bg text-primary-foreground font-bold py-4 px-6 rounded-xl shadow-lg"
                data-testid="button-proceed-checkout"
              >
                Proceed to Checkout • ₹{total}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
