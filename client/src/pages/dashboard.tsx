import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GraduationCap, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import AssignmentForm from "@/components/assignments/assignment-form";
import GradeForm from "@/components/grades/grade-form";
import { Link } from "wouter";
import { format } from "date-fns";
import type { Assignment, Grade, Course } from "@shared/schema";

interface Stats {
  gpa: string;
  pendingAssignments: number;
  overdueAssignments: number;
  completedThisWeek: number;
  totalCourses: number;
  totalGrades: number;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  const { data: assignments = [], isLoading: assignmentsLoading } = useQuery<Assignment[]>({
    queryKey: ["/api/assignments"],
  });

  const { data: grades = [], isLoading: gradesLoading } = useQuery<Grade[]>({
    queryKey: ["/api/grades"],
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  // Get upcoming assignments (next 5)
  const upcomingAssignments = assignments
    .filter(a => a.status !== "completed")
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5);

  // Get recent grades (last 5)
  const recentGrades = grades
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);


  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "status-completed";
      case "overdue":
        return "status-overdue";
      default:
        return "status-pending";
    }
  };

  const formatDueDate = (dueDate: string) => {
    const date = new Date(dueDate);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) {
      return "Overdue";
    } else if (diffDays === 0) {
      return "Due today";
    } else if (diffDays === 1) {
      return "Due tomorrow";
    } else {
      return `${diffDays} days left`;
    }
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-4 sm:mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold mb-2">Dashboard</h2>
        <p className="text-muted-foreground text-sm sm:text-base">Welcome back! Here's your academic overview.</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
        <Card>
          <CardContent className="p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Current GPA</p>
                {statsLoading ? (
                  <Skeleton className="h-6 sm:h-8 w-12 sm:w-16" />
                ) : (
                  <p className="text-lg sm:text-2xl font-bold text-primary" data-testid="stat-gpa">
                    {stats?.gpa || "0.00"}
                  </p>
                )}
              </div>
              <GraduationCap className="w-6 sm:w-8 h-6 sm:h-8 text-primary" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Pending</p>
                {statsLoading ? (
                  <Skeleton className="h-6 sm:h-8 w-6 sm:w-8" />
                ) : (
                  <p className="text-lg sm:text-2xl font-bold text-amber-600" data-testid="stat-pending">
                    {stats?.pendingAssignments || 0}
                  </p>
                )}
              </div>
              <Clock className="w-6 sm:w-8 h-6 sm:h-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Completed</p>
                {statsLoading ? (
                  <Skeleton className="h-6 sm:h-8 w-6 sm:w-8" />
                ) : (
                  <p className="text-lg sm:text-2xl font-bold text-green-600" data-testid="stat-completed">
                    {stats?.completedThisWeek || 0}
                  </p>
                )}
              </div>
              <CheckCircle className="w-6 sm:w-8 h-6 sm:h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Overdue</p>
                {statsLoading ? (
                  <Skeleton className="h-6 sm:h-8 w-6 sm:w-8" />
                ) : (
                  <p className="text-lg sm:text-2xl font-bold text-destructive" data-testid="stat-overdue">
                    {stats?.overdueAssignments || 0}
                  </p>
                )}
              </div>
              <AlertTriangle className="w-6 sm:w-8 h-6 sm:h-8 text-destructive" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="mb-6 sm:mb-8">
        <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">Quick Actions</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          <AssignmentForm />
          <GradeForm />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8">
        {/* Upcoming Assignments */}
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Upcoming Assignments</h3>
            {assignmentsLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-background rounded-md">
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32 mb-1" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-4 w-16 mb-1" />
                      <Skeleton className="h-3 w-12" />
                    </div>
                  </div>
                ))}
              </div>
            ) : upcomingAssignments.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No upcoming assignments</p>
            ) : (
              <div className="space-y-3">
                {upcomingAssignments.map((assignment) => {
                  const course = courses.find(c => c.id === assignment.courseId);
                  return (
                    <div 
                      key={assignment.id}
                      data-testid={`upcoming-assignment-${assignment.id}`}
                      className="flex items-center justify-between p-3 bg-background rounded-md"
                    >
                      <div className="flex-1">
                        <p className="font-medium" data-testid={`assignment-title-${assignment.id}`}>
                          {assignment.title}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`assignment-course-${assignment.id}`}>
                          {course?.name || "Unknown Course"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium" data-testid={`assignment-due-${assignment.id}`}>
                          {format(new Date(assignment.dueDate), "MMM d")}
                        </p>
                        <span 
                          className={`text-xs px-2 py-1 rounded-full border ${getStatusColor(assignment.status)}`}
                          data-testid={`assignment-status-${assignment.id}`}
                        >
                          {formatDueDate(assignment.dueDate)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <Link href="/assignments">
              <Button 
                data-testid="link-view-all-assignments"
                variant="link" 
                className="w-full mt-4 text-primary hover:underline text-sm"
              >
                View All Assignments
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* Recent Grades */}
        <Card>
          <CardContent className="p-4 sm:p-6">
            <h3 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Recent Grades</h3>
            {gradesLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-background rounded-md">
                    <div className="flex-1">
                      <Skeleton className="h-4 w-32 mb-1" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                    <div className="text-right">
                      <Skeleton className="h-6 w-12 mb-1" />
                      <Skeleton className="h-3 w-8" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentGrades.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No grades yet</p>
            ) : (
              <div className="space-y-3">
                {recentGrades.map((grade) => {
                  const course = courses.find(c => c.id === grade.courseId);
                  const percentage = (Number(grade.score) / Number(grade.maxScore)) * 100;
                  return (
                    <div 
                      key={grade.id}
                      data-testid={`recent-grade-${grade.id}`}
                      className="flex items-center justify-between p-3 bg-background rounded-md"
                    >
                      <div className="flex-1">
                        <p className="font-medium" data-testid={`grade-assignment-${grade.id}`}>
                          {grade.assignmentName}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`grade-course-${grade.id}`}>
                          {course?.name || "Unknown Course"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary" data-testid={`grade-score-${grade.id}`}>
                          {percentage.toFixed(0)}%
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`grade-letter-${grade.id}`}>
                          {grade.letterGrade}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <Link href="/grades">
              <Button 
                data-testid="link-view-all-grades"
                variant="link" 
                className="w-full mt-4 text-primary hover:underline text-sm"
              >
                View All Grades
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
