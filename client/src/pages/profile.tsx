import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import NavigationHeader from "@/components/navigation-header";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Trophy, Clock, Target, Zap, Star } from "lucide-react";

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: stats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ["/api/stats"],
  });

  const { data: userAchievements, isLoading: achievementsLoading, error: achievementsError } = useQuery({
    queryKey: ["/api/user-achievements"],
  });

  const { data: recentExecutions, isLoading: executionsLoading } = useQuery({
    queryKey: ["/api/executions"],
  });

  // Handle errors
  useEffect(() => {
    if ((statsError && isUnauthorizedError(statsError)) || 
        (achievementsError && isUnauthorizedError(achievementsError))) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [statsError, achievementsError, toast]);

  if (isLoading || statsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-muted rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Profile Not Found</h1>
          <p className="text-muted-foreground mb-4">Unable to load your profile.</p>
          <Button onClick={() => window.location.href = "/api/login"}>
            Sign In Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader />
      
      {/* Profile Header */}
      <section className="py-12 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start space-x-6">
              <Avatar className="w-20 h-20">
                <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || 'User'} />
                <AvatarFallback className="text-2xl">
                  {(user.firstName?.[0] || '') + (user.lastName?.[0] || '')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2" data-testid="profile-name">
                  {user.firstName || user.lastName 
                    ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
                    : 'Developer'
                  }
                </h1>
                <p className="text-muted-foreground text-lg mb-4" data-testid="profile-email">
                  {user.email}
                </p>
                
                {stats && (
                  <div className="flex items-center space-x-6 text-sm">
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      <span data-testid="profile-achievements">{userAchievements?.length || 0} achievements</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-purple-500" />
                      <span data-testid="profile-streak">{stats.currentStreak} day streak</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-orange-500" />
                      <span data-testid="profile-points">{stats.totalPoints} points</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold mb-8">Learning Statistics</h2>
            
            {stats && (
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl font-bold text-primary" data-testid="stat-lessons-completed">
                      {stats.totalLessonsCompleted}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2">
                      <Target className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Lessons Completed</span>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl font-bold text-green-600" data-testid="stat-exercises-completed">
                      {stats.totalExercisesCompleted}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2">
                      <Zap className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Exercises Completed</span>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl font-bold text-purple-600" data-testid="stat-time-spent">
                      {Math.floor(stats.totalTimeSpent / 60)}h
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Time Spent Learning</span>
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl font-bold text-orange-600" data-testid="stat-current-streak">
                      {stats.currentStreak}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Current Streak</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Recent Achievements */}
            <div className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Achievements</CardTitle>
                </CardHeader>
                <CardContent>
                  {achievementsLoading ? (
                    <div className="space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="animate-pulse flex items-center space-x-3">
                          <div className="w-12 h-12 bg-muted rounded-full"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-4 bg-muted rounded w-3/4"></div>
                            <div className="h-3 bg-muted rounded w-1/2"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : userAchievements && userAchievements.length > 0 ? (
                    <div className="space-y-4">
                      {userAchievements.slice(0, 5).map((achievement) => (
                        <div key={achievement.id} className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                          <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                            <Trophy className="w-6 h-6 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium" data-testid={`achievement-${achievement.id}`}>
                              Achievement Unlocked
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(achievement.unlockedAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {userAchievements.length > 5 && (
                        <Button variant="outline" className="w-full" data-testid="view-all-achievements">
                          View All {userAchievements.length} Achievements
                        </Button>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Trophy className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground">No achievements yet</p>
                      <p className="text-sm text-muted-foreground">Complete lessons to unlock achievements!</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Code Executions */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Code Executions</CardTitle>
                </CardHeader>
                <CardContent>
                  {executionsLoading ? (
                    <div className="space-y-3">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="animate-pulse">
                          <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : recentExecutions && recentExecutions.length > 0 ? (
                    <div className="space-y-4">
                      {recentExecutions.slice(0, 5).map((execution) => (
                        <div key={execution.id} className="p-3 border border-border rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant="outline">{execution.language}</Badge>
                            <span className={`text-xs px-2 py-1 rounded ${
                              execution.status === 'success' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-400'
                                : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400'
                            }`}>
                              {execution.status}
                            </span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(execution.createdAt).toLocaleString()}
                          </div>
                          {execution.executionTime && (
                            <div className="text-xs text-muted-foreground mt-1">
                              Execution time: {execution.executionTime}ms
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Target className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground">No code executions yet</p>
                      <p className="text-sm text-muted-foreground">Start coding to see your execution history!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
