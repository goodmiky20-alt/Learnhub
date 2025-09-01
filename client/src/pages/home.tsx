import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import NavigationHeader from "@/components/navigation-header";
import LanguagesGrid from "@/components/languages-grid";
import ProgressDashboard from "@/components/progress-dashboard";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  const { user } = useAuth();
  
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
  });

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader />
      
      {/* Welcome Section */}
      <section className="py-12 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl lg:text-4xl font-bold mb-4">
              Welcome back, {user?.firstName || 'Developer'}!
            </h1>
            <p className="text-muted-foreground text-lg mb-8">
              Continue your programming journey and unlock new achievements.
            </p>
            
            {!statsLoading && stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl mx-auto">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl font-bold text-primary" data-testid="stat-lessons">
                      {stats.totalLessonsCompleted}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Lessons Completed</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl font-bold text-green-600" data-testid="stat-exercises">
                      {stats.totalExercisesCompleted}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Exercises Done</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl font-bold text-purple-600" data-testid="stat-streak">
                      {stats.currentStreak}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Day Streak</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl font-bold text-orange-600" data-testid="stat-time">
                      {Math.floor(stats.totalTimeSpent / 60)}h
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">Time Learned</p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </section>

      <ProgressDashboard />
      <LanguagesGrid />
      <Footer />
    </div>
  );
}
