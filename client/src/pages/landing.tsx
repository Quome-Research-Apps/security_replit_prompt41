import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  GraduationCap,
  BookOpen,
  Trophy,
  Users,
  Play,
  Star,
  ArrowRight,
  CheckCircle,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  const features = [
    {
      icon: BookOpen,
      title: "Expert-Led Courses",
      description:
        "Learn from industry professionals with real-world experience and proven teaching methods.",
    },
    {
      icon: Trophy,
      title: "Certificates",
      description:
        "Earn recognized certificates upon course completion to showcase your achievements.",
    },
    {
      icon: TrendingUp,
      title: "Track Progress",
      description:
        "Monitor your learning journey with detailed progress tracking and analytics.",
    },
    {
      icon: Users,
      title: "Community",
      description:
        "Join a vibrant community of learners and instructors sharing knowledge.",
    },
    {
      icon: Sparkles,
      title: "Quality Content",
      description:
        "Access carefully curated courses with video lessons, quizzes, and resources.",
    },
    {
      icon: Play,
      title: "Learn Anywhere",
      description:
        "Access your courses on any device, anytime, with seamless progress sync.",
    },
  ];

  const stats = [
    { value: "10K+", label: "Students" },
    { value: "500+", label: "Courses" },
    { value: "100+", label: "Instructors" },
    { value: "95%", label: "Satisfaction" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">LearnHub</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/browse" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Browse Courses
            </Link>
            <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Features
            </a>
            <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a href="/api/login">
              <Button data-testid="button-login">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </a>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden py-20 md:py-32">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10" />
          <div className="container mx-auto px-4 relative">
            <div className="max-w-3xl mx-auto text-center space-y-8">
              <Badge variant="secondary" className="px-4 py-1.5">
                <Star className="h-3 w-3 mr-1.5 fill-yellow-400 text-yellow-400" />
                Trusted by 10,000+ learners worldwide
              </Badge>

              <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight">
                Master New Skills with{" "}
                <span className="text-primary">Expert-Led</span> Courses
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
                Transform your career with courses taught by industry
                professionals. Video lessons, quizzes, and certificates to
                validate your expertise.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <a href="/api/login">
                  <Button size="lg" className="text-base px-8" data-testid="button-start-learning">
                    Start Learning Free
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </a>
                <Link href="/browse">
                  <Button variant="outline" size="lg" className="text-base px-8" data-testid="button-browse-courses">
                    Browse Courses
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-6 pt-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>Free forever plan</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  <span>Cancel anytime</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 border-y bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-primary">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="py-20 md:py-28">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <Badge variant="secondary" className="mb-4">Features</Badge>
              <h2 className="text-3xl md:text-4xl font-serif font-bold">
                Everything You Need to Learn
              </h2>
              <p className="text-muted-foreground mt-4">
                Our platform provides all the tools you need to succeed in your
                learning journey.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, i) => (
                <Card
                  key={i}
                  className="group hover-elevate transition-all duration-300"
                >
                  <CardContent className="p-6">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="py-20 md:py-28 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <Badge variant="secondary" className="mb-4">Pricing</Badge>
              <h2 className="text-3xl md:text-4xl font-serif font-bold">
                Simple, Transparent Pricing
              </h2>
              <p className="text-muted-foreground mt-4">
                Choose the plan that works best for you.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              <Card className="relative">
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold">Free</h3>
                    <p className="text-sm text-muted-foreground">
                      Perfect for getting started
                    </p>
                  </div>
                  <div className="text-4xl font-bold">
                    $0<span className="text-lg font-normal text-muted-foreground">/mo</span>
                  </div>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Access to free courses
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Basic progress tracking
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Community access
                    </li>
                  </ul>
                  <a href="/api/login">
                    <Button variant="outline" className="w-full" data-testid="button-free-plan">
                      Get Started
                    </Button>
                  </a>
                </CardContent>
              </Card>

              <Card className="relative border-primary">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">
                    Most Popular
                  </Badge>
                </div>
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold">Pro</h3>
                    <p className="text-sm text-muted-foreground">
                      Unlimited learning access
                    </p>
                  </div>
                  <div className="text-4xl font-bold">
                    $19<span className="text-lg font-normal text-muted-foreground">/mo</span>
                  </div>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      All courses included
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Advanced progress tracking
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Certificates of completion
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Downloadable resources
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Priority support
                    </li>
                  </ul>
                  <a href="/api/login">
                    <Button className="w-full" data-testid="button-pro-plan">
                      Start Free Trial
                    </Button>
                  </a>
                </CardContent>
              </Card>

              <Card className="relative">
                <CardContent className="p-6 space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold">Individual Purchase</h3>
                    <p className="text-sm text-muted-foreground">
                      Buy courses individually
                    </p>
                  </div>
                  <div className="text-4xl font-bold">
                    From $9
                  </div>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Lifetime access to course
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      All course resources
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      Certificate included
                    </li>
                    <li className="flex items-center gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary" />
                      One-time payment
                    </li>
                  </ul>
                  <Link href="/browse">
                    <Button variant="outline" className="w-full" data-testid="button-browse-individual">
                      Browse Courses
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-20 md:py-28">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center space-y-8">
              <h2 className="text-3xl md:text-4xl font-serif font-bold">
                Ready to Start Learning?
              </h2>
              <p className="text-lg text-muted-foreground">
                Join thousands of students already learning on LearnHub.
              </p>
              <a href="/api/login">
                <Button size="lg" className="text-base px-8" data-testid="button-cta-final">
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <GraduationCap className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold">LearnHub</span>
            </div>
            <p className="text-sm text-muted-foreground">
              2025 LearnHub. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
