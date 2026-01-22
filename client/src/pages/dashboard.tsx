import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ThemeToggle } from "@/components/theme-toggle";
import { ProgressRing } from "@/components/progress-ring";
import { useAuth } from "@/hooks/use-auth";
import {
  GraduationCap,
  BookOpen,
  PlayCircle,
  Award,
  Clock,
  ChevronRight,
  Plus,
  Settings,
  LogOut,
  CreditCard,
  TrendingUp,
} from "lucide-react";
import type { Course, CourseProgress, Subscription } from "@shared/schema";

type EnrolledCourse = Course & {
  progress?: {
    completedLessons: number;
    totalLessons: number;
    progressPercent: number;
    certificateIssued?: boolean;
    certificateUrl?: string;
  } | null;
  lessonCount?: number;
};

type DashboardData = {
  enrolledCourses: EnrolledCourse[];
  createdCourses?: Course[];
  subscription?: Subscription | null;
  profile?: {
    role: "student" | "instructor";
    hasSubscription: boolean;
  };
  stats?: {
    totalCourses: number;
    completedCourses: number;
    totalLearningTime: number;
    certificatesEarned: number;
  };
};

export default function Dashboard() {
  const { user, isLoading: authLoading, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();

  const { data: dashboard, isLoading } = useQuery<DashboardData>({
    queryKey: ["/api/dashboard"],
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
    }
  }, [authLoading, isAuthenticated, setLocation]);

  const userName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User"
    : "User";

  const isInstructor = dashboard?.profile?.role === "instructor";

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 w-full border-b bg-background">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-9 rounded-full" />
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          <Skeleton className="h-10 w-48 mb-8" />
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-64 w-full" />
        </main>
      </div>
    );
  }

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

          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="/browse"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Browse Courses
            </Link>
            {isInstructor && (
              <Link
                href="/instructor"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                Instructor Dashboard
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback>{userName.charAt(0).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="hidden sm:inline text-sm font-medium">{userName}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => logout()} data-testid="button-logout">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold">Welcome back, {userName.split(" ")[0]}!</h1>
            <p className="text-muted-foreground">Continue your learning journey</p>
          </div>

          <div className="flex gap-2">
            {!isInstructor && (
              <Link href="/become-instructor">
                <Button variant="outline" data-testid="button-become-instructor">
                  <Plus className="h-4 w-4 mr-2" />
                  Become Instructor
                </Button>
              </Link>
            )}
            {!dashboard?.subscription?.isActive && (
              <Link href="/subscribe">
                <Button data-testid="button-subscribe">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Get Pro Access
                </Button>
              </Link>
            )}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{dashboard?.stats?.totalCourses || 0}</p>
                <p className="text-sm text-muted-foreground">Enrolled Courses</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                <Award className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{dashboard?.stats?.completedCourses || 0}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Clock className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {Math.round((dashboard?.stats?.totalLearningTime || 0) / 60)}h
                </p>
                <p className="text-sm text-muted-foreground">Learning Time</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex items-center gap-4">
              <div className="h-12 w-12 rounded-lg bg-yellow-500/10 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-yellow-500" />
              </div>
              <div>
                <p className="text-2xl font-bold">{dashboard?.stats?.certificatesEarned || 0}</p>
                <p className="text-sm text-muted-foreground">Certificates</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {dashboard?.subscription?.isActive && (
          <Card className="mb-8 border-primary/50">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Badge className="bg-primary">Pro</Badge>
                <span className="text-sm">
                  Subscription active until{" "}
                  {dashboard.subscription.expiresAt &&
                    new Date(dashboard.subscription.expiresAt).toLocaleDateString()}
                </span>
              </div>
              <Button variant="ghost" size="sm">
                Manage
              </Button>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="in-progress" className="space-y-6">
          <TabsList>
            <TabsTrigger value="in-progress" data-testid="tab-in-progress">
              In Progress
            </TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">
              Completed
            </TabsTrigger>
            <TabsTrigger value="certificates" data-testid="tab-certificates">
              Certificates
            </TabsTrigger>
          </TabsList>

          <TabsContent value="in-progress">
            {dashboard?.enrolledCourses && dashboard.enrolledCourses.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dashboard.enrolledCourses
                  .filter((c) => (c.progress?.progressPercent || 0) < 100)
                  .map((course) => (
                    <Link key={course.id} href={`/learn/${course.id}`}>
                      <Card
                        className="group cursor-pointer hover-elevate transition-all"
                        data-testid={`enrolled-course-${course.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex gap-4">
                            <div className="h-20 w-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                              {course.thumbnailUrl ? (
                                <img
                                  src={course.thumbnailUrl}
                                  alt={course.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="h-full w-full flex items-center justify-center">
                                  <PlayCircle className="h-8 w-8 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                                {course.title}
                              </h3>
                              <p className="text-sm text-muted-foreground mt-1">
                                {course.progress?.completedLessons || 0} /{" "}
                                {course.progress?.totalLessons || course.lessonCount || 0} lessons
                              </p>
                              <div className="mt-3 flex items-center gap-2">
                                <Progress
                                  value={course.progress?.progressPercent || 0}
                                  className="flex-1"
                                />
                                <span className="text-xs font-medium">
                                  {course.progress?.progressPercent || 0}%
                                </span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No courses in progress</h3>
                  <p className="text-muted-foreground mb-4">
                    Start learning by browsing our course catalog
                  </p>
                  <Link href="/browse">
                    <Button data-testid="button-browse-courses">Browse Courses</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="completed">
            {dashboard?.enrolledCourses &&
            dashboard.enrolledCourses.filter((c) => c.progress?.progressPercent === 100).length >
              0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dashboard.enrolledCourses
                  .filter((c) => c.progress?.progressPercent === 100)
                  .map((course) => (
                    <Card key={course.id} data-testid={`completed-course-${course.id}`}>
                      <CardContent className="p-4">
                        <div className="flex gap-4">
                          <div className="h-20 w-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                            {course.thumbnailUrl ? (
                              <img
                                src={course.thumbnailUrl}
                                alt={course.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="h-full w-full flex items-center justify-center">
                                <Award className="h-8 w-8 text-green-500" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold truncate">{course.title}</h3>
                            <div className="flex items-center gap-1 mt-2 text-green-500">
                              <Award className="h-4 w-4" />
                              <span className="text-sm">Completed</span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Award className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No completed courses yet</h3>
                  <p className="text-muted-foreground">
                    Complete a course to see it here
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="certificates">
            {dashboard?.enrolledCourses &&
            dashboard.enrolledCourses.filter((c) => c.progress?.certificateIssued).length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dashboard.enrolledCourses
                  .filter((c) => c.progress?.certificateIssued)
                  .map((course) => (
                    <Card
                      key={course.id}
                      className="hover-elevate"
                      data-testid={`certificate-${course.id}`}
                    >
                      <CardContent className="p-6 text-center">
                        <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                          <Award className="h-10 w-10 text-primary" />
                        </div>
                        <h3 className="font-semibold mb-2">{course.title}</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Certificate of Completion
                        </p>
                        <Button variant="outline" size="sm">
                          Download
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
              </div>
            ) : (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Award className="h-8 w-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">No certificates yet</h3>
                  <p className="text-muted-foreground">
                    Complete courses to earn certificates
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
