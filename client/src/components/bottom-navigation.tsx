import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Home, Search, ShoppingCart, Receipt, User } from "lucide-react";

interface BottomNavigationProps {
  activeTab: string;
}

export function BottomNavigation({ activeTab }: BottomNavigationProps) {
  const [location] = useLocation();

  const navItems = [
    {
      id: "home",
      icon: Home,
      label: "Home",
      href: "/",
    },
    {
      id: "search",
      icon: Search,
      label: "Search",
      href: "/search",
    },
    {
      id: "cart",
      icon: ShoppingCart,
      label: "Cart",
      href: "/cart",
      badge: 2, // This would come from cart state in real app
    },
    {
      id: "orders",
      icon: Receipt,
      label: "Orders",
      href: "/orders/history",
    },
    {
      id: "profile",
      icon: User,
      label: "Profile",
      href: "/profile",
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border p-4" data-testid="bottom-navigation">
      <div className="flex justify-around max-w-sm mx-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id || location === item.href;
          const Icon = item.icon;
          
          return (
            <Link key={item.id} href={item.href}>
              <Button
                variant="ghost"
                size="sm"
                className={`flex flex-col items-center space-y-1 relative ${
                  isActive ? "text-primary" : "text-muted-foreground"
                }`}
                data-testid={`nav-${item.id}`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-medium">{item.label}</span>
                {item.badge && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary rounded-full text-xs text-white flex items-center justify-center" data-testid={`nav-badge-${item.id}`}>
                    {item.badge}
                  </span>
                )}
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
