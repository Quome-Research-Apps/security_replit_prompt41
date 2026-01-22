import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Browse from "@/pages/browse";
import CourseDetail from "@/pages/course-detail";
import CoursePlayer from "@/pages/course-player";
import Dashboard from "@/pages/dashboard";
import InstructorDashboard from "@/pages/instructor-dashboard";
import CreateCourse from "@/pages/create-course";
import Subscribe from "@/pages/subscribe";
import BecomeInstructor from "@/pages/become-instructor";
import { Skeleton } from "@/components/ui/skeleton";

function AuthenticatedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isLoading, isAuthenticated } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 w-full max-w-md px-4">
          <Skeleton className="h-8 w-32 mx-auto" />
          <Skeleton className="h-4 w-48 mx-auto" />
        </div>
      </div>
    );
  }
  
  return <Component />;
}

function HomeRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="space-y-4 w-full max-w-md px-4">
          <Skeleton className="h-8 w-32 mx-auto" />
          <Skeleton className="h-4 w-48 mx-auto" />
        </div>
      </div>
    );
  }
  
  if (isAuthenticated) {
    return <Dashboard />;
  }
  
  return <Landing />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeRoute} />
      <Route path="/browse" component={Browse} />
      <Route path="/course/:id" component={CourseDetail} />
      <Route path="/learn/:id" component={() => <AuthenticatedRoute component={CoursePlayer} />} />
      <Route path="/dashboard" component={() => <AuthenticatedRoute component={Dashboard} />} />
      <Route path="/instructor" component={() => <AuthenticatedRoute component={InstructorDashboard} />} />
      <Route path="/create-course" component={() => <AuthenticatedRoute component={CreateCourse} />} />
      <Route path="/edit-course/:id" component={() => <AuthenticatedRoute component={CreateCourse} />} />
      <Route path="/subscribe" component={() => <AuthenticatedRoute component={Subscribe} />} />
      <Route path="/become-instructor" component={() => <AuthenticatedRoute component={BecomeInstructor} />} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="learnhub-theme">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
