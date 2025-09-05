import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit, Check, Trash2 } from "lucide-react";
import AssignmentForm from "@/components/assignments/assignment-form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { Assignment, Course } from "@shared/schema";
import { cn } from "@/lib/utils";

export default function Assignments() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [courseFilter, setCourseFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: assignments = [], isLoading: assignmentsLoading } = useQuery<Assignment[]>({
    queryKey: ["/api/assignments"],
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const updateAssignmentMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      const response = await apiRequest("PUT", `/api/assignments/${id}`, { completed });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assignments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Assignment updated successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update assignment",
        variant: "destructive",
      });
    },
  });

  const deleteAssignmentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/assignments/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assignments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Assignment deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete assignment",
        variant: "destructive",
      });
    },
  });

  // Filter assignments
  const filteredAssignments = assignments.filter(assignment => {
    const matchesStatus = statusFilter === "all" || assignment.status === statusFilter;
    const matchesCourse = courseFilter === "all" || assignment.courseId === courseFilter;
    const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         assignment.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesStatus && matchesCourse && matchesSearch;
  });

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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "priority-high";
      case "medium":
        return "priority-medium";
      case "low":
        return "priority-low";
      default:
        return "";
    }
  };

  const handleCompleteToggle = (assignment: Assignment) => {
    updateAssignmentMutation.mutate({
      id: assignment.id,
      completed: !assignment.completed,
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this assignment?")) {
      deleteAssignmentMutation.mutate(id);
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold mb-2">Assignments</h2>
          <p className="text-muted-foreground">Manage your assignments and deadlines</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <AssignmentForm />
        </div>
      </div>

      {/* Filter Options */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div>
              <label className="text-sm text-muted-foreground">Filter by Status:</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger data-testid="filter-status" className="ml-2 w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="overdue">Overdue</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Filter by Course:</label>
              <Select value={courseFilter} onValueChange={setCourseFilter}>
                <SelectTrigger data-testid="filter-course" className="ml-2 w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1 min-w-48">
              <Input 
                data-testid="search-assignments"
                type="text" 
                placeholder="Search assignments..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Assignment List */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assignment</TableHead>
                  <TableHead>Course</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignmentsLoading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell>
                        <div>
                          <Skeleton className="h-4 w-32 mb-1" />
                          <Skeleton className="h-3 w-48" />
                        </div>
                      </TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-24" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredAssignments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      {assignments.length === 0 ? "No assignments yet" : "No assignments match your filters"}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAssignments.map((assignment) => {
                    const course = courses.find(c => c.id === assignment.courseId);
                    return (
                      <TableRow 
                        key={assignment.id}
                        data-testid={`assignment-row-${assignment.id}`}
                        className="hover:bg-background transition-colors"
                      >
                        <TableCell>
                          <div>
                            <p className="font-medium" data-testid={`assignment-title-${assignment.id}`}>
                              {assignment.title}
                            </p>
                            {assignment.description && (
                              <p className="text-sm text-muted-foreground" data-testid={`assignment-description-${assignment.id}`}>
                                {assignment.description}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm" data-testid={`assignment-course-${assignment.id}`}>
                            {course?.name || "Unknown Course"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm" data-testid={`assignment-due-date-${assignment.id}`}>
                            {format(new Date(assignment.dueDate), "MMM d, yyyy")}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span 
                            className={cn("text-xs px-2 py-1 rounded-full border", getStatusColor(assignment.status))}
                            data-testid={`assignment-status-${assignment.id}`}
                          >
                            {assignment.status.charAt(0).toUpperCase() + assignment.status.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span 
                            className={cn("text-sm", getPriorityColor(assignment.priority))}
                            data-testid={`assignment-priority-${assignment.id}`}
                          >
                            {assignment.priority.charAt(0).toUpperCase() + assignment.priority.slice(1)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button 
                              data-testid={`button-edit-${assignment.id}`}
                              variant="ghost" 
                              size="sm"
                              className="text-primary hover:bg-accent"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button 
                              data-testid={`button-complete-${assignment.id}`}
                              variant="ghost" 
                              size="sm"
                              className="text-green-600 hover:bg-accent"
                              onClick={() => handleCompleteToggle(assignment)}
                              disabled={updateAssignmentMutation.isPending}
                              title={assignment.completed ? "Mark Incomplete" : "Mark Complete"}
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button 
                              data-testid={`button-delete-${assignment.id}`}
                              variant="ghost" 
                              size="sm"
                              className="text-destructive hover:bg-accent"
                              onClick={() => handleDelete(assignment.id)}
                              disabled={deleteAssignmentMutation.isPending}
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
