import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { StarRating } from "@/components/star-rating";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  GraduationCap,
  Clock,
  Users,
  PlayCircle,
  FileText,
  CheckCircle,
  Lock,
  ArrowLeft,
  Download,
  Award,
} from "lucide-react";
import type { Course, Lesson, Review } from "@shared/schema";

type CourseDetail = Course & {
  instructor?: {
    id: string;
    firstName?: string | null;
    lastName?: string | null;
    profileImageUrl?: string | null;
  } | null;
  lessons?: Lesson[];
  reviews?: (Review & {
    user?: { firstName?: string | null; lastName?: string | null; profileImageUrl?: string | null };
  })[];
  lessonCount?: number;
  averageRating?: number;
  totalStudents?: number;
  duration?: number;
  isPurchased?: boolean;
  hasSubscription?: boolean;
  progress?: {
    completedLessons: number;
    totalLessons: number;
    progressPercent: number;
  } | null;
};

export default function CourseDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: course, isLoading } = useQuery<CourseDetail>({
    queryKey: ["/api/courses", id],
  });

  const purchaseMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/courses/${id}/purchase`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-courses"] });
      toast({
        title: "Course purchased!",
        description: "You now have access to all lessons.",
      });
    },
    onError: () => {
      toast({
        title: "Purchase failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const canAccess = course?.isPurchased || course?.hasSubscription;
  const instructorName = course?.instructor
    ? `${course.instructor.firstName || ""} ${course.instructor.lastName || ""}`.trim() || "Instructor"
    : "Instructor";

  if (isLoading || authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
          <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">LearnHub</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-8 w-1/4 mb-4" />
          <Skeleton className="aspect-video max-w-3xl mb-8" />
          <Skeleton className="h-6 w-1/2 mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Course not found</h2>
          <Link href="/browse">
            <Button variant="outline">Browse Courses</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-4">
            <Link href="/browse">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl hidden sm:inline">LearnHub</span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            {user ? (
              <Link href="/dashboard">
                <Button variant="outline" data-testid="button-dashboard">Dashboard</Button>
              </Link>
            ) : (
              <a href="/api/login">
                <Button data-testid="button-login">Sign In</Button>
              </a>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="bg-gradient-to-br from-primary/5 via-transparent to-accent/10 py-12">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                {course.category && (
                  <Badge variant="secondary">{course.category}</Badge>
                )}
                <h1 className="text-3xl md:text-4xl font-serif font-bold">
                  {course.title}
                </h1>
                <p className="text-lg text-muted-foreground">
                  {course.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-sm">
                  {course.averageRating !== undefined && course.averageRating > 0 && (
                    <div className="flex items-center gap-1">
                      <StarRating rating={course.averageRating} showValue />
                      <span className="text-muted-foreground">
                        ({course.reviews?.length || 0} reviews)
                      </span>
                    </div>
                  )}
                  {course.totalStudents !== undefined && (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {course.totalStudents} students
                    </span>
                  )}
                  {course.duration !== undefined && (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      {Math.round(course.duration / 60)} hours
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <PlayCircle className="h-4 w-4" />
                    {course.lessonCount || course.lessons?.length || 0} lessons
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src={course.instructor?.profileImageUrl || undefined} />
                    <AvatarFallback>
                      {instructorName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm text-muted-foreground">Instructor</p>
                    <p className="font-medium">{instructorName}</p>
                  </div>
                </div>
              </div>

              <div>
                <Card className="sticky top-24">
                  <CardContent className="p-6 space-y-6">
                    <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                      {course.thumbnailUrl ? (
                        <img
                          src={course.thumbnailUrl}
                          alt={course.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
                          <PlayCircle className="h-16 w-16 text-primary/40" />
                        </div>
                      )}
                    </div>

                    <div className="text-center">
                      <div className="text-3xl font-bold text-primary">
                        ${parseFloat(course.price).toFixed(2)}
                      </div>
                    </div>

                    {course.progress && canAccess && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Your progress</span>
                          <span>{course.progress.progressPercent}%</span>
                        </div>
                        <Progress value={course.progress.progressPercent} />
                        <p className="text-xs text-muted-foreground text-center">
                          {course.progress.completedLessons} of{" "}
                          {course.progress.totalLessons} lessons completed
                        </p>
                      </div>
                    )}

                    {user ? (
                      canAccess ? (
                        <Button
                          className="w-full"
                          size="lg"
                          onClick={() => setLocation(`/learn/${course.id}`)}
                          data-testid="button-continue-learning"
                        >
                          <PlayCircle className="h-4 w-4 mr-2" />
                          Continue Learning
                        </Button>
                      ) : (
                        <Button
                          className="w-full"
                          size="lg"
                          onClick={() => purchaseMutation.mutate()}
                          disabled={purchaseMutation.isPending}
                          data-testid="button-purchase"
                        >
                          {purchaseMutation.isPending
                            ? "Processing..."
                            : "Purchase Course"}
                        </Button>
                      )
                    ) : (
                      <a href="/api/login">
                        <Button className="w-full" size="lg" data-testid="button-login-to-purchase">
                          Sign In to Purchase
                        </Button>
                      </a>
                    )}

                    <div className="space-y-3 text-sm">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-primary" />
                        <span>Lifetime access</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-primary" />
                        <span>Certificate of completion</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Download className="h-4 w-4 text-primary" />
                        <span>Downloadable resources</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="container mx-auto px-4">
            <Tabs defaultValue="curriculum" className="space-y-6">
              <TabsList>
                <TabsTrigger value="curriculum" data-testid="tab-curriculum">
                  Curriculum
                </TabsTrigger>
                <TabsTrigger value="reviews" data-testid="tab-reviews">
                  Reviews ({course.reviews?.length || 0})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="curriculum" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Course Content</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-2">
                        {course.lessons && course.lessons.length > 0 ? (
                          course.lessons.map((lesson, index) => (
                            <div
                              key={lesson.id}
                              className="flex items-center gap-4 p-3 rounded-lg hover-elevate bg-muted/30"
                              data-testid={`lesson-${lesson.id}`}
                            >
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                                {index + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">
                                  {lesson.title}
                                </p>
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    {lesson.type === "video" && (
                                      <PlayCircle className="h-3 w-3" />
                                    )}
                                    {lesson.type === "text" && (
                                      <FileText className="h-3 w-3" />
                                    )}
                                    {lesson.type === "quiz" && (
                                      <CheckCircle className="h-3 w-3" />
                                    )}
                                    {lesson.type}
                                  </span>
                                  {lesson.duration && (
                                    <span>
                                      {Math.round(lesson.duration / 60)} min
                                    </span>
                                  )}
                                </div>
                              </div>
                              {!canAccess && index > 0 && (
                                <Lock className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                          ))
                        ) : (
                          <p className="text-muted-foreground text-center py-8">
                            No lessons available yet
                          </p>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Student Reviews</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {course.reviews && course.reviews.length > 0 ? (
                      <div className="space-y-4">
                        {course.reviews.map((review) => {
                          const reviewerName = review.user
                            ? `${review.user.firstName || ""} ${review.user.lastName || ""}`.trim() || "Student"
                            : "Student";
                          return (
                            <div
                              key={review.id}
                              className="flex gap-4 p-4 rounded-lg bg-muted/30"
                              data-testid={`review-${review.id}`}
                            >
                              <Avatar>
                                <AvatarImage
                                  src={review.user?.profileImageUrl || undefined}
                                />
                                <AvatarFallback>
                                  {reviewerName.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 space-y-2">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="font-medium">{reviewerName}</p>
                                    <StarRating rating={review.rating} size="sm" />
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    {review.createdAt &&
                                      new Date(review.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                {review.comment && (
                                  <p className="text-sm text-muted-foreground">
                                    {review.comment}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-muted-foreground text-center py-8">
                        No reviews yet. Be the first to review!
                      </p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </section>
      </main>
    </div>
  );
}
