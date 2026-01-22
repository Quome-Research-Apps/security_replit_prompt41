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
  Sparkles,
  BookOpen,
  Award,
  Download,
  Headphones,
} from "lucide-react";

export default function Subscribe() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/api/login");
    }
  }, [authLoading, isAuthenticated, setLocation]);

  const subscribeMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/subscriptions");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({
        title: "Subscription activated!",
        description: "You now have access to all courses.",
      });
      setLocation("/dashboard");
    },
    onError: () => {
      toast({
        title: "Subscription failed",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const features = [
    { icon: BookOpen, text: "Unlimited access to all courses" },
    { icon: Award, text: "Certificates of completion" },
    { icon: Download, text: "Downloadable resources" },
    { icon: Headphones, text: "Priority support" },
    { icon: Sparkles, text: "New courses added weekly" },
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
        <div className="max-w-2xl mx-auto text-center space-y-8">
          <div>
            <Badge className="mb-4">Pro Subscription</Badge>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">
              Unlock Your Full Potential
            </h1>
            <p className="text-lg text-muted-foreground">
              Get unlimited access to all courses and accelerate your learning journey.
            </p>
          </div>

          <Card className="border-primary">
            <CardContent className="p-8 space-y-8">
              <div className="text-center">
                <div className="text-5xl font-bold mb-2">
                  $19
                  <span className="text-lg font-normal text-muted-foreground">/month</span>
                </div>
                <p className="text-muted-foreground">Cancel anytime</p>
              </div>

              <div className="space-y-4">
                {features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <feature.icon className="h-4 w-4 text-primary" />
                    </div>
                    <span>{feature.text}</span>
                  </div>
                ))}
              </div>

              <Button
                className="w-full"
                size="lg"
                onClick={() => subscribeMutation.mutate()}
                disabled={subscribeMutation.isPending}
                data-testid="button-subscribe"
              >
                {subscribeMutation.isPending ? "Processing..." : "Start Pro Subscription"}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                By subscribing, you agree to our terms of service. Your subscription will
                automatically renew each month.
              </p>
            </CardContent>
          </Card>

          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-primary" />
              <span>30-day money-back guarantee</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-primary" />
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
