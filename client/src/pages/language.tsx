import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Language, Lesson, Progress as ProgressType } from "@shared/schema";
import NavigationHeader from "@/components/navigation-header";
import Footer from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, BookOpen, Target, Play } from "lucide-react";
import YouTubePlayer from "@/components/youtube-player";

export default function Language() {
  const { id } = useParams();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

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

  const { data: language, isLoading: languageLoading, error: languageError } = useQuery<Language>({
    queryKey: ["/api/languages", id],
  });

  const { data: lessons, isLoading: lessonsLoading, error: lessonsError } = useQuery<Lesson[]>({
    queryKey: ["/api/languages", id, "lessons"],
  });

  const { data: progress, isLoading: progressLoading } = useQuery<ProgressType[]>({
    queryKey: ["/api/progress"],
  });

  // Handle errors
  useEffect(() => {
    if (languageError && isUnauthorizedError(languageError)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [languageError, toast]);

  if (isLoading || languageLoading || lessonsLoading) {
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

  if (!language) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Language Not Found</h1>
          <p className="text-muted-foreground mb-4">The requested programming language could not be found.</p>
          <Button asChild>
            <Link href="/">Return Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const completedLessons = progress?.filter(p => 
    p.completed && lessons?.some(l => l.id === p.lessonId)
  ).length || 0;
  
  const totalLessons = lessons?.length || 0;
  const completionPercentage = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader />
      
      {/* Language Header */}
      <section className="py-12 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-start space-x-6">
              <div className={`w-16 h-16 rounded-xl flex items-center justify-center text-white text-2xl`} 
                   style={{ backgroundColor: language.color }}>
                <i className={language.icon}></i>
              </div>
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2" data-testid="language-title">{language.name}</h1>
                <p className="text-muted-foreground text-lg mb-4">{language.description}</p>
                <div className="flex items-center space-x-4">
                  <Badge variant="secondary" data-testid="language-difficulty">
                    {language.difficulty}
                  </Badge>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <BookOpen className="w-4 h-4" />
                    <span data-testid="lesson-count">{totalLessons} lessons</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Progress Overview */}
            <div className="mt-8 p-6 bg-muted/30 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Your Progress</span>
                <span className="text-sm text-muted-foreground" data-testid="progress-text">
                  {completedLessons}/{totalLessons} lessons
                </span>
              </div>
              <Progress value={completionPercentage} className="h-2" data-testid="progress-bar" />
            </div>

            {/* YouTube Tutorial */}
            {language.youtubeUrl && (
              <div className="mt-8">
                <h3 className="text-xl font-semibold mb-4 flex items-center space-x-2">
                  <Play className="w-5 h-5" />
                  <span>Tutorial Video</span>
                </h3>
                <YouTubePlayer
                  videoUrl={language.youtubeUrl}
                  title={`${language.name} Programming Tutorial`}
                  thumbnail={language.youtubeThumbnail}
                  className="max-w-3xl"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Lessons Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold mb-8">Lessons</h2>
            
            {lessons && lessons.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lessons.map((lesson, index) => {
                  const isCompleted = progress?.some(p => 
                    p.lessonId === lesson.id && p.completed
                  );
                  const lessonProgress = progress?.find(p => p.lessonId === lesson.id);
                  
                  return (
                    <Card key={lesson.id} 
                          className={`hover:shadow-lg transition-all duration-300 cursor-pointer group ${
                            isCompleted ? 'border-green-500/50 bg-green-50/50 dark:bg-green-950/20' : ''
                          }`}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <CardTitle className="text-lg mb-2" data-testid={`lesson-title-${lesson.id}`}>
                              {lesson.title}
                            </CardTitle>
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <div className="flex items-center space-x-1">
                                <Clock className="w-3 h-3" />
                                <span>{lesson.estimatedMinutes} min</span>
                              </div>
                              <Badge variant="outline">
                                {lesson.level}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex flex-col items-center space-y-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                              isCompleted 
                                ? 'bg-green-500 text-white' 
                                : 'bg-muted text-muted-foreground'
                            }`}>
                              {index + 1}
                            </div>
                            {isCompleted && (
                              <div className="text-green-500">
                                <i className="fas fa-check text-xs"></i>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                          {lesson.content.substring(0, 100)}...
                        </p>
                        
                        {lessonProgress && (
                          <div className="mb-4 text-xs text-muted-foreground">
                            Score: {lessonProgress.score} | Attempts: {lessonProgress.attempts}
                          </div>
                        )}
                        
                        <Button 
                          asChild 
                          className="w-full" 
                          variant={isCompleted ? "outline" : "default"}
                          data-testid={`lesson-button-${lesson.id}`}
                        >
                          <Link href={`/lesson/${lesson.id}`}>
                            {isCompleted ? 'Review Lesson' : 'Start Lesson'}
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Target className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold mb-2">No Lessons Available</h3>
                <p className="text-muted-foreground">
                  Lessons for this language are coming soon!
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
