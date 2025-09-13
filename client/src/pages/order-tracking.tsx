import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OrderStatus } from "@/components/order-status";
import { ArrowLeft, Phone, MapPin, Clock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { Order } from "@shared/schema";

export default function OrderTracking() {
  const { id } = useParams();
  const { user } = useAuth();

  const { data: order, isLoading } = useQuery<Order & { items: any[] }>({
    queryKey: ["/api/orders", id],
  });

  if (isLoading) {
    return (
      <div className="mobile-container">
        <div className="min-h-screen bg-background">
          <div className="gradient-bg p-6">
            <div className="flex items-center">
              <Link href="/orders/history">
                <Button variant="ghost" size="icon" className="mr-4 text-white" data-testid="button-back">
                  <ArrowLeft className="w-6 h-6" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold text-white">Track Order</h1>
                <p className="text-white/80 text-sm">Loading...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mobile-container">
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center" data-testid="error-state-order">
            <p className="text-muted-foreground mb-4">Order not found</p>
            <Link href="/orders/history">
              <Button variant="outline" data-testid="button-view-orders">
                View Orders
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-500';
      case 'on_the_way':
        return 'bg-blue-500';
      case 'preparing':
        return 'bg-primary';
      case 'confirmed':
        return 'bg-green-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'Delivered';
      case 'on_the_way':
        return 'Out for delivery';
      case 'preparing':
        return 'Food is being prepared';
      case 'confirmed':
        return 'Order confirmed';
      case 'pending':
        return 'Order placed';
      default:
        return status;
    }
  };

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-background pb-20">
        {/* Header */}
        <div className="gradient-bg p-6">
          <div className="flex items-center">
            <Link href="/orders/history">
              <Button variant="ghost" size="icon" className="mr-4 text-white" data-testid="button-back">
                <ArrowLeft className="w-6 h-6" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white" data-testid="heading-track-order">
                Track Order
              </h1>
              <p className="text-white/80 text-sm" data-testid="text-order-number">
                Order #{order.orderNumber}
              </p>
            </div>
          </div>
        </div>
        
        {/* Order Status */}
        <div className="p-6">
          <Card className="p-4 mb-6">
            <div className="flex items-center mb-4">
              <div className={`w-12 h-12 ${getStatusColor(order.status)} rounded-full flex items-center justify-center mr-4`}>
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20" data-testid="status-icon">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-foreground" data-testid="text-current-status">
                  {getStatusText(order.status)}
                </h3>
                <p className="text-sm text-muted-foreground" data-testid="text-status-description">
                  {order.status === 'preparing' ? 'Your order is being prepared' : 'Status updated'}
                </p>
              </div>
            </div>
            
            <OrderStatus currentStatus={order.status} />
          </Card>
          
          {/* Restaurant Info */}
          <Card className="p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-foreground" data-testid="text-restaurant-name">
                Restaurant Name
              </h3>
              <Button 
                variant="outline" 
                size="sm" 
                className="flex items-center"
                data-testid="button-call-restaurant"
              >
                <Phone className="w-4 h-4 mr-2" />
                Call
              </Button>
            </div>
            
            <div className="space-y-2 text-sm">
              {order.items?.map((item, index) => (
                <div key={index} className="flex justify-between" data-testid={`order-item-${index}`}>
                  <span className="text-muted-foreground">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="text-foreground">₹{item.price * item.quantity}</span>
                </div>
              ))}
              <Separator />
              <div className="flex justify-between font-bold" data-testid="row-total-paid">
                <span className="text-foreground">Total paid</span>
                <span className="text-primary">₹{order.total}</span>
              </div>
            </div>
          </Card>
          
          {/* Delivery Info */}
          <Card className="p-4">
            <h3 className="font-bold text-foreground mb-3" data-testid="heading-delivery-info">
              Delivery Information
            </h3>
            <div className="flex items-start">
              <MapPin className="w-5 h-5 text-primary mr-3 mt-1" />
              <div>
                <p className="font-medium text-foreground" data-testid="text-delivering-to">
                  Delivering to
                </p>
                <p className="text-sm text-muted-foreground" data-testid="text-delivery-address">
                  {order.deliveryAddress}
                </p>
                <p className="text-xs text-muted-foreground mt-2" data-testid="text-expected-delivery">
                  <Clock className="w-3 h-3 inline mr-1" />
                  Expected delivery: {order.estimatedDeliveryTime 
                    ? new Date(order.estimatedDeliveryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : 'Calculating...'
                  }
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
