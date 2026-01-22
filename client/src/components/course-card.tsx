import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/star-rating";
import { Clock, Users, PlayCircle } from "lucide-react";
import { Link } from "wouter";
import type { Course } from "@shared/schema";

interface CourseCardProps {
  course: Course & {
    instructor?: { firstName?: string | null; lastName?: string | null } | null;
    lessonCount?: number;
    averageRating?: number;
    totalStudents?: number;
    duration?: number;
  };
}

export function CourseCard({ course }: CourseCardProps) {
  const instructorName = course.instructor
    ? `${course.instructor.firstName || ""} ${course.instructor.lastName || ""}`.trim() || "Instructor"
    : "Instructor";

  return (
    <Link href={`/course/${course.id}`}>
      <Card
        className="group cursor-pointer overflow-hidden transition-all duration-300 hover-elevate"
        data-testid={`course-card-${course.id}`}
      >
        <div className="aspect-video relative overflow-hidden bg-muted">
          {course.thumbnailUrl ? (
            <img
              src={course.thumbnailUrl}
              alt={course.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5">
              <PlayCircle className="h-12 w-12 text-primary/40" />
            </div>
          )}
          {course.category && (
            <Badge
              variant="secondary"
              className="absolute top-3 left-3 backdrop-blur-sm bg-background/80"
            >
              {course.category}
            </Badge>
          )}
        </div>
        <CardContent className="p-4 space-y-3">
          <div>
            <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
              {course.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              by {instructorName}
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {course.averageRating !== undefined && course.averageRating > 0 && (
              <div className="flex items-center gap-1">
                <StarRating rating={course.averageRating} size="sm" />
                <span className="text-xs">({course.averageRating.toFixed(1)})</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              {course.lessonCount !== undefined && (
                <span className="flex items-center gap-1">
                  <PlayCircle className="h-3.5 w-3.5" />
                  {course.lessonCount} lessons
                </span>
              )}
              {course.duration !== undefined && course.duration > 0 && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {Math.round(course.duration / 60)}h
                </span>
              )}
            </div>
            {course.totalStudents !== undefined && course.totalStudents > 0 && (
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {course.totalStudents}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <span className="text-lg font-bold text-primary">
              ${parseFloat(course.price).toFixed(2)}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
