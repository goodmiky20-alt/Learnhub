import { useParams, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import NavigationHeader from "@/components/navigation-header";
import Footer from "@/components/footer";
import CodeEditorDemo from "@/components/code-editor";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Clock, Target, CheckCircle } from "lucide-react";

export default function Lesson() {
  const { id } = useParams();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);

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

  const { data: lesson, isLoading: lessonLoading, error: lessonError } = useQuery({
    queryKey: ["/api/lessons", id],
  });

  const { data: exercises, isLoading: exercisesLoading } = useQuery({
    queryKey: ["/api/lessons", id, "exercises"],
  });

  const { data: progress } = useQuery({
    queryKey: ["/api/progress"],
  });

  // Complete lesson mutation
  const completeLessonMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/progress", {
        lessonId: parseInt(id!),
        completed: true,
        score: 100,
        timeSpent: 30, // This would be tracked in a real app
      });
    },
    onSuccess: () => {
      toast({
        title: "Lesson Completed!",
        description: "Great job! You've completed this lesson.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/progress"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to complete lesson. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle errors
  useEffect(() => {
    if (lessonError && isUnauthorizedError(lessonError)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [lessonError, toast]);

  if (isLoading || lessonLoading || exercisesLoading) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-96 bg-muted rounded-lg mt-8"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="min-h-screen bg-background">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Lesson Not Found</h1>
          <p className="text-muted-foreground mb-4">The requested lesson could not be found.</p>
          <Button asChild>
            <Link href="/">Return Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const lessonProgress = progress?.find(p => p.lessonId === lesson.id);
  const isCompleted = lessonProgress?.completed || false;
  const currentExercise = exercises?.[currentExerciseIndex];
  const totalExercises = exercises?.length || 0;
  const exerciseProgress = totalExercises > 0 ? ((currentExerciseIndex + 1) / totalExercises) * 100 : 0;

  return (
    <div className="min-h-screen bg-background">
      <NavigationHeader />
      
      {/* Lesson Header */}
      <section className="py-8 border-b border-border">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center space-x-4 mb-4">
              <Button variant="ghost" size="sm" asChild data-testid="back-button">
                <Link href={lesson.languageId ? `/language/${lesson.languageId}` : "/"}>
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Link>
              </Button>
            </div>
            
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2" data-testid="lesson-title">{lesson.title}</h1>
                <div className="flex items-center space-x-4 mb-4">
                  <Badge variant="secondary">{lesson.level}</Badge>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>{lesson.estimatedMinutes} minutes</span>
                  </div>
                  {totalExercises > 0 && (
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                      <Target className="w-4 h-4" />
                      <span>{totalExercises} exercises</span>
                    </div>
                  )}
                </div>
                
                {isCompleted && (
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-medium">Completed</span>
                  </div>
                )}
              </div>
              
              {!isCompleted && (
                <Button 
                  onClick={() => completeLessonMutation.mutate()}
                  disabled={completeLessonMutation.isPending}
                  data-testid="complete-lesson-button"
                >
                  {completeLessonMutation.isPending ? "Completing..." : "Mark Complete"}
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Lesson Content */}
      <section className="py-8">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <Tabs defaultValue="content" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="content" data-testid="content-tab">Lesson Content</TabsTrigger>
                <TabsTrigger value="exercises" data-testid="exercises-tab">
                  Exercises {totalExercises > 0 && `(${totalExercises})`}
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="content" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Lesson Content</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose dark:prose-invert max-w-none">
                      <div dangerouslySetInnerHTML={{ __html: lesson.content.replace(/\n/g, '<br>') }} />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="exercises" className="mt-6">
                {exercises && exercises.length > 0 ? (
                  <div className="space-y-6">
                    {/* Exercise Progress */}
                    <Card>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle>Exercise Progress</CardTitle>
                          <span className="text-sm text-muted-foreground" data-testid="exercise-progress-text">
                            {currentExerciseIndex + 1} of {totalExercises}
                          </span>
                        </div>
                        <Progress value={exerciseProgress} className="h-2" data-testid="exercise-progress" />
                      </CardHeader>
                    </Card>
                    
                    {/* Current Exercise */}
                    {currentExercise && (
                      <Card>
                        <CardHeader>
                          <CardTitle data-testid="exercise-title">
                            Exercise {currentExerciseIndex + 1}: {currentExercise.difficulty}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="prose dark:prose-invert">
                              <p data-testid="exercise-question">{currentExercise.question}</p>
                            </div>
                            
                            <CodeEditorDemo 
                              initialCode={currentExercise.initialCode || ""}
                              exerciseId={currentExercise.id}
                            />
                            
                            <div className="flex items-center justify-between">
                              <div className="flex space-x-2">
                                <Button
                                  variant="outline"
                                  onClick={() => setCurrentExerciseIndex(Math.max(0, currentExerciseIndex - 1))}
                                  disabled={currentExerciseIndex === 0}
                                  data-testid="previous-exercise"
                                >
                                  Previous
                                </Button>
                                <Button
                                  variant="outline"
                                  onClick={() => setCurrentExerciseIndex(Math.min(totalExercises - 1, currentExerciseIndex + 1))}
                                  disabled={currentExerciseIndex === totalExercises - 1}
                                  data-testid="next-exercise"
                                >
                                  Next
                                </Button>
                              </div>
                              
                              <Badge variant="secondary">
                                {currentExercise.points} points
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="text-center py-12">
                      <Target className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-xl font-semibold mb-2">No Exercises Available</h3>
                      <p className="text-muted-foreground">
                        Exercises for this lesson are coming soon!
                      </p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
