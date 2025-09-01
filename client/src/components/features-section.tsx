import { Code, TrendingUp, Users, FolderOpen, Brain, Award } from "lucide-react";

const features = [
  {
    icon: Code,
    title: "Interactive Learning",
    description: "Learn by doing with hands-on coding exercises and real-time feedback on every line of code you write.",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description: "Monitor your learning journey with detailed analytics, achievement badges, and personalized learning paths.",
  },
  {
    icon: Users,
    title: "Community Support",
    description: "Connect with fellow learners, share your progress, and get help from our active programming community.",
  },
  {
    icon: FolderOpen,
    title: "Real Projects",
    description: "Apply your skills building real-world projects that you can showcase in your portfolio and resume.",
  },
  {
    icon: Brain,
    title: "Adaptive Learning",
    description: "Our AI-powered system adapts to your learning pace and suggests personalized content to maximize your growth.",
  },
  {
    icon: Award,
    title: "Certificates",
    description: "Earn industry-recognized certificates upon completion of courses to boost your professional credentials.",
  },
];

export default function FeaturesSection() {
  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="features-title">
              Why Choose Mike learn hub?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="features-description">
              Our platform combines the best of interactive learning, real-world practice, and community support to accelerate your programming journey.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center" data-testid={`feature-${index}`}>
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-3" data-testid={`feature-title-${index}`}>
                  {feature.title}
                </h3>
                <p className="text-muted-foreground" data-testid={`feature-description-${index}`}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
