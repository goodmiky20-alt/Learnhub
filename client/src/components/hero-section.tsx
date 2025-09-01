import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Rocket, Play } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="relative py-20 lg:py-32 overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Badge variant="secondary" className="inline-flex items-center px-4 py-2 mb-6" data-testid="hero-badge">
            <Rocket className="w-4 h-4 mr-2" />
            <span>Now supporting 12+ programming languages</span>
          </Badge>
          
          <h1 className="text-4xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent" data-testid="hero-title">
            Master Programming Languages with Interactive Learning
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="hero-description">
            Learn Python, JavaScript, Java, C++, and more through hands-on coding exercises, real-time feedback, and progressive skill building.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              className="text-lg px-8 py-3"
              asChild
              data-testid="start-learning-button"
            >
              <a href="/api/login">Start Learning Free</a>
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              className="text-lg px-8 py-3"
              data-testid="watch-demo-button"
            >
              <Play className="w-4 h-4 mr-2" />
              Watch Demo
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
