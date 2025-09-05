import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit, Trash2 } from "lucide-react";
import CourseForm from "@/components/courses/course-form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Course } from "@shared/schema";

export default function Courses() {
  const [searchTerm, setSearchTerm] = useState("");
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: courses = [], isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const deleteCourseMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/courses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Course deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete course",
        variant: "destructive",
      });
    },
  });

  // Filter courses
  const filteredCourses = courses.filter(course => 
    course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string, courseName: string) => {
    if (window.confirm(`Are you sure you want to delete "${courseName}"? This will also remove all related assignments and grades.`)) {
      deleteCourseMutation.mutate(id);
    }
  };

  const handleEdit = (course: Course) => {
    setEditingCourse(course);
  };

  const handleEditComplete = () => {
    setEditingCourse(null);
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold mb-2">Courses</h2>
          <p className="text-muted-foreground">Manage your class schedule and courses</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <CourseForm />
        </div>
      </div>

      {/* Search */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex items-center">
            <Input 
              data-testid="search-courses"
              type="text" 
              placeholder="Search courses..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Course List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course Name</TableHead>
                  <TableHead>Course Code</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {coursesLoading ? (
                  [...Array(6)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-24" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredCourses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      {courses.length === 0 ? "No courses yet" : "No courses match your search"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCourses.map((course) => (
                    <TableRow 
                      key={course.id}
                      data-testid={`course-row-${course.id}`}
                      className="hover:bg-background transition-colors"
                    >
                      <TableCell>
                        <span className="font-medium" data-testid={`course-name-${course.id}`}>
                          {course.name}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm" data-testid={`course-code-${course.id}`}>
                          {course.code}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm" data-testid={`course-credits-${course.id}`}>
                          {course.credits}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button 
                            data-testid={`button-edit-course-${course.id}`}
                            variant="ghost" 
                            size="sm"
                            className="text-primary hover:bg-accent"
                            onClick={() => handleEdit(course)}
                            title="Edit Course"
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button 
                            data-testid={`button-delete-course-${course.id}`}
                            variant="ghost" 
                            size="sm"
                            className="text-destructive hover:bg-accent"
                            onClick={() => handleDelete(course.id, course.name)}
                            disabled={deleteCourseMutation.isPending}
                            title="Delete Course"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      {/* Edit Course Dialog */}
      {editingCourse && (
        <CourseForm
          course={editingCourse}
          onSuccess={handleEditComplete}
          trigger={null}
        />
      )}
    </div>
  );
}