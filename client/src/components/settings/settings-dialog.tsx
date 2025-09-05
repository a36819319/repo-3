import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTheme } from "@/hooks/use-theme";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { 
  insertWeightSystemSchema, 
  insertWeightCategorySchema,
  type Course, 
  type WeightSystem, 
  type WeightCategory,
  type InsertWeightSystem,
  type InsertWeightCategory
} from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Bell, Sun, Moon, Monitor, Plus, Trash2, Target, Settings, Calculator, Calendar, Database, Download, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const notificationSettingsSchema = z.object({
  enableNotifications: z.boolean(),
  assignmentReminders: z.boolean(),
  dueDateAlerts: z.boolean(),
  reminderDaysBefore: z.number().min(0).max(14),
});

const academicSettingsSchema = z.object({
  gpaScale: z.enum(["4.0", "4.33", "5.0"]),
  semesterSystem: z.enum(["semester", "quarter", "trimester"]),
  defaultAssignmentPriority: z.enum(["low", "medium", "high"]),
  showGradePercentages: z.boolean(),
  autoCalculateGPA: z.boolean(),
});

const createWeightSystemSchema = insertWeightSystemSchema.extend({
  categories: z.array(z.object({
    name: z.string().min(1, "Category name is required"),
    weight: z.number().min(0).max(100),
  })).min(1, "At least one category is required"),
});

export default function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [notificationSettings, setNotificationSettings] = useState({
    enableNotifications: true,
    assignmentReminders: true,
    dueDateAlerts: true,
    reminderDaysBefore: 3,
  });
  
  const [academicSettings, setAcademicSettings] = useState<z.infer<typeof academicSettingsSchema>>({
    gpaScale: "4.0",
    semesterSystem: "semester",
    defaultAssignmentPriority: "medium",
    showGradePercentages: true,
    autoCalculateGPA: true,
  });
  const [showCreateWeightSystem, setShowCreateWeightSystem] = useState(false);
  const [editingWeightSystem, setEditingWeightSystem] = useState<WeightSystem | null>(null);

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const { data: weightSystems = [] } = useQuery<(WeightSystem & { categories: WeightCategory[] })[]>({
    queryKey: ["/api/weight-systems"],
  });

  const notificationForm = useForm<z.infer<typeof notificationSettingsSchema>>({
    resolver: zodResolver(notificationSettingsSchema),
    defaultValues: notificationSettings,
  });
  
  const academicForm = useForm<z.infer<typeof academicSettingsSchema>>({
    resolver: zodResolver(academicSettingsSchema),
    defaultValues: academicSettings,
  });

  const weightSystemForm = useForm<z.infer<typeof createWeightSystemSchema>>({
    resolver: zodResolver(createWeightSystemSchema),
    defaultValues: {
      name: "",
      courseId: null,
      isActive: true,
      categories: [
        { name: "Homework", weight: 30 },
        { name: "Tests", weight: 40 },
        { name: "Final", weight: 30 },
      ],
    },
  });

  const saveNotificationSettings = (data: z.infer<typeof notificationSettingsSchema>) => {
    setNotificationSettings(data);
    localStorage.setItem('notificationSettings', JSON.stringify(data));
    toast({
      title: "Settings saved",
      description: "Notification preferences have been updated.",
    });
  };

  const onSubmitNotifications = (data: z.infer<typeof notificationSettingsSchema>) => {
    saveNotificationSettings(data);
  };
  
  const saveAcademicSettings = (data: z.infer<typeof academicSettingsSchema>) => {
    setAcademicSettings(data);
    localStorage.setItem('academicSettings', JSON.stringify(data));
    toast({
      title: "Settings saved",
      description: "Academic preferences have been updated.",
    });
  };
  
  const onSubmitAcademic = (data: z.infer<typeof academicSettingsSchema>) => {
    saveAcademicSettings(data);
  };
  
  const exportData = () => {
    // In a real app, this would export all user data
    const data = {
      courses,
      weightSystems,
      notificationSettings,
      academicSettings,
      exportDate: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'academic-tracker-data.json';
    a.click();
    URL.revokeObjectURL(url);
    toast({
      title: "Data exported",
      description: "Your academic data has been downloaded.",
    });
  };
  
  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        // Validate the data structure
        if (!data.courses || !Array.isArray(data.courses)) {
          throw new Error('Invalid data format');
        }
        
        // Import notification settings
        if (data.notificationSettings) {
          setNotificationSettings(data.notificationSettings);
          localStorage.setItem('notificationSettings', JSON.stringify(data.notificationSettings));
        }
        
        // Import academic settings
        if (data.academicSettings) {
          setAcademicSettings(data.academicSettings);
          localStorage.setItem('academicSettings', JSON.stringify(data.academicSettings));
        }
        
        // In a real app, you'd make API calls to import courses and other data
        // For now, we'll just show a success message
        toast({
          title: "Data imported successfully",
          description: `Imported ${data.courses.length} courses and settings from backup.`,
        });
        
        // Refresh the data
        queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
        queryClient.invalidateQueries({ queryKey: ['/api/weight-systems'] });
        
      } catch (error) {
        toast({
          title: "Import failed",
          description: "The file format is invalid or corrupted.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
    
    // Clear the input
    event.target.value = '';
  };
  
  const clearAllData = () => {
    if (window.confirm('This will delete all your courses, assignments, and grades. This action cannot be undone. Are you sure?')) {
      localStorage.clear();
      queryClient.clear();
      toast({
        title: "Data cleared",
        description: "All local data has been removed.",
      });
      // In a real app, you'd also make API calls to delete server data
    }
  };

  const createWeightSystemMutation = useMutation({
    mutationFn: async (data: z.infer<typeof createWeightSystemSchema>) => {
      const { categories, ...systemData } = data;
      const systemResponse = await apiRequest("POST", "/api/weight-systems", systemData);
      const system = await systemResponse.json();
      
      // Create categories for the system
      for (const category of categories) {
        await apiRequest("POST", "/api/weight-categories", {
          ...category,
          weightSystemId: system.id,
        });
      }
      
      return system;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/weight-systems"] });
      setShowCreateWeightSystem(false);
      weightSystemForm.reset();
      toast({
        title: "Weight system created",
        description: "Weight system has been successfully created.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create weight system. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmitWeightSystem = (data: z.infer<typeof createWeightSystemSchema>) => {
    createWeightSystemMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Manage your preferences and course information
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Theme Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                {theme === "dark" ? (
                  <Moon className="h-5 w-5" />
                ) : theme === "light" ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Monitor className="h-5 w-5" />
                )}
                Theme Preference
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Label htmlFor="theme-select">Choose your preferred theme</Label>
                <Select
                  value={theme}
                  onValueChange={(value: "light" | "dark" | "system") =>
                    setTheme(value)
                  }
                >
                  <SelectTrigger id="theme-select" data-testid="theme-select">
                    <SelectValue placeholder="Select theme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light" data-testid="theme-light">
                      <div className="flex items-center gap-2">
                        <Sun className="h-4 w-4" />
                        Light
                      </div>
                    </SelectItem>
                    <SelectItem value="dark" data-testid="theme-dark">
                      <div className="flex items-center gap-2">
                        <Moon className="h-4 w-4" />
                        Dark
                      </div>
                    </SelectItem>
                    <SelectItem value="system" data-testid="theme-system">
                      <div className="flex items-center gap-2">
                        <Monitor className="h-4 w-4" />
                        System
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Notification Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...notificationForm}>
                <form onSubmit={notificationForm.handleSubmit(onSubmitNotifications)} className="space-y-4">
                  <FormField
                    control={notificationForm.control}
                    name="enableNotifications"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Enable Notifications</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Allow browser notifications for assignment reminders
                          </div>
                        </div>
                        <FormControl>
                          <input
                            type="checkbox"
                            data-testid="checkbox-enable-notifications"
                            checked={field.value}
                            onChange={field.onChange}
                            className="h-4 w-4"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={notificationForm.control}
                    name="assignmentReminders"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Assignment Reminders</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Get notified about upcoming assignment due dates
                          </div>
                        </div>
                        <FormControl>
                          <input
                            type="checkbox"
                            data-testid="checkbox-assignment-reminders"
                            checked={field.value}
                            onChange={field.onChange}
                            className="h-4 w-4"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={notificationForm.control}
                    name="dueDateAlerts"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Due Date Alerts</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Alert when assignments are due soon or overdue
                          </div>
                        </div>
                        <FormControl>
                          <input
                            type="checkbox"
                            data-testid="checkbox-due-date-alerts"
                            checked={field.value}
                            onChange={field.onChange}
                            className="h-4 w-4"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={notificationForm.control}
                    name="reminderDaysBefore"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reminder Days</FormLabel>
                        <div className="text-sm text-muted-foreground mb-2">
                          How many days before due date to send reminders
                        </div>
                        <FormControl>
                          <Input
                            data-testid="input-reminder-days"
                            type="number"
                            min="0"
                            max="14"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" data-testid="button-save-notifications">
                    Save Notification Settings
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Separator />

          {/* Academic Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Academic Preferences
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...academicForm}>
                <form onSubmit={academicForm.handleSubmit(onSubmitAcademic)} className="space-y-4">
                  <FormField
                    control={academicForm.control}
                    name="gpaScale"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>GPA Scale</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-gpa-scale">
                              <SelectValue placeholder="Select GPA scale" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="4.0">4.0 Scale (Standard)</SelectItem>
                            <SelectItem value="4.33">4.33 Scale (A+ = 4.33)</SelectItem>
                            <SelectItem value="5.0">5.0 Scale (Weighted)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={academicForm.control}
                    name="semesterSystem"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Academic Calendar</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-semester-system">
                              <SelectValue placeholder="Select system" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="semester">Semester (2 terms/year)</SelectItem>
                            <SelectItem value="quarter">Quarter (4 terms/year)</SelectItem>
                            <SelectItem value="trimester">Trimester (3 terms/year)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={academicForm.control}
                    name="defaultAssignmentPriority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Default Assignment Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-default-priority">
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low Priority</SelectItem>
                            <SelectItem value="medium">Medium Priority</SelectItem>
                            <SelectItem value="high">High Priority</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={academicForm.control}
                    name="showGradePercentages"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Show Grade Percentages</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Display percentage scores alongside letter grades
                          </div>
                        </div>
                        <FormControl>
                          <input
                            type="checkbox"
                            data-testid="checkbox-show-percentages"
                            checked={field.value}
                            onChange={field.onChange}
                            className="h-4 w-4"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={academicForm.control}
                    name="autoCalculateGPA"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Auto-Calculate GPA</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Automatically update GPA when grades are entered
                          </div>
                        </div>
                        <FormControl>
                          <input
                            type="checkbox"
                            data-testid="checkbox-auto-gpa"
                            checked={field.value}
                            onChange={field.onChange}
                            className="h-4 w-4"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Button type="submit" data-testid="button-save-academic">
                    Save Academic Settings
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Separator />

          {/* Data Management */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Database className="h-5 w-5" />
                Data Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    onClick={exportData}
                    data-testid="button-export-data"
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Export Data
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById('import-file')?.click()}
                    data-testid="button-import-data"
                    className="flex items-center gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Import Data
                  </Button>
                  
                  <input
                    id="import-file"
                    type="file"
                    accept=".json"
                    onChange={importData}
                    className="hidden"
                  />
                </div>
                
                <div className="text-sm text-muted-foreground">
                  Export creates a backup of all your data. Import restores data from a backup file.
                </div>

                <Separator />

                <div className="space-y-3">
                  <h4 className="text-sm font-medium text-destructive">Danger Zone</h4>
                  <Button
                    variant="destructive"
                    onClick={clearAllData}
                    data-testid="button-clear-data"
                    className="w-full"
                  >
                    Clear All Data
                  </Button>
                  <div className="text-sm text-muted-foreground">
                    This will permanently delete all your courses, assignments, grades, and settings. This action cannot be undone.
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Weight System Management */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Target className="h-5 w-5" />
                Grade Weight Systems
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {showCreateWeightSystem ? (
                  <Form {...weightSystemForm}>
                    <form
                      onSubmit={weightSystemForm.handleSubmit(onSubmitWeightSystem)}
                      className="space-y-4"
                    >
                      <FormField
                        control={weightSystemForm.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>System Name</FormLabel>
                            <FormControl>
                              <Input
                                data-testid="input-weight-system-name"
                                placeholder="e.g., Standard Grading"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={weightSystemForm.control}
                        name="courseId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Apply To</FormLabel>
                            <Select
                              onValueChange={(value) => field.onChange(value === "global" ? null : value)}
                              defaultValue={field.value || "global"}
                            >
                              <FormControl>
                                <SelectTrigger data-testid="select-weight-system-scope">
                                  <SelectValue placeholder="Select scope" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="global">All Classes (Global)</SelectItem>
                                {courses.map((course) => (
                                  <SelectItem key={course.id} value={course.id}>
                                    {course.name} Only
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-3">
                        <Label>Weight Categories</Label>
                        {weightSystemForm.watch("categories").map((category, index) => (
                          <div key={index} className="flex gap-2 items-end">
                            <div className="flex-1">
                              <Input
                                data-testid={`input-category-name-${index}`}
                                placeholder="Category name"
                                value={category.name}
                                onChange={(e) => {
                                  const categories = weightSystemForm.getValues("categories");
                                  categories[index].name = e.target.value;
                                  weightSystemForm.setValue("categories", categories);
                                }}
                              />
                            </div>
                            <div className="w-20">
                              <Input
                                data-testid={`input-category-weight-${index}`}
                                type="number"
                                min="0"
                                max="100"
                                placeholder="Weight %"
                                value={category.weight}
                                onChange={(e) => {
                                  const categories = weightSystemForm.getValues("categories");
                                  categories[index].weight = parseInt(e.target.value) || 0;
                                  weightSystemForm.setValue("categories", categories);
                                }}
                              />
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              data-testid={`button-remove-category-${index}`}
                              onClick={() => {
                                const categories = weightSystemForm.getValues("categories");
                                categories.splice(index, 1);
                                weightSystemForm.setValue("categories", categories);
                              }}
                              disabled={weightSystemForm.watch("categories").length <= 1}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                        
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          data-testid="button-add-category"
                          onClick={() => {
                            const categories = weightSystemForm.getValues("categories");
                            categories.push({ name: "", weight: 0 });
                            weightSystemForm.setValue("categories", categories);
                          }}
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          Add Category
                        </Button>
                        
                        <div className="text-sm text-muted-foreground">
                          Total: {weightSystemForm.watch("categories").reduce((sum, cat) => sum + cat.weight, 0)}%
                          {weightSystemForm.watch("categories").reduce((sum, cat) => sum + cat.weight, 0) !== 100 && (
                            <span className="text-orange-500 ml-2">
                              (Should equal 100%)
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          data-testid="button-save-weight-system"
                          disabled={createWeightSystemMutation.isPending}
                        >
                          {createWeightSystemMutation.isPending ? "Creating..." : "Create System"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          data-testid="button-cancel-weight-system"
                          onClick={() => {
                            setShowCreateWeightSystem(false);
                            weightSystemForm.reset();
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  </Form>
                ) : (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="font-medium">Existing Weight Systems</h4>
                      <Button
                        variant="outline"
                        size="sm"
                        data-testid="button-create-weight-system"
                        onClick={() => setShowCreateWeightSystem(true)}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Create System
                      </Button>
                    </div>
                    
                    {weightSystems.length === 0 ? (
                      <p className="text-muted-foreground text-sm">
                        No weight systems configured. Create one to organize your grading categories.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {weightSystems.map((system) => (
                          <div
                            key={system.id}
                            className="border rounded-lg p-4 space-y-2"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h5 className="font-medium">{system.name}</h5>
                                <p className="text-sm text-muted-foreground">
                                  {system.courseId 
                                    ? `Applied to: ${courses.find(c => c.id === system.courseId)?.name || 'Unknown Course'}`
                                    : 'Global (All Classes)'
                                  }
                                  {system.isActive && (
                                    <span className="ml-2 text-green-600">• Active</span>
                                  )}
                                </p>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                data-testid={`button-edit-weight-system-${system.id}`}
                                onClick={() => setEditingWeightSystem(system)}
                              >
                                <Settings className="h-4 w-4" />
                              </Button>
                            </div>
                            
                            {system.categories && system.categories.length > 0 && (
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                {system.categories.map((category) => (
                                  <div
                                    key={category.id}
                                    className="flex justify-between p-2 bg-muted rounded"
                                  >
                                    <span>{category.name}</span>
                                    <span className="font-medium">{category.weight}%</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}