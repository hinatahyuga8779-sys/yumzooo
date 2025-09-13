import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BottomNavigation } from "@/components/bottom-navigation";
import { ArrowLeft } from "lucide-react";
import type { Order } from "@shared/schema";

export default function OrderHistory() {
  const [activeFilter, setActiveFilter] = useState("all");

  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
  });

  const filters = [
    { id: "all", name: "All Orders" },
    { id: "delivered", name: "Delivered" },
    { id: "cancelled", name: "Cancelled" },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-600';
      case 'cancelled':
        return 'bg-red-100 text-red-600';
      case 'preparing':
        return 'bg-yellow-100 text-yellow-600';
      case 'on_the_way':
        return 'bg-blue-100 text-blue-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      case 'preparing':
        return 'Preparing';
      case 'on_the_way':
        return 'On the way';
      case 'confirmed':
        return 'Confirmed';
      case 'pending':
        return 'Pending';
      default:
        return status;
    }
  };

  const filteredOrders = orders?.filter(order => {
    if (activeFilter === "all") return true;
    return order.status === activeFilter;
  });

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-background pb-20">
        {/* Header */}
        <div className="gradient-bg p-6">
          <div className="flex items-center">
            <Link href="/">
              <Button variant="ghost" size="icon" className="mr-4 text-white" data-testid="button-back">
                <ArrowLeft className="w-6 h-6" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-white" data-testid="heading-order-history">
              Order History
            </h1>
          </div>
        </div>
        
        {/* Filter Tabs */}
        <div className="bg-card border-b border-border p-4">
          <div className="flex space-x-4">
            {filters.map((filter) => (
              <Button
                key={filter.id}
                variant="ghost"
                className={`px-6 py-2 rounded-full text-sm font-medium ${
                  activeFilter === filter.id
                    ? "tab-active"
                    : "text-muted-foreground hover:bg-muted"
                }`}
                onClick={() => setActiveFilter(filter.id)}
                data-testid={`filter-${filter.id}`}
              >
                {filter.name}
              </Button>
            ))}
          </div>
        </div>
        
        {/* Order List */}
        <div className="p-6 space-y-4">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i} className="p-4" data-testid={`skeleton-order-${i}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-48" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <div className="space-y-2 mb-3">
                  <Skeleton className="h-3 w-64" />
                  <Skeleton className="h-4 w-16" />
                </div>
                <div className="flex space-x-3">
                  <Skeleton className="h-8 flex-1" />
                  <Skeleton className="h-8 flex-1" />
                </div>
              </Card>
            ))
          ) : filteredOrders && filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <Card key={order.id} className="p-4" data-testid={`order-card-${order.id}`}>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-foreground" data-testid={`order-restaurant-${order.id}`}>
                      Restaurant Name
                    </h3>
                    <p className="text-sm text-muted-foreground" data-testid={`order-details-${order.id}`}>
                      Order #{order.orderNumber} • {new Date(order.createdAt!).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge 
                    className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}
                    data-testid={`order-status-${order.id}`}
                  >
                    {getStatusText(order.status)}
                  </Badge>
                </div>
                
                <div className="space-y-1 text-sm mb-3">
                  <p className="text-muted-foreground" data-testid={`order-items-${order.id}`}>
                    Order items will be shown here
                  </p>
                  <p className="font-bold text-foreground" data-testid={`order-total-${order.id}`}>
                    ₹{order.total}
                  </p>
                </div>
                
                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    data-testid={`button-reorder-${order.id}`}
                  >
                    Reorder
                  </Button>
                  {order.status === 'delivered' ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      data-testid={`button-rate-review-${order.id}`}
                    >
                      Rate & Review
                    </Button>
                  ) : (
                    <Link href={`/orders/${order.id}/track`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        data-testid={`button-track-order-${order.id}`}
                      >
                        Track Order
                      </Button>
                    </Link>
                  )}
                </div>
              </Card>
            ))
          ) : (
            <div className="text-center py-8" data-testid="empty-state-orders">
              <div className="w-24 h-24 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
                <svg className="w-12 h-12 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">No orders found</h3>
              <p className="text-muted-foreground mb-4">
                {activeFilter === "all" 
                  ? "You haven't placed any orders yet" 
                  : `No ${activeFilter} orders found`
                }
              </p>
              <Link href="/">
                <Button className="gradient-bg text-primary-foreground" data-testid="button-start-ordering">
                  Start Ordering
                </Button>
              </Link>
            </div>
          )}
        </div>
        
        <BottomNavigation activeTab="orders" />
      </div>
    </div>
  );
}
