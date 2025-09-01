import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "KES 0",
    period: "/month",
    features: [
      "3 programming languages",
      "Basic lessons and exercises",
      "Code editor access",
      "Community forum access",
      "YouTube tutorial access",
    ],
    buttonText: "Get Started Free",
    buttonVariant: "outline" as const,
    popular: false,
  },
  {
    name: "Pro",
    price: "KES 2,500",
    period: "/month",
    features: [
      "All 12+ programming languages",
      "Advanced lessons & projects",
      "Unlimited code execution",
      "Progress analytics",
      "Certificates of completion",
      "All YouTube tutorials",
      "Exercise solutions",
    ],
    buttonText: "Start Pro Trial",
    buttonVariant: "default" as const,
    popular: true,
  },
  {
    name: "Team",
    price: "KES 6,500",
    period: "/month",
    features: [
      "Everything in Pro",
      "Up to 10 team members",
      "Team progress dashboard",
      "Priority support",
      "Custom learning paths",
      "Team analytics",
    ],
    buttonText: "Contact Sales",
    buttonVariant: "outline" as const,
    popular: false,
  },
];

export default function PricingSection() {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="pricing-title">
              Choose Your Learning Plan
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="pricing-description">
              Start for free and upgrade when you're ready for advanced features and unlimited access to all content.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan, index) => (
              <Card 
                key={index} 
                className={`relative ${plan.popular ? 'border-2 border-primary' : ''}`}
                data-testid={`pricing-plan-${index}`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                    Most Popular
                  </div>
                )}
                
                <CardHeader>
                  <CardTitle className="text-xl" data-testid={`plan-name-${index}`}>
                    {plan.name}
                  </CardTitle>
                  <div className="text-3xl font-bold" data-testid={`plan-price-${index}`}>
                    {plan.price}
                    <span className="text-lg text-muted-foreground font-normal">{plan.period}</span>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, featureIndex) => (
                      <li 
                        key={featureIndex} 
                        className="flex items-center" 
                        data-testid={`plan-feature-${index}-${featureIndex}`}
                      >
                        <Check className="w-4 h-4 text-green-500 mr-3 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <Button 
                    variant={plan.buttonVariant} 
                    className="w-full"
                    data-testid={`plan-button-${index}`}
                  >
                    {plan.buttonText}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
