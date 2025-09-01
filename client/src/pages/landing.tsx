import NavigationHeader from "@/components/navigation-header";
import HeroSection from "@/components/hero-section";
import LanguagesGrid from "@/components/languages-grid";
import CodeEditorDemo from "@/components/code-editor";
import FeaturesSection from "@/components/features-section";
import PricingSection from "@/components/pricing-section";
import Footer from "@/components/footer";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader />
      <HeroSection />
      <LanguagesGrid />
      <CodeEditorDemo />
      <FeaturesSection />
      <PricingSection />
      <Footer />
    </div>
  );
}
