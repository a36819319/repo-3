import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay } from "date-fns";
import type { Assignment, Course } from "@shared/schema";
import { cn } from "@/lib/utils";

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarGrid() {
  const [currentDate, setCurrentDate] = useState(new Date());

  const { data: assignments = [] } = useQuery<Assignment[]>({
    queryKey: ["/api/assignments"],
  });

  const { data: courses = [] } = useQuery<Course[]>({
    queryKey: ["/api/courses"],
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  
  // Get all days in the current month
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });
  
  // Get the first day of the calendar grid (might be from previous month)
  const firstDayOfWeek = monthStart.getDay();
  const calendarStart = new Date(monthStart);
  calendarStart.setDate(calendarStart.getDate() - firstDayOfWeek);
  
  // Get the last day of the calendar grid (might be from next month)
  const lastDayOfWeek = monthEnd.getDay();
  const calendarEnd = new Date(monthEnd);
  calendarEnd.setDate(calendarEnd.getDate() + (6 - lastDayOfWeek));
  
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getAssignmentsForDate = (date: Date) => {
    return assignments.filter(assignment => {
      const dueDate = new Date(assignment.dueDate);
      return isSameDay(dueDate, date);
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "overdue":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-amber-100 text-amber-800 border-amber-200";
    }
  };

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden">
      {/* Calendar Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="text-lg font-semibold">
          {format(currentDate, "MMMM yyyy")}
        </h3>
        <div className="flex space-x-2">
          <Button 
            data-testid="button-previous-month"
            variant="outline" 
            size="sm"
            onClick={goToPreviousMonth}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button 
            data-testid="button-next-month"
            variant="outline" 
            size="sm"
            onClick={goToNextMonth}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 bg-muted">
        {DAYS_OF_WEEK.map(day => (
          <div key={day} className="p-4 text-center font-medium text-sm">
            {day}
          </div>
        ))}
      </div>
      
      {/* Calendar Days */}
      <div className="grid grid-cols-7 divide-x divide-y divide-border">
        {calendarDays.map((day, index) => {
          const dayAssignments = getAssignmentsForDate(day);
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isDayToday = isToday(day);
          
          return (
            <div 
              key={day.toISOString()}
              data-testid={`calendar-day-${format(day, "yyyy-MM-dd")}`}
              className={cn(
                "h-24 p-2 hover:bg-accent transition-colors cursor-pointer",
                !isCurrentMonth && "bg-muted/50"
              )}
            >
              <span 
                className={cn(
                  "text-sm font-medium",
                  !isCurrentMonth && "text-muted-foreground",
                  isDayToday && "text-primary bg-primary/10 rounded-full w-6 h-6 flex items-center justify-center"
                )}
              >
                {day.getDate()}
              </span>
              
              {/* Assignment indicators */}
              <div className="mt-1 space-y-1">
                {dayAssignments.slice(0, 2).map((assignment, idx) => {
                  const course = courses.find(c => c.id === assignment.courseId);
                  return (
                    <div
                      key={assignment.id}
                      data-testid={`assignment-indicator-${assignment.id}`}
                      className={cn(
                        "text-xs px-1 rounded truncate border",
                        getStatusColor(assignment.status)
                      )}
                      title={`${assignment.title} - ${course?.name}`}
                    >
                      {assignment.title}
                    </div>
                  );
                })}
                {dayAssignments.length > 2 && (
                  <div 
                    data-testid={`more-assignments-${format(day, "yyyy-MM-dd")}`}
                    className="text-xs text-muted-foreground"
                  >
                    +{dayAssignments.length - 2} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="p-4 border-t border-border">
        <h4 className="font-medium mb-3">Legend</h4>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-amber-100 border border-amber-200 rounded" />
            <span className="text-sm">Pending Assignment</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-100 border border-green-200 rounded" />
            <span className="text-sm">Completed Assignment</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-100 border border-red-200 rounded" />
            <span className="text-sm">Overdue Assignment</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-primary/10 border border-primary rounded-full" />
            <span className="text-sm">Today</span>
          </div>
        </div>
      </div>
    </div>
  );
}
