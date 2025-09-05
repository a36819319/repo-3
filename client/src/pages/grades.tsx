import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit, Trash2 } from "lucide-react";
import GradeForm from "@/components/grades/grade-form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { calculateGPA } from "@/lib/grade-utils";
import type { Grade, Course } from "@shared/schema";

export default function Grades() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: grades = [], isLoading: gradesLoading } = useQuery<Grade[]>({
    queryKey: ["/api/grades"],
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const deleteGradeMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/grades/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/grades"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Grade deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete grade",
        variant: "destructive",
      });
    },
  });

  // Calculate overall GPA
  const overallGPA = calculateGPA(grades, courses);
  
  // Calculate current semester GPA (assuming last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const currentSemesterGrades = grades.filter(grade => new Date(grade.date) >= sixMonthsAgo);
  const currentSemesterGPA = calculateGPA(currentSemesterGrades, courses);


  // Group grades by course
  const gradesByCourse = courses.map(course => {
    const courseGrades = grades.filter(grade => grade.courseId === course.id);
    if (courseGrades.length === 0) return null;

    // Calculate course average
    let totalPoints = 0;
    let totalWeight = 0;
    
    courseGrades.forEach(grade => {
      const percentage = (Number(grade.score) / Number(grade.maxScore)) * 100;
      const weight = Number(grade.weight);
      totalPoints += percentage * weight;
      totalWeight += weight;
    });

    const currentGrade = totalWeight > 0 ? totalPoints / totalWeight : 0;
    
    return {
      course,
      currentGrade,
      grades: courseGrades,
    };
  }).filter(Boolean);

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this grade?")) {
      deleteGradeMutation.mutate(id);
    }
  };

  const getGradeColor = (percentage: number) => {
    if (percentage >= 90) return "text-green-600";
    if (percentage >= 80) return "text-blue-600";
    if (percentage >= 70) return "text-yellow-600";
    if (percentage >= 60) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold mb-2">Grades</h2>
          <p className="text-muted-foreground">Track your academic performance</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <GradeForm />
        </div>
      </div>

      {/* GPA Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-2">Overall GPA</h3>
            <p className="text-4xl font-bold text-primary" data-testid="overall-gpa">
              {overallGPA.toFixed(2)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Based on {grades.length} grades
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-2">Current Semester GPA</h3>
            <p className="text-4xl font-bold text-green-600" data-testid="current-semester-gpa">
              {currentSemesterGPA.toFixed(2)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              Based on {currentSemesterGrades.length} grades
            </p>
          </CardContent>
        </Card>
        
      </div>

      {/* Course Performance */}
      {gradesByCourse.length > 0 && (
        <Card className="mb-8">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Course Performance</h3>
            <div className="space-y-4">
              {gradesByCourse.map((courseData) => {
                if (!courseData) return null;
                
                const { course, currentGrade } = courseData;
                const letterGrade = currentGrade >= 97 ? "A+" :
                                  currentGrade >= 93 ? "A" :
                                  currentGrade >= 90 ? "A-" :
                                  currentGrade >= 87 ? "B+" :
                                  currentGrade >= 83 ? "B" :
                                  currentGrade >= 80 ? "B-" :
                                  currentGrade >= 77 ? "C+" :
                                  currentGrade >= 73 ? "C" :
                                  currentGrade >= 70 ? "C-" :
                                  currentGrade >= 67 ? "D+" :
                                  currentGrade >= 65 ? "D" : "F";

                return (
                  <div 
                    key={course.id}
                    data-testid={`course-performance-${course.id}`}
                    className="flex items-center justify-between p-4 bg-background rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="font-medium" data-testid={`course-name-${course.id}`}>
                        {course.name}
                      </p>
                      <p className="text-sm text-muted-foreground" data-testid={`course-code-${course.id}`}>
                        {course.code}
                      </p>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Current Grade</p>
                        <p className={`text-lg font-bold ${getGradeColor(currentGrade)}`} data-testid={`course-grade-${course.id}`}>
                          {currentGrade.toFixed(1)}%
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Letter</p>
                        <p className="text-lg font-bold" data-testid={`course-letter-${course.id}`}>
                          {letterGrade}
                        </p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">Credits</p>
                        <p className="text-lg font-bold" data-testid={`course-credits-${course.id}`}>
                          {course.credits}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Grade History */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Grade History</h3>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assignment</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Letter</TableHead>
                  <TableHead>Weight</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {gradesLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-16" /></TableCell>
                    </TableRow>
                  ))
                ) : grades.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No grades yet
                    </TableCell>
                  </TableRow>
                ) : (
                  grades
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((grade) => {
                      const course = courses.find(c => c.id === grade.courseId);
                      const percentage = (Number(grade.score) / Number(grade.maxScore)) * 100;
                      
                      return (
                        <TableRow 
                          key={grade.id}
                          data-testid={`grade-row-${grade.id}`}
                          className="hover:bg-background transition-colors"
                        >
                          <TableCell data-testid={`grade-assignment-${grade.id}`}>
                            {grade.assignmentName}
                          </TableCell>
                          <TableCell data-testid={`grade-course-name-${grade.id}`}>
                            {course?.name || "Unknown Course"}
                          </TableCell>
                          <TableCell data-testid={`grade-date-${grade.id}`}>
                            {format(new Date(grade.date), "MMM d, yyyy")}
                          </TableCell>
                          <TableCell>
                            <span 
                              className={`font-medium ${getGradeColor(percentage)}`}
                              data-testid={`grade-percentage-${grade.id}`}
                            >
                              {percentage.toFixed(1)}%
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium" data-testid={`grade-letter-grade-${grade.id}`}>
                              {grade.letterGrade}
                            </span>
                          </TableCell>
                          <TableCell data-testid={`grade-weight-${grade.id}`}>
                            {Number(grade.weight)}%
                          </TableCell>
                          <TableCell>
                            <div className="flex space-x-2">
                              <Button 
                                data-testid={`button-edit-grade-${grade.id}`}
                                variant="ghost" 
                                size="sm"
                                className="text-primary hover:bg-accent"
                                title="Edit"
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button 
                                data-testid={`button-delete-grade-${grade.id}`}
                                variant="ghost" 
                                size="sm"
                                className="text-destructive hover:bg-accent"
                                onClick={() => handleDelete(grade.id)}
                                disabled={deleteGradeMutation.isPending}
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
