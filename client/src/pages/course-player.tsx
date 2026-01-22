import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { VideoPlayer } from "@/components/video-player";
import { StarRating } from "@/components/star-rating";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  GraduationCap,
  PlayCircle,
  FileText,
  CheckCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  HelpCircle,
  Award,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { Course, Lesson, QuizQuestion, Resource } from "@shared/schema";

type LessonWithDetails = Lesson & {
  quizQuestions?: QuizQuestion[];
  resources?: Resource[];
  isCompleted?: boolean;
};

type CourseWithLessons = Course & {
  lessons?: LessonWithDetails[];
  progress?: {
    completedLessons: number;
    totalLessons: number;
    progressPercent: number;
    certificateIssued?: boolean;
    certificateUrl?: string;
  } | null;
};

export default function CoursePlayer() {
  const { id } = useParams<{ id: string }>();
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [showQuizResults, setShowQuizResults] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [showCertificateDialog, setShowCertificateDialog] = useState(false);

  const { data: course, isLoading } = useQuery<CourseWithLessons>({
    queryKey: ["/api/courses", id, "learn"],
    enabled: isAuthenticated,
  });

  const completeLessonMutation = useMutation({
    mutationFn: async (lessonId: string) => {
      return apiRequest("POST", `/api/lessons/${lessonId}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", id, "learn"] });
    },
  });

  const submitReviewMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/courses/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", id] });
      setShowReviewDialog(false);
      toast({
        title: "Review submitted!",
        description: "Thank you for your feedback.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to submit review",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
    }
  }, [authLoading, isAuthenticated, setLocation]);

  const currentLesson = course?.lessons?.[currentLessonIndex];
  const isLastLesson = currentLessonIndex === (course?.lessons?.length || 0) - 1;
  const isFirstLesson = currentLessonIndex === 0;

  const handleNextLesson = () => {
    if (!isLastLesson && course?.lessons) {
      setCurrentLessonIndex(currentLessonIndex + 1);
      setQuizAnswers({});
      setShowQuizResults(false);
    }
  };

  const handlePrevLesson = () => {
    if (!isFirstLesson) {
      setCurrentLessonIndex(currentLessonIndex - 1);
      setQuizAnswers({});
      setShowQuizResults(false);
    }
  };

  const handleCompleteLesson = () => {
    if (currentLesson) {
      completeLessonMutation.mutate(currentLesson.id);
      if (isLastLesson && course?.progress?.progressPercent === 100) {
        setShowCertificateDialog(true);
      }
    }
  };

  const handleSubmitQuiz = () => {
    if (!currentLesson?.quizQuestions) return;

    let correct = 0;
    currentLesson.quizQuestions.forEach((q) => {
      if (quizAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });

    const score = Math.round((correct / currentLesson.quizQuestions.length) * 100);
    setQuizScore(score);
    setShowQuizResults(true);

    if (score >= 70) {
      handleCompleteLesson();
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 w-full border-b bg-background">
          <div className="container mx-auto flex h-14 items-center justify-between px-4">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-8 w-24" />
          </div>
        </header>
        <div className="flex">
          <div className="flex-1 p-6">
            <Skeleton className="aspect-video w-full max-w-4xl" />
          </div>
          <div className="w-80 border-l p-4">
            <Skeleton className="h-8 w-full mb-4" />
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full mb-2" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Course not found</h2>
          <Link href="/dashboard">
            <Button variant="outline">Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="flex h-14 items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-4">
            <Link href={`/course/${id}`}>
              <Button variant="ghost" size="sm" data-testid="button-back-to-course">
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back to Course
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6" />
            <h1 className="text-sm font-medium truncate max-w-md">
              {course.title}
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {course.progress && (
              <div className="hidden sm:flex items-center gap-2">
                <Progress value={course.progress.progressPercent} className="w-32" />
                <span className="text-sm text-muted-foreground">
                  {course.progress.progressPercent}%
                </span>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowReviewDialog(true)}
              data-testid="button-leave-review"
            >
              Leave Review
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-4xl mx-auto space-y-6">
            {currentLesson ? (
              <>
                <div>
                  <Badge variant="secondary" className="mb-2">
                    Lesson {currentLessonIndex + 1} of {course.lessons?.length}
                  </Badge>
                  <h2 className="text-2xl font-bold">{currentLesson.title}</h2>
                  {currentLesson.description && (
                    <p className="text-muted-foreground mt-2">
                      {currentLesson.description}
                    </p>
                  )}
                </div>

                {currentLesson.type === "video" && currentLesson.videoUrl && (
                  <VideoPlayer
                    src={currentLesson.videoUrl}
                    title={currentLesson.title}
                    onComplete={handleCompleteLesson}
                  />
                )}

                {currentLesson.type === "text" && currentLesson.content && (
                  <Card>
                    <CardContent className="p-6 prose dark:prose-invert max-w-none">
                      <div dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
                    </CardContent>
                  </Card>
                )}

                {currentLesson.type === "quiz" &&
                  currentLesson.quizQuestions &&
                  currentLesson.quizQuestions.length > 0 && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <HelpCircle className="h-5 w-5" />
                          Quiz
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {showQuizResults ? (
                          <div className="text-center py-8 space-y-4">
                            <div
                              className={`text-5xl font-bold ${
                                quizScore >= 70 ? "text-green-500" : "text-red-500"
                              }`}
                            >
                              {quizScore}%
                            </div>
                            <p className="text-lg">
                              {quizScore >= 70
                                ? "Great job! You passed the quiz."
                                : "Keep learning and try again."}
                            </p>
                            {quizScore < 70 && (
                              <Button
                                onClick={() => {
                                  setShowQuizResults(false);
                                  setQuizAnswers({});
                                }}
                                data-testid="button-retry-quiz"
                              >
                                Try Again
                              </Button>
                            )}
                          </div>
                        ) : (
                          <>
                            {currentLesson.quizQuestions.map((question, qIndex) => (
                              <div key={question.id} className="space-y-3">
                                <p className="font-medium">
                                  {qIndex + 1}. {question.question}
                                </p>
                                <RadioGroup
                                  value={quizAnswers[question.id]?.toString()}
                                  onValueChange={(val) =>
                                    setQuizAnswers({
                                      ...quizAnswers,
                                      [question.id]: parseInt(val),
                                    })
                                  }
                                >
                                  {question.options.map((option, oIndex) => (
                                    <div
                                      key={oIndex}
                                      className="flex items-center space-x-2"
                                    >
                                      <RadioGroupItem
                                        value={oIndex.toString()}
                                        id={`${question.id}-${oIndex}`}
                                        data-testid={`quiz-option-${question.id}-${oIndex}`}
                                      />
                                      <Label htmlFor={`${question.id}-${oIndex}`}>
                                        {option}
                                      </Label>
                                    </div>
                                  ))}
                                </RadioGroup>
                              </div>
                            ))}
                            <Button
                              onClick={handleSubmitQuiz}
                              disabled={
                                Object.keys(quizAnswers).length !==
                                currentLesson.quizQuestions.length
                              }
                              data-testid="button-submit-quiz"
                            >
                              Submit Quiz
                            </Button>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  )}

                {currentLesson.resources && currentLesson.resources.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Download className="h-5 w-5" />
                        Resources
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {currentLesson.resources.map((resource) => (
                          <a
                            key={resource.id}
                            href={resource.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-3 rounded-lg hover-elevate bg-muted/30"
                            data-testid={`resource-${resource.id}`}
                          >
                            <FileText className="h-4 w-4 text-primary" />
                            <span className="flex-1">{resource.title}</span>
                            <Download className="h-4 w-4 text-muted-foreground" />
                          </a>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="flex items-center justify-between pt-4">
                  <Button
                    variant="outline"
                    onClick={handlePrevLesson}
                    disabled={isFirstLesson}
                    data-testid="button-prev-lesson"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>

                  {currentLesson.type !== "quiz" && !currentLesson.isCompleted && (
                    <Button
                      variant="secondary"
                      onClick={handleCompleteLesson}
                      disabled={completeLessonMutation.isPending}
                      data-testid="button-mark-complete"
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Mark as Complete
                    </Button>
                  )}

                  <Button
                    onClick={handleNextLesson}
                    disabled={isLastLesson}
                    data-testid="button-next-lesson"
                  >
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-16">
                <p className="text-muted-foreground">No lessons available</p>
              </div>
            )}
          </div>
        </main>

        <aside className="w-80 border-l bg-muted/20 hidden lg:block">
          <div className="p-4 border-b">
            <h3 className="font-semibold">Course Content</h3>
          </div>
          <ScrollArea className="h-[calc(100vh-8rem)]">
            <div className="p-2">
              {course.lessons?.map((lesson, index) => (
                <button
                  key={lesson.id}
                  onClick={() => {
                    setCurrentLessonIndex(index);
                    setQuizAnswers({});
                    setShowQuizResults(false);
                  }}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
                    index === currentLessonIndex
                      ? "bg-primary/10 text-primary"
                      : "hover-elevate"
                  }`}
                  data-testid={`sidebar-lesson-${lesson.id}`}
                >
                  <div
                    className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-medium ${
                      lesson.isCompleted
                        ? "bg-green-500 text-white"
                        : "bg-muted"
                    }`}
                  >
                    {lesson.isCompleted ? (
                      <CheckCircle className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{lesson.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {lesson.type}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </aside>
      </div>

      <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave a Review</DialogTitle>
            <DialogDescription>
              Share your experience with this course
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Rating</Label>
              <StarRating
                rating={reviewRating}
                size="lg"
                interactive
                onRatingChange={setReviewRating}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="review-comment">Comment (optional)</Label>
              <Textarea
                id="review-comment"
                placeholder="What did you think of this course?"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                data-testid="textarea-review"
              />
            </div>
            <Button
              className="w-full"
              onClick={() => submitReviewMutation.mutate()}
              disabled={submitReviewMutation.isPending}
              data-testid="button-submit-review"
            >
              {submitReviewMutation.isPending ? "Submitting..." : "Submit Review"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showCertificateDialog} onOpenChange={setShowCertificateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Award className="h-6 w-6 text-primary" />
              Congratulations!
            </DialogTitle>
            <DialogDescription>
              You've completed this course
            </DialogDescription>
          </DialogHeader>
          <div className="text-center py-8 space-y-4">
            <div className="h-24 w-24 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Award className="h-12 w-12 text-primary" />
            </div>
            <p className="text-lg font-medium">
              Your certificate is ready!
            </p>
            <p className="text-muted-foreground">
              You can download your certificate from your dashboard.
            </p>
            <div className="flex gap-2 justify-center">
              <Button variant="outline" onClick={() => setShowCertificateDialog(false)}>
                Continue Learning
              </Button>
              <Link href="/dashboard">
                <Button data-testid="button-go-to-dashboard">
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
