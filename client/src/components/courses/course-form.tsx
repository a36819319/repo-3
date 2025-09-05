import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCourseSchema, type InsertCourse, type Course } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CourseFormProps {
  course?: Course;
  onSuccess?: () => void;
  trigger?: React.ReactNode;
}

export default function CourseForm({ course, onSuccess, trigger }: CourseFormProps) {
  const [isOpen, setIsOpen] = useState(Boolean(course));
  
  // Auto-open dialog when editing a course
  useEffect(() => {
    if (course) {
      setIsOpen(true);
    }
  }, [course]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertCourse>({
    resolver: zodResolver(insertCourseSchema),
    defaultValues: {
      name: course?.name ?? "",
      code: course?.code ?? "",
      credits: course?.credits ?? 0,
    },
  });

  const isEditing = Boolean(course);

  const saveCourseMapping = useMutation({
    mutationFn: async (data: InsertCourse) => {
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing ? `/api/courses/${course!.id}` : "/api/courses";
      const response = await apiRequest(method, url, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: isEditing ? "Course updated successfully" : "Course added successfully",
      });
      if (!isEditing) {
        form.reset();
      }
      setIsOpen(false);
      onSuccess?.();
    },
    onError: () => {
      toast({
        title: "Error",
        description: isEditing ? "Failed to update course" : "Failed to add course",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertCourse) => {
    saveCourseMapping.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open && isEditing) {
        onSuccess?.(); // Close edit dialog
      }
    }}>
      <DialogTrigger asChild>
        {trigger ? trigger : (
          <Button data-testid="button-add-course">
            <Plus className="w-4 h-4 mr-2" />
            Add Course
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Course" : "Add New Course"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Course Name</FormLabel>
                  <FormControl>
                    <Input 
                      data-testid="input-course-name"
                      placeholder="e.g., Introduction to Psychology" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Course Code</FormLabel>
                  <FormControl>
                    <Input 
                      data-testid="input-course-code"
                      placeholder="e.g., PSYC 101" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="credits"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Credits</FormLabel>
                  <FormControl>
                    <Input 
                      data-testid="input-course-credits"
                      type="number"
                      min="0"
                      max="6"
                      placeholder="0"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex space-x-3 pt-4">
              <Button 
                data-testid="button-submit-course"
                type="submit" 
                className="flex-1"
                disabled={saveCourseMapping.isPending}
              >
                {saveCourseMapping.isPending ? (isEditing ? "Updating..." : "Adding...") : (isEditing ? "Update Course" : "Add Course")}
              </Button>
              <Button 
                data-testid="button-cancel-course"
                type="button" 
                variant="secondary" 
                className="flex-1"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}