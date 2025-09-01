import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Target, Clock, Zap } from "lucide-react";

export default function ProgressDashboard() {
  const { isAuthenticated } = useAuth();

  const { data: progress, isLoading: progressLoading } = useQuery({
    queryKey: ["/api/progress"],
    enabled: isAuthenticated,
  });

  const { data: languages, isLoading: languagesLoading } = useQuery({
    queryKey: ["/api/languages"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/stats"],
    enabled: isAuthenticated,
  });

  const { data: userAchievements, isLoading: achievementsLoading } = useQuery({
    queryKey: ["/api/user-achievements"],
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return null;
  }

  const getLanguageProgress = () => {
    if (!progress || !languages) return [];
    
    const languageProgressMap = new Map();
    
    languages.forEach(language => {
      const languageLessons = progress.filter(p => {
        // This is a simplified approach - in a real app, you'd need to join with lessons table
        // For now, we'll group by language based on some pattern or use mock data
        return true; // Placeholder
      });
      
      const completedLessons = languageLessons.filter(p => p.completed).length;
      const totalLessons = Math.max(languageLessons.length, 10); // Mock total
      
      languageProgressMap.set(language.id, {
        language: language.name,
        completed: completedLessons,
        total: totalLessons,
        percentage: totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0,
      });
    });
    
    return Array.from(languageProgressMap.values()).slice(0, 3);
  };

  const languageProgress = getLanguageProgress();

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4" data-testid="progress-title">
              Track Your Learning Journey
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto" data-testid="progress-description">
              Monitor your progress, earn achievements, and see your coding skills improve over time with detailed analytics.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Progress Overview */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle data-testid="learning-progress-title">Learning Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  {progressLoading || languagesLoading ? (
                    <div className="space-y-6">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Skeleton className="h-4 w-32" />
                            <Skeleton className="h-4 w-16" />
                          </div>
                          <Skeleton className="h-2 w-full" />
                        </div>
                      ))}
                    </div>
                  ) : languageProgress.length > 0 ? (
                    <div className="space-y-6">
                      {languageProgress.map((lang, index) => (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium" data-testid={`progress-language-${index}`}>
                              {lang.language} Fundamentals
                            </span>
                            <span className="text-sm text-muted-foreground" data-testid={`progress-count-${index}`}>
                              {lang.completed}/{lang.total} lessons
                            </span>
                          </div>
                          <Progress value={lang.percentage} className="h-2" data-testid={`progress-bar-${index}`} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Target className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground">Start learning to track your progress!</p>
                    </div>
                  )}
                  
                  {/* Statistics */}
                  <div className="mt-8 grid grid-cols-3 gap-4">
                    {statsLoading ? (
                      [...Array(3)].map((_, i) => (
                        <div key={i} className="text-center p-4 bg-muted/50 rounded-lg">
                          <Skeleton className="h-8 w-12 mx-auto mb-2" />
                          <Skeleton className="h-4 w-20 mx-auto" />
                        </div>
                      ))
                    ) : stats ? (
                      <>
                        <div className="text-center p-4 bg-muted/50 rounded-lg">
                          <div className="text-2xl font-bold text-primary" data-testid="stat-exercises">
                            {stats.totalExercisesCompleted}
                          </div>
                          <div className="text-sm text-muted-foreground">Exercises Completed</div>
                        </div>
                        <div className="text-center p-4 bg-muted/50 rounded-lg">
                          <div className="text-2xl font-bold text-green-600" data-testid="stat-hours">
                            {Math.floor(stats.totalTimeSpent / 60)}
                          </div>
                          <div className="text-sm text-muted-foreground">Hours Learned</div>
                        </div>
                        <div className="text-center p-4 bg-muted/50 rounded-lg">
                          <div className="text-2xl font-bold text-purple-600" data-testid="stat-streak">
                            {stats.currentStreak}
                          </div>
                          <div className="text-sm text-muted-foreground">Day Streak</div>
                        </div>
                      </>
                    ) : (
                      [...Array(3)].map((_, i) => (
                        <div key={i} className="text-center p-4 bg-muted/50 rounded-lg">
                          <div className="text-2xl font-bold text-muted-foreground">0</div>
                          <div className="text-sm text-muted-foreground">No Data</div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Recent Achievements */}
            <Card>
              <CardHeader>
                <CardTitle data-testid="achievements-title">Recent Achievements</CardTitle>
              </CardHeader>
              <CardContent>
                {achievementsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                        <Skeleton className="w-12 h-12 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : userAchievements && userAchievements.length > 0 ? (
                  <div className="space-y-4">
                    {userAchievements.slice(0, 3).map((achievement, index) => (
                      <div key={achievement.id} className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                        <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                          <Trophy className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <div className="font-medium" data-testid={`achievement-${index}`}>
                            Achievement Unlocked
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {new Date(achievement.unlockedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    ))}
                    
                    <Button variant="outline" className="w-full" data-testid="view-achievements">
                      View All Achievements
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Mock achievements for demo */}
                    <div className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                      <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                        <Trophy className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="font-medium">First Steps</div>
                        <div className="text-sm text-muted-foreground">Start learning to unlock</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                      <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                        <Zap className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="font-medium">Code Runner</div>
                        <div className="text-sm text-muted-foreground">Execute your first code</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <div className="font-medium">Week Warrior</div>
                        <div className="text-sm text-muted-foreground">Build a learning streak</div>
                      </div>
                    </div>
                    
                    <Button variant="outline" className="w-full" data-testid="start-learning-achievements">
                      Start Learning to Unlock
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
