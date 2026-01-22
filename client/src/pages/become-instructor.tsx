import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  GraduationCap,
  ArrowLeft,
  CheckCircle,
  Users,
  DollarSign,
  BookOpen,
  TrendingUp,
  Award,
} from "lucide-react";

export default function BecomeInstructor() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/api/login");
    }
  }, [authLoading, isAuthenticated, setLocation]);

  const becomeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/become-instructor");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Welcome, Instructor!",
        description: "You can now create and sell courses.",
      });
      setLocation("/instructor");
    },
    onError: () => {
      toast({
        title: "Failed to upgrade",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const benefits = [
    {
      icon: DollarSign,
      title: "Earn Revenue",
      description: "Keep 70% of every course sale",
    },
    {
      icon: Users,
      title: "Reach Students",
      description: "Access our community of eager learners",
    },
    {
      icon: BookOpen,
      title: "Easy Course Creation",
      description: "Intuitive tools to build engaging courses",
    },
    {
      icon: TrendingUp,
      title: "Analytics Dashboard",
      description: "Track your performance and earnings",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/" className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">LearnHub</span>
            </Link>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto">
          <div className="text-center space-y-4 mb-12">
            <Badge variant="secondary">Become an Instructor</Badge>
            <h1 className="text-4xl md:text-5xl font-serif font-bold">
              Share Your Knowledge
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Join our community of instructors and start earning by teaching
              what you love.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-12">
            {benefits.map((benefit, i) => (
              <Card key={i} className="hover-elevate transition-all">
                <CardContent className="p-6">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-primary">
            <CardContent className="p-8 text-center space-y-6">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Ready to Get Started?</h2>
                <p className="text-muted-foreground">
                  Upgrade your account to start creating courses
                </p>
              </div>

              <Button
                size="lg"
                onClick={() => becomeMutation.mutate()}
                disabled={becomeMutation.isPending}
                data-testid="button-become-instructor"
              >
                {becomeMutation.isPending
                  ? "Processing..."
                  : "Become an Instructor"}
              </Button>

              <div className="flex flex-wrap justify-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>Free to join</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>No monthly fees</span>
                </div>
                <div className="flex items-center gap-1">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>Keep 70% revenue</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
