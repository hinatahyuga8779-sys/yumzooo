import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertMenuItemSchema, insertRestaurantSchema } from "@shared/schema";
import { z } from "zod";
import { 
  Bell, 
  BarChart3, 
  Receipt, 
  Utensils, 
  Store, 
  Users, 
  TrendingUp, 
  Settings,
  Plus,
  Edit,
  Trash2,
  Eye,
  Star,
  DollarSign,
  Activity
} from "lucide-react";
import type { Restaurant, MenuItem, Order, User } from "@shared/schema";

const menuItemFormSchema = insertMenuItemSchema.extend({
  price: z.string().min(1, "Price is required"),
});

const restaurantFormSchema = insertRestaurantSchema.extend({
  deliveryFee: z.string().optional(),
  minimumOrder: z.string().optional(),
});

type MenuItemFormData = z.infer<typeof menuItemFormSchema>;
type RestaurantFormData = z.infer<typeof restaurantFormSchema>;

export default function Admin() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isAddItemModalOpen, setIsAddItemModalOpen] = useState(false);
  const [isAddRestaurantModalOpen, setIsAddRestaurantModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !user?.isAdmin)) {
      toast({
        title: "Access Denied",
        description: "You need admin privileges to access this page.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
    }
  }, [isAuthenticated, user, authLoading, toast]);

  // Fetch data
  const { data: restaurants, isLoading: restaurantsLoading } = useQuery<Restaurant[]>({
    queryKey: ["/api/restaurants"],
    enabled: isAuthenticated && !!user?.isAdmin,
  });

  const { data: orders, isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders"],
    enabled: isAuthenticated && !!user?.isAdmin,
  });

  // Get menu items for first restaurant (for demo)
  const { data: menuItems, isLoading: menuItemsLoading } = useQuery<MenuItem[]>({
    queryKey: ["/api/restaurants", restaurants?.[0]?.id, "menu-items"],
    enabled: isAuthenticated && !!user?.isAdmin && !!restaurants?.[0]?.id,
  });

  // Forms
  const menuItemForm = useForm<MenuItemFormData>({
    resolver: zodResolver(menuItemFormSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      imageUrl: "",
      isVegetarian: false,
      isVegan: false,
      isSpicy: false,
      isBestseller: false,
      isAvailable: true,
    },
  });

  const restaurantForm = useForm<RestaurantFormData>({
    resolver: zodResolver(restaurantFormSchema),
    defaultValues: {
      name: "",
      description: "",
      cuisine: "",
      imageUrl: "",
      deliveryTime: "",
      deliveryFee: "",
      minimumOrder: "",
      address: "",
      phone: "",
    },
  });

  // Mutations
  const createMenuItemMutation = useMutation({
    mutationFn: async (data: MenuItemFormData) => {
      const payload = {
        ...data,
        price: parseFloat(data.price),
        restaurantId: restaurants?.[0]?.id,
        categoryId: null, // Will need category selection in real app
      };
      await apiRequest("POST", "/api/menu-items", payload);
    },
    onSuccess: () => {
      toast({ title: "Menu item created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      setIsAddItemModalOpen(false);
      menuItemForm.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create menu item",
        variant: "destructive",
      });
    },
  });

  const updateMenuItemMutation = useMutation({
    mutationFn: async (data: { id: string; item: Partial<MenuItemFormData> }) => {
      const payload = data.item.price 
        ? { ...data.item, price: parseFloat(data.item.price) }
        : data.item;
      await apiRequest("PUT", `/api/menu-items/${data.id}`, payload);
    },
    onSuccess: () => {
      toast({ title: "Menu item updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      setEditingItem(null);
      menuItemForm.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update menu item",
        variant: "destructive",
      });
    },
  });

  const deleteMenuItemMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/menu-items/${id}`, {});
    },
    onSuccess: () => {
      toast({ title: "Menu item deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete menu item",
        variant: "destructive",
      });
    },
  });

  const createRestaurantMutation = useMutation({
    mutationFn: async (data: RestaurantFormData) => {
      const payload = {
        ...data,
        deliveryFee: data.deliveryFee ? parseFloat(data.deliveryFee) : undefined,
        minimumOrder: data.minimumOrder ? parseFloat(data.minimumOrder) : undefined,
      };
      await apiRequest("POST", "/api/restaurants", payload);
    },
    onSuccess: () => {
      toast({ title: "Restaurant created successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/restaurants"] });
      setIsAddRestaurantModalOpen(false);
      restaurantForm.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create restaurant",
        variant: "destructive",
      });
    },
  });

  const updateOrderStatusMutation = useMutation({
    mutationFn: async (data: { id: string; status: string }) => {
      await apiRequest("PUT", `/api/orders/${data.id}/status`, { status: data.status });
    },
    onSuccess: () => {
      toast({ title: "Order status updated successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "Please log in again",
          variant: "destructive",
        });
        setTimeout(() => window.location.href = "/api/login", 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
    },
  });

  // Helper functions
  const handleEditItem = (item: MenuItem) => {
    setEditingItem(item);
    menuItemForm.reset({
      name: item.name,
      description: item.description || "",
      price: item.price.toString(),
      imageUrl: item.imageUrl || "",
      isVegetarian: item.isVegetarian || false,
      isVegan: item.isVegan || false,
      isSpicy: item.isSpicy || false,
      isBestseller: item.isBestseller || false,
      isAvailable: item.isAvailable || true,
    });
    setIsAddItemModalOpen(true);
  };

  const onMenuItemSubmit = (data: MenuItemFormData) => {
    if (editingItem) {
      updateMenuItemMutation.mutate({ id: editingItem.id, item: data });
    } else {
      createMenuItemMutation.mutate(data);
    }
  };

  const onRestaurantSubmit = (data: RestaurantFormData) => {
    createRestaurantMutation.mutate(data);
  };

  // Stats calculations
  const stats = {
    totalOrders: orders?.length || 0,
    revenue: orders?.reduce((sum, order) => sum + parseFloat(order.total.toString()), 0) || 0,
    activeUsers: 0, // Would need user tracking
    avgRating: restaurants && restaurants.length > 0 ? restaurants.reduce((sum, r) => sum + parseFloat(r.rating?.toString() || "0"), 0) / restaurants.length : 0,
  };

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

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto bg-primary rounded-full flex items-center justify-center mb-4 animate-bounce">
            <Utensils className="w-8 h-8 text-white" />
          </div>
          <p className="text-foreground font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user?.isAdmin) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border p-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center mr-4" data-testid="admin-logo">
              <Utensils className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-foreground" data-testid="heading-admin-title">
              Yumzo Admin
            </h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-destructive rounded-full text-xs text-white flex items-center justify-center">
                5
              </span>
            </Button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-bold" data-testid="text-admin-initials">
                  {user.firstName?.[0] || 'A'}{user.lastName?.[0] || 'D'}
                </span>
              </div>
              <span className="text-foreground font-medium" data-testid="text-admin-name">
                {user.firstName || 'Admin'} {user.lastName || ''}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="flex max-w-7xl mx-auto">
        {/* Sidebar */}
        <aside className="w-64 bg-card border-r border-border min-h-screen p-4">
          <nav className="space-y-2">
            <Button
              variant={activeTab === "dashboard" ? "default" : "ghost"}
              className={`w-full justify-start ${activeTab === "dashboard" ? "bg-primary text-primary-foreground" : ""}`}
              onClick={() => setActiveTab("dashboard")}
              data-testid="nav-dashboard"
            >
              <BarChart3 className="w-5 h-5 mr-3" />
              Dashboard
            </Button>
            <Button
              variant={activeTab === "orders" ? "default" : "ghost"}
              className={`w-full justify-start ${activeTab === "orders" ? "bg-primary text-primary-foreground" : ""}`}
              onClick={() => setActiveTab("orders")}
              data-testid="nav-orders"
            >
              <Receipt className="w-5 h-5 mr-3" />
              Orders
            </Button>
            <Button
              variant={activeTab === "menu" ? "default" : "ghost"}
              className={`w-full justify-start ${activeTab === "menu" ? "bg-primary text-primary-foreground" : ""}`}
              onClick={() => setActiveTab("menu")}
              data-testid="nav-menu"
            >
              <Utensils className="w-5 h-5 mr-3" />
              Menu Items
            </Button>
            <Button
              variant={activeTab === "restaurants" ? "default" : "ghost"}
              className={`w-full justify-start ${activeTab === "restaurants" ? "bg-primary text-primary-foreground" : ""}`}
              onClick={() => setActiveTab("restaurants")}
              data-testid="nav-restaurants"
            >
              <Store className="w-5 h-5 mr-3" />
              Restaurants
            </Button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {activeTab === "dashboard" && (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <Card className="p-6" data-testid="stat-card-orders">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center mr-4">
                      <Receipt className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Orders</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="stat-total-orders">
                        {stats.totalOrders}
                      </p>
                    </div>
                  </div>
                </Card>
                
                <Card className="p-6" data-testid="stat-card-revenue">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mr-4">
                      <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Revenue</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="stat-revenue">
                        ₹{stats.revenue.toFixed(0)}
                      </p>
                    </div>
                  </div>
                </Card>
                
                <Card className="p-6" data-testid="stat-card-restaurants">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mr-4">
                      <Store className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Restaurants</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="stat-restaurants">
                        {restaurants?.length || 0}
                      </p>
                    </div>
                  </div>
                </Card>
                
                <Card className="p-6" data-testid="stat-card-rating">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center mr-4">
                      <Star className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Avg Rating</p>
                      <p className="text-2xl font-bold text-foreground" data-testid="stat-avg-rating">
                        {stats.avgRating.toFixed(1)}
                      </p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Recent Orders Table */}
              <Card>
                <div className="p-6 border-b border-border">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-foreground" data-testid="heading-recent-orders">
                      Recent Orders
                    </h2>
                    <Button 
                      variant="outline"
                      onClick={() => setActiveTab("orders")}
                      data-testid="button-view-all-orders"
                    >
                      View All Orders
                    </Button>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">Order ID</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Amount</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordersLoading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                          <tr key={i} className="border-b border-border">
                            <td className="p-4"><Skeleton className="h-4 w-20" /></td>
                            <td className="p-4"><Skeleton className="h-4 w-32" /></td>
                            <td className="p-4"><Skeleton className="h-4 w-16" /></td>
                            <td className="p-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                            <td className="p-4"><Skeleton className="h-8 w-16" /></td>
                          </tr>
                        ))
                      ) : orders && orders.length > 0 ? (
                        orders.slice(0, 5).map((order) => (
                          <tr key={order.id} className="border-b border-border" data-testid={`order-row-${order.id}`}>
                            <td className="p-4 text-foreground font-medium" data-testid={`order-number-${order.id}`}>
                              #{order.orderNumber}
                            </td>
                            <td className="p-4 text-foreground" data-testid={`order-customer-${order.id}`}>
                              Customer
                            </td>
                            <td className="p-4 text-foreground font-bold" data-testid={`order-amount-${order.id}`}>
                              ₹{order.total}
                            </td>
                            <td className="p-4">
                              <Badge 
                                className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}
                                data-testid={`order-status-${order.id}`}
                              >
                                {order.status}
                              </Badge>
                            </td>
                            <td className="p-4">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                data-testid={`button-view-order-${order.id}`}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="p-8 text-center text-muted-foreground" data-testid="empty-orders">
                            No orders found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}

          {activeTab === "orders" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground" data-testid="heading-orders-management">
                  Orders Management
                </h2>
              </div>

              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-4 font-medium text-muted-foreground">Order ID</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Customer</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Amount</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Date</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ordersLoading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i} className="border-b border-border">
                            <td className="p-4"><Skeleton className="h-4 w-20" /></td>
                            <td className="p-4"><Skeleton className="h-4 w-32" /></td>
                            <td className="p-4"><Skeleton className="h-4 w-16" /></td>
                            <td className="p-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
                            <td className="p-4"><Skeleton className="h-4 w-24" /></td>
                            <td className="p-4"><Skeleton className="h-8 w-32" /></td>
                          </tr>
                        ))
                      ) : orders && orders.length > 0 ? (
                        orders.map((order) => (
                          <tr key={order.id} className="border-b border-border" data-testid={`order-management-row-${order.id}`}>
                            <td className="p-4 text-foreground font-medium">#{order.orderNumber}</td>
                            <td className="p-4 text-foreground">Customer</td>
                            <td className="p-4 text-foreground font-bold">₹{order.total}</td>
                            <td className="p-4">
                              <Select
                                value={order.status}
                                onValueChange={(status) => updateOrderStatusMutation.mutate({ id: order.id, status })}
                                data-testid={`select-order-status-${order.id}`}
                              >
                                <SelectTrigger className="w-32">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="confirmed">Confirmed</SelectItem>
                                  <SelectItem value="preparing">Preparing</SelectItem>
                                  <SelectItem value="on_the_way">On the way</SelectItem>
                                  <SelectItem value="delivered">Delivered</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                            <td className="p-4 text-foreground">
                              {new Date(order.createdAt!).toLocaleDateString()}
                            </td>
                            <td className="p-4">
                              <Button variant="ghost" size="sm" data-testid={`button-view-order-details-${order.id}`}>
                                <Eye className="w-4 h-4" />
                              </Button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="p-8 text-center text-muted-foreground" data-testid="empty-orders-management">
                            No orders found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {activeTab === "menu" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground" data-testid="heading-menu-items">
                  Menu Items
                </h2>
                <Dialog open={isAddItemModalOpen} onOpenChange={setIsAddItemModalOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="gradient-bg text-primary-foreground"
                      onClick={() => {
                        setEditingItem(null);
                        menuItemForm.reset();
                      }}
                      data-testid="button-add-menu-item"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add New Item
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md" data-testid="dialog-add-menu-item">
                    <DialogHeader>
                      <DialogTitle data-testid="dialog-title-menu-item">
                        {editingItem ? "Edit Menu Item" : "Add New Menu Item"}
                      </DialogTitle>
                    </DialogHeader>
                    <Form {...menuItemForm}>
                      <form onSubmit={menuItemForm.handleSubmit(onMenuItemSubmit)} className="space-y-4">
                        <FormField
                          control={menuItemForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Menu item name" {...field} data-testid="input-item-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={menuItemForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description</FormLabel>
                              <FormControl>
                                <Textarea placeholder="Item description" {...field} value={field.value || ""} data-testid="textarea-item-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={menuItemForm.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Price (₹)</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="0.00" {...field} data-testid="input-item-price" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={menuItemForm.control}
                          name="imageUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Image URL</FormLabel>
                              <FormControl>
                                <Input placeholder="https://example.com/image.jpg" {...field} value={field.value || ""} data-testid="input-item-image" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="flex gap-4 text-sm">
                          <FormField
                            control={menuItemForm.control}
                            name="isVegetarian"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-2">
                                <FormControl>
                                  <input
                                    type="checkbox"
                                    checked={field.value || false}
                                    onChange={field.onChange}
                                    data-testid="checkbox-vegetarian"
                                  />
                                </FormControl>
                                <FormLabel>Vegetarian</FormLabel>
                              </FormItem>
                            )}
                          />
                          
                          <FormField
                            control={menuItemForm.control}
                            name="isSpicy"
                            render={({ field }) => (
                              <FormItem className="flex items-center space-x-2">
                                <FormControl>
                                  <input
                                    type="checkbox"
                                    checked={field.value || false}
                                    onChange={field.onChange}
                                    data-testid="checkbox-spicy"
                                  />
                                </FormControl>
                                <FormLabel>Spicy</FormLabel>
                              </FormItem>
                            )}
                          />
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsAddItemModalOpen(false)}
                            data-testid="button-cancel-menu-item"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            className="gradient-bg text-primary-foreground"
                            disabled={createMenuItemMutation.isPending || updateMenuItemMutation.isPending}
                            data-testid="button-save-menu-item"
                          >
                            {editingItem ? "Update" : "Create"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItemsLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="overflow-hidden" data-testid={`skeleton-menu-item-${i}`}>
                      <Skeleton className="w-full h-32" />
                      <div className="p-4 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                        <div className="flex justify-between items-center">
                          <Skeleton className="h-4 w-1/4" />
                          <div className="flex gap-2">
                            <Skeleton className="h-8 w-16" />
                            <Skeleton className="h-8 w-16" />
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : menuItems && menuItems.length > 0 ? (
                  menuItems.map((item) => (
                    <Card key={item.id} className="overflow-hidden" data-testid={`menu-item-card-${item.id}`}>
                      <img
                        src={item.imageUrl || "https://images.unsplash.com/photo-1546793665-c74683f339c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200"}
                        alt={item.name}
                        className="w-full h-32 object-cover"
                        data-testid={`menu-item-image-${item.id}`}
                      />
                      <div className="p-4">
                        <h3 className="font-bold text-foreground mb-2" data-testid={`menu-item-name-${item.id}`}>
                          {item.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2" data-testid={`menu-item-description-${item.id}`}>
                          {item.description}
                        </p>
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-lg font-bold text-primary" data-testid={`menu-item-price-${item.id}`}>
                            ₹{item.price}
                          </span>
                          {item.rating && (
                            <div className="flex items-center">
                              <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                              <span className="text-sm" data-testid={`menu-item-rating-${item.id}`}>
                                {item.rating}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleEditItem(item)}
                            data-testid={`button-edit-item-${item.id}`}
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => deleteMenuItemMutation.mutate(item.id)}
                            disabled={deleteMenuItemMutation.isPending}
                            data-testid={`button-delete-item-${item.id}`}
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full text-center py-8" data-testid="empty-menu-items">
                    <div className="w-24 h-24 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
                      <Utensils className="w-12 h-12 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No menu items found</h3>
                    <p className="text-muted-foreground mb-4">Start by adding your first menu item</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "restaurants" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground" data-testid="heading-restaurants">
                  Restaurants
                </h2>
                <Dialog open={isAddRestaurantModalOpen} onOpenChange={setIsAddRestaurantModalOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="gradient-bg text-primary-foreground"
                      onClick={() => restaurantForm.reset()}
                      data-testid="button-add-restaurant"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Restaurant
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md" data-testid="dialog-add-restaurant">
                    <DialogHeader>
                      <DialogTitle data-testid="dialog-title-restaurant">Add New Restaurant</DialogTitle>
                    </DialogHeader>
                    <Form {...restaurantForm}>
                      <form onSubmit={restaurantForm.handleSubmit(onRestaurantSubmit)} className="space-y-4">
                        <FormField
                          control={restaurantForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Restaurant Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Restaurant name" {...field} data-testid="input-restaurant-name" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={restaurantForm.control}
                          name="cuisine"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cuisine Type</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., Italian, Indian, Chinese" {...field} value={field.value || ""} data-testid="input-restaurant-cuisine" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={restaurantForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Description</FormLabel>
                              <FormControl>
                                <Textarea placeholder="Restaurant description" {...field} value={field.value || ""} data-testid="textarea-restaurant-description" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={restaurantForm.control}
                          name="deliveryTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Delivery Time</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., 25-30 min" {...field} value={field.value || ""} data-testid="input-restaurant-delivery-time" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <FormField
                          control={restaurantForm.control}
                          name="deliveryFee"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Delivery Fee (₹)</FormLabel>
                              <FormControl>
                                <Input type="number" placeholder="0.00" {...field} data-testid="input-restaurant-delivery-fee" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsAddRestaurantModalOpen(false)}
                            data-testid="button-cancel-restaurant"
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            className="gradient-bg text-primary-foreground"
                            disabled={createRestaurantMutation.isPending}
                            data-testid="button-save-restaurant"
                          >
                            Create
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {restaurantsLoading ? (
                  Array.from({ length: 6 }).map((_, i) => (
                    <Card key={i} className="overflow-hidden" data-testid={`skeleton-restaurant-${i}`}>
                      <Skeleton className="w-full h-40" />
                      <div className="p-4 space-y-2">
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <div className="flex justify-between">
                          <Skeleton className="h-4 w-1/4" />
                          <Skeleton className="h-4 w-1/4" />
                        </div>
                      </div>
                    </Card>
                  ))
                ) : restaurants && restaurants.length > 0 ? (
                  restaurants.map((restaurant) => (
                    <Card key={restaurant.id} className="overflow-hidden" data-testid={`restaurant-card-${restaurant.id}`}>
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
                            <div className="flex items-center">
                              <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
                              <span className="text-sm font-medium" data-testid={`restaurant-rating-${restaurant.id}`}>
                                {restaurant.rating}
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-2" data-testid={`restaurant-cuisine-${restaurant.id}`}>
                          {restaurant.cuisine}
                        </p>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground" data-testid={`restaurant-delivery-time-${restaurant.id}`}>
                            {restaurant.deliveryTime}
                          </span>
                          <span className={`font-medium ${restaurant.deliveryFee && parseFloat(restaurant.deliveryFee.toString()) > 0 ? 'text-destructive' : 'text-primary'}`} data-testid={`restaurant-delivery-fee-${restaurant.id}`}>
                            {restaurant.deliveryFee && parseFloat(restaurant.deliveryFee.toString()) > 0 
                              ? `₹${restaurant.deliveryFee} delivery`
                              : 'Free delivery'
                            }
                          </span>
                        </div>
                      </div>
                    </Card>
                  ))
                ) : (
                  <div className="col-span-full text-center py-8" data-testid="empty-restaurants">
                    <div className="w-24 h-24 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
                      <Store className="w-12 h-12 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No restaurants found</h3>
                    <p className="text-muted-foreground mb-4">Add your first restaurant to get started</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
