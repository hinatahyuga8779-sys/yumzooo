import { useState, useEffect } from "react";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, MapPin, CreditCard, Smartphone, Wallet, Banknote } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/orders/track`,
        },
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Order Placed Successfully!",
          description: "Your order is being prepared",
        });
      }
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card className="p-4">
        <h3 className="font-bold text-foreground mb-4" data-testid="heading-payment-details">
          Payment Details
        </h3>
        <PaymentElement />
      </Card>

      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full gradient-bg text-primary-foreground font-bold py-4 px-6 rounded-xl shadow-lg"
        data-testid="button-place-order"
      >
        {isProcessing ? "Processing..." : "Place Order • ₹789"}
      </Button>
    </form>
  );
};

export default function Checkout() {
  const { user } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [clientSecret, setClientSecret] = useState("");
  const [showStripeForm, setShowStripeForm] = useState(false);

  useEffect(() => {
    // Create PaymentIntent when card payment is selected
    if (paymentMethod === "card") {
      apiRequest("POST", "/api/create-payment-intent", { amount: 789 })
        .then((res) => res.json())
        .then((data) => {
          setClientSecret(data.clientSecret);
          setShowStripeForm(true);
        })
        .catch((error) => {
          console.error("Error creating payment intent:", error);
        });
    } else {
      setShowStripeForm(false);
    }
  }, [paymentMethod]);

  const paymentMethods = [
    {
      id: "card",
      icon: CreditCard,
      name: "Credit/Debit Card",
      description: "Visa, Mastercard, Rupay",
    },
    {
      id: "upi",
      icon: Smartphone,
      name: "UPI",
      description: "Pay via UPI apps",
    },
    {
      id: "wallet",
      icon: Wallet,
      name: "Digital Wallet",
      description: "Paytm, PhonePe, GooglePay",
    },
    {
      id: "cod",
      icon: Banknote,
      name: "Cash on Delivery",
      description: "Pay when food arrives",
    },
  ];

  const orderSummary = {
    subtotal: 748,
    deliveryFee: 49,
    tax: 67,
    discount: 75,
    total: 789,
  };

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-background pb-32">
        {/* Header */}
        <div className="gradient-bg p-6">
          <div className="flex items-center">
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="mr-4 text-white" data-testid="button-back">
                <ArrowLeft className="w-6 h-6" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-white" data-testid="heading-checkout">
              Checkout
            </h1>
          </div>
        </div>
        
        {/* Delivery Address */}
        <div className="p-6 bg-card border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-start">
              <MapPin className="w-5 h-5 text-primary mr-3 mt-1" />
              <div>
                <p className="font-semibold text-foreground" data-testid="text-delivery-to">
                  Deliver to
                </p>
                <p className="text-sm text-muted-foreground" data-testid="text-delivery-address">
                  {user?.address || "123 Main Street, Downtown, City - 400001"}
                </p>
                <p className="text-xs text-muted-foreground mt-1" data-testid="text-delivery-time">
                  Estimated delivery: 25-30 min
                </p>
              </div>
            </div>
            <Button variant="link" className="text-primary font-medium text-sm p-0" data-testid="button-change-address">
              Change
            </Button>
          </div>
        </div>
        
        {/* Payment Methods */}
        <div className="p-6">
          <h3 className="font-bold text-foreground mb-4" data-testid="heading-payment-method">
            Payment Method
          </h3>
          
          {!showStripeForm && (
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
              {paymentMethods.map((method) => (
                <div key={method.id} className="flex items-center space-x-3">
                  <RadioGroupItem value={method.id} id={method.id} data-testid={`radio-${method.id}`} />
                  <Label
                    htmlFor={method.id}
                    className="flex items-center p-4 border border-border rounded-xl cursor-pointer hover:bg-muted flex-1"
                    data-testid={`label-${method.id}`}
                  >
                    <method.icon className="w-5 h-5 text-primary mr-3" />
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{method.name}</p>
                      <p className="text-sm text-muted-foreground">{method.description}</p>
                    </div>
                  </Label>
                </div>
              ))}
            </RadioGroup>
          )}

          {showStripeForm && clientSecret && (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm />
            </Elements>
          )}

          {!showStripeForm && paymentMethod !== "card" && (
            <Button
              className="w-full gradient-bg text-primary-foreground font-bold py-4 px-6 rounded-xl shadow-lg mt-6"
              data-testid="button-place-order-non-card"
            >
              Place Order • ₹{orderSummary.total}
            </Button>
          )}
        </div>
        
        {/* Order Summary */}
        <div className="mx-6 mb-6">
          <Card className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-foreground" data-testid="heading-order-summary">
                Order Summary
              </h3>
              <Button variant="link" className="text-primary text-sm font-medium p-0" data-testid="button-view-details">
                View details
              </Button>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between" data-testid="row-items-total">
                <span className="text-muted-foreground">2 items from The Golden Spoon</span>
                <span className="text-foreground">₹{orderSummary.subtotal}</span>
              </div>
              <div className="flex justify-between" data-testid="row-delivery-fee">
                <span className="text-muted-foreground">Delivery fee</span>
                <span className="text-foreground">₹{orderSummary.deliveryFee}</span>
              </div>
              <div className="flex justify-between" data-testid="row-tax">
                <span className="text-muted-foreground">Taxes & charges</span>
                <span className="text-foreground">₹{orderSummary.tax}</span>
              </div>
              <div className="flex justify-between text-green-600" data-testid="row-discount">
                <span>Discount applied</span>
                <span>-₹{orderSummary.discount}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-bold text-lg" data-testid="row-total">
                <span className="text-foreground">Total</span>
                <span className="text-primary">₹{orderSummary.total}</span>
              </div>
            </div>
          </Card>
          
          <p className="text-center text-xs text-muted-foreground mt-4" data-testid="text-terms">
            By placing order, you agree to our terms & conditions
          </p>
        </div>
      </div>
    </div>
  );
}
