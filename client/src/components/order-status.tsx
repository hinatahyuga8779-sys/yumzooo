import { CheckCircle, Clock, Truck, Package } from "lucide-react";

interface OrderStatusProps {
  currentStatus: string;
}

export function OrderStatus({ currentStatus }: OrderStatusProps) {
  const statusSteps = [
    {
      id: 'pending',
      label: 'Order placed',
      icon: Package,
      time: '2:30 PM',
    },
    {
      id: 'confirmed',
      label: 'Order confirmed',
      icon: CheckCircle,
      time: '2:32 PM',
    },
    {
      id: 'preparing',
      label: 'Food is being prepared',
      icon: Clock,
      time: 'Estimated: 15 mins',
    },
    {
      id: 'on_the_way',
      label: 'Out for delivery',
      icon: Truck,
      time: 'Pending',
    },
    {
      id: 'delivered',
      label: 'Delivered',
      icon: CheckCircle,
      time: 'Pending',
    },
  ];

  const getStatusIndex = (status: string) => {
    return statusSteps.findIndex(step => step.id === status);
  };

  const currentIndex = getStatusIndex(currentStatus);

  const getStepStatus = (stepIndex: number) => {
    if (stepIndex < currentIndex) return 'completed';
    if (stepIndex === currentIndex) return 'current';
    return 'pending';
  };

  return (
    <div className="relative pl-6" data-testid="order-status-timeline">
      <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-border"></div>
      
      {statusSteps.map((step, index) => {
        const stepStatus = getStepStatus(index);
        const Icon = step.icon;
        
        return (
          <div key={step.id} className="relative mb-6" data-testid={`status-step-${step.id}`}>
            <div 
              className={`absolute -left-2 w-4 h-4 rounded-full ${
                stepStatus === 'completed' 
                  ? 'bg-green-500' 
                  : stepStatus === 'current'
                    ? 'bg-primary animate-pulse'
                    : 'bg-border'
              }`}
              data-testid={`status-indicator-${step.id}`}
            />
            <div className="pl-6">
              <p 
                className={`font-medium ${
                  stepStatus === 'completed' 
                    ? 'text-green-600' 
                    : stepStatus === 'current'
                      ? 'text-primary'
                      : 'text-muted-foreground'
                }`}
                data-testid={`status-label-${step.id}`}
              >
                {step.label}
              </p>
              <p className="text-sm text-muted-foreground" data-testid={`status-time-${step.id}`}>
                {step.time}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
