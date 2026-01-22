import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation, Link, useParams } from "wouter";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  GraduationCap,
  ArrowLeft,
  Plus,
  Trash2,
  GripVertical,
  Save,
  Eye,
} from "lucide-react";
import type { Course, Lesson } from "@shared/schema";

const lessonSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  type: z.enum(["video", "text", "quiz"]),
  content: z.string().optional(),
  videoUrl: z.string().optional(),
  duration: z.number().optional(),
  orderIndex: z.number(),
});

const courseSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  category: z.string().min(1, "Category is required"),
  price: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
    message: "Price must be a valid number",
  }),
  thumbnailUrl: z.string().optional(),
  isPublished: z.boolean().default(false),
  lessons: z.array(lessonSchema).optional(),
});

type CourseFormValues = z.infer<typeof courseSchema>;

const categories = [
  "Technology",
  "Business",
  "Design",
  "Marketing",
  "Personal Development",
  "Photography",
  "Music",
];

export default function CreateCourse() {
  const { id } = useParams<{ id?: string }>();
  const isEditing = !!id;
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const { data: existingCourse, isLoading: courseLoading } = useQuery<
    Course & { lessons?: Lesson[] }
  >({
    queryKey: ["/api/courses", id],
    enabled: isEditing && isAuthenticated,
  });

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      price: "0",
      thumbnailUrl: "",
      isPublished: false,
      lessons: [],
    },
  });

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: "lessons",
  });

  useEffect(() => {
    if (existingCourse) {
      form.reset({
        title: existingCourse.title,
        description: existingCourse.description,
        category: existingCourse.category || "",
        price: existingCourse.price,
        thumbnailUrl: existingCourse.thumbnailUrl || "",
        isPublished: existingCourse.isPublished || false,
        lessons: existingCourse.lessons?.map((l, i) => ({
          id: l.id,
          title: l.title,
          description: l.description || "",
          type: l.type,
          content: l.content || "",
          videoUrl: l.videoUrl || "",
          duration: l.duration || 0,
          orderIndex: i,
        })) || [],
      });
    }
  }, [existingCourse, form]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      setLocation("/");
    }
  }, [authLoading, isAuthenticated, setLocation]);

  const createMutation = useMutation({
    mutationFn: async (data: CourseFormValues) => {
      if (isEditing) {
        return apiRequest("PUT", `/api/courses/${id}`, data);
      }
      return apiRequest("POST", "/api/courses", data);
    },
    onSuccess: (result: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/instructor/dashboard"] });
      toast({
        title: isEditing ? "Course updated!" : "Course created!",
        description: isEditing
          ? "Your changes have been saved."
          : "Your course has been created successfully.",
      });
      setLocation(isEditing ? "/instructor" : `/edit-course/${result.id}`);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save course. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CourseFormValues) => {
    createMutation.mutate(data);
  };

  const addLesson = () => {
    append({
      title: `Lesson ${fields.length + 1}`,
      description: "",
      type: "video",
      content: "",
      videoUrl: "",
      duration: 0,
      orderIndex: fields.length,
    });
  };

  if (authLoading || (isEditing && courseLoading)) {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 w-full border-b bg-background">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-24" />
          </div>
        </header>
        <main className="container mx-auto px-4 py-8 max-w-4xl">
          <Skeleton className="h-10 w-48 mb-8" />
          <Skeleton className="h-64 w-full" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 gap-4">
          <div className="flex items-center gap-4">
            <Link href="/instructor">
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
            {isEditing && (
              <Link href={`/course/${id}`}>
                <Button variant="outline" data-testid="button-preview">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
              </Link>
            )}
            <Button
              onClick={form.handleSubmit(onSubmit)}
              disabled={createMutation.isPending}
              data-testid="button-save"
            >
              <Save className="h-4 w-4 mr-2" />
              {createMutation.isPending ? "Saving..." : "Save Course"}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-serif font-bold mb-8">
          {isEditing ? "Edit Course" : "Create New Course"}
        </h1>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Course Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Complete Web Development Bootcamp"
                          {...field}
                          data-testid="input-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe what students will learn..."
                          className="min-h-32"
                          {...field}
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((cat) => (
                              <SelectItem key={cat} value={cat}>
                                {cat}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price ($)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="29.99"
                            {...field}
                            data-testid="input-price"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="thumbnailUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thumbnail URL (optional)</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://example.com/image.jpg"
                          {...field}
                          data-testid="input-thumbnail"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isPublished"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-4">
                      <div>
                        <FormLabel className="text-base">Publish Course</FormLabel>
                        <p className="text-sm text-muted-foreground">
                          Make this course visible to students
                        </p>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-publish"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Lessons</CardTitle>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addLesson}
                  data-testid="button-add-lesson"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Lesson
                </Button>
              </CardHeader>
              <CardContent>
                {fields.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <p className="mb-4">No lessons yet. Add your first lesson!</p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={addLesson}
                      data-testid="button-add-first-lesson"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Lesson
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {fields.map((field, index) => (
                      <Card key={field.id} className="bg-muted/30">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="cursor-move p-2 text-muted-foreground">
                              <GripVertical className="h-5 w-5" />
                            </div>
                            <div className="flex-1 space-y-4">
                              <div className="flex items-center gap-3">
                                <span className="text-sm font-medium text-muted-foreground">
                                  {index + 1}
                                </span>
                                <FormField
                                  control={form.control}
                                  name={`lessons.${index}.title`}
                                  render={({ field }) => (
                                    <FormItem className="flex-1">
                                      <FormControl>
                                        <Input
                                          placeholder="Lesson title"
                                          {...field}
                                          data-testid={`input-lesson-title-${index}`}
                                        />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={form.control}
                                  name={`lessons.${index}.type`}
                                  render={({ field }) => (
                                    <Select
                                      onValueChange={field.onChange}
                                      defaultValue={field.value}
                                      value={field.value}
                                    >
                                      <SelectTrigger
                                        className="w-32"
                                        data-testid={`select-lesson-type-${index}`}
                                      >
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="video">Video</SelectItem>
                                        <SelectItem value="text">Text</SelectItem>
                                        <SelectItem value="quiz">Quiz</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  )}
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => remove(index)}
                                  data-testid={`button-remove-lesson-${index}`}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>

                              <FormField
                                control={form.control}
                                name={`lessons.${index}.description`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Textarea
                                        placeholder="Lesson description (optional)"
                                        {...field}
                                        data-testid={`textarea-lesson-desc-${index}`}
                                      />
                                    </FormControl>
                                  </FormItem>
                                )}
                              />

                              {form.watch(`lessons.${index}.type`) === "video" && (
                                <FormField
                                  control={form.control}
                                  name={`lessons.${index}.videoUrl`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormControl>
                                        <Input
                                          placeholder="Video URL"
                                          {...field}
                                          data-testid={`input-video-url-${index}`}
                                        />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                              )}

                              {form.watch(`lessons.${index}.type`) === "text" && (
                                <FormField
                                  control={form.control}
                                  name={`lessons.${index}.content`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormControl>
                                        <Textarea
                                          placeholder="Lesson content (supports HTML)"
                                          className="min-h-32"
                                          {...field}
                                          data-testid={`textarea-content-${index}`}
                                        />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </form>
        </Form>
      </main>
    </div>
  );
}
