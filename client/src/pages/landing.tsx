import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  useEffect(() => {
    // Auto-redirect to login after 3 seconds for demo purposes
    const timer = setTimeout(() => {
      window.location.href = "/api/login";
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="mobile-container">
      <section className="min-h-screen gradient-bg flex flex-col justify-center items-center p-6 text-white">
        <div className="text-center space-y-8">
          <div className="mb-12">
            <div className="w-20 h-20 mx-auto bg-white rounded-full flex items-center justify-center mb-4" data-testid="logo-container">
              <svg className="w-12 h-12 text-primary" fill="currentColor" viewBox="0 0 24 24" data-testid="logo-icon">
                <path d="M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.65.81-6.12-1.46-1.46-4.20-1.10-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41-6.88-6.88 1.37-1.37z"/>
              </svg>
            </div>
            <h1 className="text-4xl font-bold" data-testid="app-title">Yumzo</h1>
            <p className="text-lg opacity-90" data-testid="app-subtitle">Get Your Yum Food...</p>
          </div>
          
          <div className="w-full max-w-sm mx-auto mb-8" data-testid="hero-image-container">
            <img 
              src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
              alt="Delicious food spread" 
              className="w-full h-48 object-cover rounded-2xl shadow-lg"
              data-testid="hero-image"
            />
          </div>
          
          <div className="space-y-4 w-full max-w-sm mx-auto">
            <Button 
              className="w-full bg-white text-primary font-semibold py-4 px-6 rounded-xl shadow-lg hover:bg-gray-50"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-get-started"
            >
              Get Started
            </Button>
            <p className="text-sm opacity-80" data-testid="text-description">
              Discover restaurants and food near you
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
